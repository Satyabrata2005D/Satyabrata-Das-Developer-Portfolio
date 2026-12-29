import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import type {
  AttestationPolicy,
  AttestationReport,
  AttestationVerificationResult,
  TeeRuntimeStatus,
} from './types.js';

const HEX_PATTERN = /^[0-9a-f]+$/i;

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Probe the current OS/kernel for genuine hardware TEE device nodes.
 * Always reports honestly: macOS Apple Silicon and standard serverless platforms
 * do NOT expose programmable workload TEEs or remote attestation APIs.
 */
export function detectLocalTeeCapability(
  platform: NodeJS.Platform = os.platform(),
  existsSync: (filePath: string) => boolean = fs.existsSync
): TeeRuntimeStatus {
  if (platform !== 'linux') {
    return {
      isTeeBacked: false,
      attested: false,
      platform: 'none',
      reason: `Host platform "${platform}" does not expose programmable Intel SGX/TDX, AMD SEV-SNP, or AWS Nitro Enclave devices.`,
    };
  }

  if (existsSync('/dev/sev-guest')) {
    return {
      isTeeBacked: true,
      attested: false,
      platform: 'amd-sev-snp',
      reason: 'AMD SEV-SNP guest device detected; remote attestation verification is still required before trusting workload.',
    };
  }

  if (existsSync('/dev/tdx_guest')) {
    return {
      isTeeBacked: true,
      attested: false,
      platform: 'intel-tdx',
      reason: 'Intel TDX guest device detected; remote attestation verification is still required before trusting workload.',
    };
  }

  if (existsSync('/dev/sgx_enclave')) {
    return {
      isTeeBacked: true,
      attested: false,
      platform: 'intel-sgx',
      reason: 'Intel SGX enclave device detected; DCAP quote verification is still required before trusting workload.',
    };
  }

  if (existsSync('/dev/nsm')) {
    return {
      isTeeBacked: true,
      attested: false,
      platform: 'aws-nitro-enclaves',
      reason: 'AWS Nitro Security Module detected; COSE_Sign1 attestation verification is still required before trusting workload.',
    };
  }

  return {
    isTeeBacked: false,
    attested: false,
    platform: 'none',
    reason: 'No hardware confidential-computing device node found (standard Linux/serverless runtime).',
  };
}

/**
 * Fail-closed attestation policy evaluator.
 * Rejects missing verifiers, non-TEE platforms, debug enclaves, nonce mismatches,
 * stale/future timestamps, SVN rollbacks, unapproved measurements, and bad signatures.
 * Never fabricates trust when vendor cryptographic verification is absent.
 */
export async function verifyAttestationReport(
  report: AttestationReport,
  policy: AttestationPolicy,
  nowMs: number = Date.now()
): Promise<AttestationVerificationResult> {
  if (report.platform === 'none') {
    return {
      verified: false,
      code: 'TEE_UNSUPPORTED',
      reason: 'Workload is not running inside a hardware Trusted Execution Environment.',
    };
  }

  if (!policy.allowedPlatforms.includes(report.platform)) {
    return {
      verified: false,
      code: 'PLATFORM_NOT_ALLOWED',
      reason: `TEE platform "${report.platform}" is not permitted by policy.`,
    };
  }

  if (
    !report.measurementHex ||
    report.measurementHex.length < 64 ||
    !HEX_PATTERN.test(report.measurementHex) ||
    !report.signatureHex ||
    report.signatureHex.length < 64 ||
    !HEX_PATTERN.test(report.signatureHex) ||
    !report.nonce ||
    !Number.isInteger(report.svn) ||
    report.svn < 0
  ) {
    return {
      verified: false,
      code: 'INVALID_ATTESTATION_FORMAT',
      reason: 'Attestation report fields are malformed or incomplete.',
    };
  }

  if (report.debugEnabled) {
    return {
      verified: false,
      code: 'DEBUG_ENCLAVE_REJECTED',
      reason: 'Debug-enabled enclaves/confidential VMs are strictly forbidden in production.',
    };
  }

  if (!policy.expectedNonce || !timingSafeStringEqual(report.nonce, policy.expectedNonce)) {
    return {
      verified: false,
      code: 'NONCE_MISMATCH',
      reason: 'Attestation nonce does not match the active challenge (possible replay).',
    };
  }

  const issuedMs = Date.parse(report.issuedAtIso);
  if (!Number.isFinite(issuedMs)) {
    return {
      verified: false,
      code: 'INVALID_ATTESTATION_FORMAT',
      reason: 'Attestation issuedAtIso timestamp is invalid.',
    };
  }
  if (issuedMs > nowMs + 30_000) {
    return {
      verified: false,
      code: 'FUTURE_TIMESTAMP',
      reason: 'Attestation timestamp lies outside permitted future clock skew.',
    };
  }
  if (nowMs - issuedMs > policy.maxAgeMs) {
    return {
      verified: false,
      code: 'ATTESTATION_EXPIRED',
      reason: 'Attestation report exceeded maximum freshness TTL.',
    };
  }

  if (report.svn < policy.minSvn) {
    return {
      verified: false,
      code: 'ROLLBACK_REJECTED',
      reason: `Workload SVN (${report.svn}) is below minimum required SVN (${policy.minSvn}).`,
    };
  }

  const normalizedMeasurement = report.measurementHex.toLowerCase();
  const measurementApproved = policy.allowedMeasurements.some((allowed) =>
    timingSafeStringEqual(normalizedMeasurement, allowed.toLowerCase())
  );
  if (!measurementApproved) {
    return {
      verified: false,
      code: 'MEASUREMENT_NOT_APPROVED',
      reason: 'Workload measurement does not match the approved allowlist.',
    };
  }

  if (typeof policy.signatureVerifier !== 'function') {
    return {
      verified: false,
      code: 'NO_CRYPTO_VERIFIER',
      reason:
        'Fail-closed: no vendor cryptographic signature verifier (e.g., AMD KDS / Intel DCAP / Nitro COSE_Sign1) is configured.',
    };
  }

  const sigValid = await policy.signatureVerifier(report);
  if (!sigValid) {
    return {
      verified: false,
      code: 'SIGNATURE_INVALID',
      reason: 'Hardware attestation signature verification failed.',
    };
  }

  return {
    verified: true,
    reason: `Attestation verified for ${report.platform} (SVN ${report.svn}).`,
  };
}
