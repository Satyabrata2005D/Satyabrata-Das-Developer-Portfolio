// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  detectLocalTeeCapability,
  verifyAttestationReport,
} from '../server/tee/attestationPolicy';
import {
  createAttestedKeyProvisioner,
  createEnvKeyProvisioner,
} from '../server/tee/keyProvisioner';
import type { AttestationPolicy, AttestationReport } from '../server/tee/types';

const APPROVED_MEASUREMENT = 'a'.repeat(64);
const VALID_SIG = 'b'.repeat(96);
const NOW_MS = Date.parse('2026-12-29T10:30:00.000Z');

function makeReport(overrides: Partial<AttestationReport> = {}): AttestationReport {
  return {
    platform: 'amd-sev-snp',
    measurementHex: APPROVED_MEASUREMENT,
    nonce: 'challenge-nonce-12345',
    issuedAtIso: '2026-12-29T10:29:30.000Z',
    svn: 4,
    debugEnabled: false,
    signatureHex: VALID_SIG,
    ...overrides,
  };
}

function makePolicy(overrides: Partial<AttestationPolicy> = {}): AttestationPolicy {
  return {
    allowedPlatforms: ['amd-sev-snp', 'aws-nitro-enclaves'],
    allowedMeasurements: [APPROVED_MEASUREMENT],
    expectedNonce: 'challenge-nonce-12345',
    maxAgeMs: 5 * 60 * 1000,
    minSvn: 3,
    ...overrides,
  };
}

describe('TEE Capability Probe & Fail-Closed Attestation Policy', () => {
  it('honestly reports non-TEE status on macOS or Linux without hardware device nodes', () => {
    const mac = detectLocalTeeCapability('darwin', () => true);
    expect(mac.isTeeBacked).toBe(false);
    expect(mac.attested).toBe(false);
    expect(mac.platform).toBe('none');

    const stdLinux = detectLocalTeeCapability('linux', () => false);
    expect(stdLinux.isTeeBacked).toBe(false);
    expect(stdLinux.platform).toBe('none');

    const snpLinux = detectLocalTeeCapability('linux', (p) => p === '/dev/sev-guest');
    expect(snpLinux.isTeeBacked).toBe(true);
    expect(snpLinux.attested).toBe(false);
    expect(snpLinux.platform).toBe('amd-sev-snp');
  });

  it('fails closed when no vendor cryptographic signature verifier is provided', async () => {
    const res = await verifyAttestationReport(makeReport(), makePolicy(), NOW_MS);
    expect(res.verified).toBe(false);
    expect(res.code).toBe('NO_CRYPTO_VERIFIER');
  });

  it('rejects non-TEE, debug-enabled, nonce mismatch, expired, rollback, unapproved measurement, and bad signature', async () => {
    const verifier = () => true;

    expect(
      (await verifyAttestationReport(makeReport({ platform: 'none' }), makePolicy({ signatureVerifier: verifier }), NOW_MS)).code
    ).toBe('TEE_UNSUPPORTED');

    expect(
      (await verifyAttestationReport(makeReport({ debugEnabled: true }), makePolicy({ signatureVerifier: verifier }), NOW_MS)).code
    ).toBe('DEBUG_ENCLAVE_REJECTED');

    expect(
      (await verifyAttestationReport(makeReport({ nonce: 'wrong-nonce' }), makePolicy({ signatureVerifier: verifier }), NOW_MS)).code
    ).toBe('NONCE_MISMATCH');

    expect(
      (await verifyAttestationReport(makeReport({ issuedAtIso: '2026-12-29T10:00:00.000Z' }), makePolicy({ signatureVerifier: verifier }), NOW_MS)).code
    ).toBe('ATTESTATION_EXPIRED');

    expect(
      (await verifyAttestationReport(makeReport({ svn: 2 }), makePolicy({ signatureVerifier: verifier }), NOW_MS)).code
    ).toBe('ROLLBACK_REJECTED');

    expect(
      (await verifyAttestationReport(makeReport({ measurementHex: 'c'.repeat(64) }), makePolicy({ signatureVerifier: verifier }), NOW_MS)).code
    ).toBe('MEASUREMENT_NOT_APPROVED');

    expect(
      (await verifyAttestationReport(makeReport(), makePolicy({ signatureVerifier: () => false }), NOW_MS)).code
    ).toBe('SIGNATURE_INVALID');
  });

  it('passes only when all policy invariants and injected vendor signature check pass', async () => {
    const verifier = vi.fn().mockResolvedValue(true);
    const res = await verifyAttestationReport(
      makeReport(),
      makePolicy({ signatureVerifier: verifier }),
      NOW_MS
    );
    expect(res.verified).toBe(true);
    expect(verifier).toHaveBeenCalledTimes(1);
  });

  it('gates secret release strictly behind passing attestation in AttestedKeyProvisioner', async () => {
    const fetchKms = vi.fn().mockResolvedValue({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      user: 'satyabrataprojectsworkspaces@gmail.com',
      pass: 'kms-mock-secret',
      receiver: 'satyabrataprojectsworkspaces@gmail.com',
    });

    const denied = createAttestedKeyProvisioner({
      report: makeReport({ debugEnabled: true }),
      policy: makePolicy({ signatureVerifier: () => true }),
      fetchSecretsFromKms: fetchKms,
      nowMs: NOW_MS,
    });
    await expect(denied.getSmtpCredentials()).rejects.toThrow(
      'TEE_KEY_PROVISION_DENIED:DEBUG_ENCLAVE_REJECTED'
    );
    expect(fetchKms).not.toHaveBeenCalled();

    const envProv = createEnvKeyProvisioner({
      SMTP_USER: 'satyabrataprojectsworkspaces@gmail.com',
      SMTP_PASS: 'mock-env-value',
    });
    expect(envProv.mode).toBe('env-standard');
    expect(envProv.requiresAttestation).toBe(false);
    expect((await envProv.getSmtpCredentials())?.user).toBe(
      'satyabrataprojectsworkspaces@gmail.com'
    );
  });
});
