/**
 * Modular Trusted Execution Environment (TEE) / Confidential Computing interfaces.
 * Designed so standard non-TEE hosts (e.g., macOS dev machines, Vercel serverless)
 * report status honestly (`isTeeBacked: false`, `attested: false`) while allowing
 * future migration of sensitive backend workloads to AMD SEV-SNP, Intel TDX,
 * AWS Nitro Enclaves, GCP Confidential Computing, or Azure Confidential Computing.
 */

export type TeePlatform =
  | 'none'
  | 'intel-sgx'
  | 'intel-tdx'
  | 'amd-sev-snp'
  | 'aws-nitro-enclaves'
  | 'gcp-confidential-vm'
  | 'azure-confidential-vm';

export interface TeeRuntimeStatus {
  isTeeBacked: boolean;
  attested: boolean;
  platform: TeePlatform;
  reason: string;
}

export interface AttestationReport {
  platform: TeePlatform;
  /** Hex-encoded workload measurement (e.g., MRENCLAVE, MRTD, SNP launch digest, PCR0). */
  measurementHex: string;
  /** Cryptographic nonce bound to this attestation challenge to prevent replay attacks. */
  nonce: string;
  /** ISO-8601 timestamp when the quote/report was issued. */
  issuedAtIso: string;
  /** Security Version Number (SVN) used for rollback protection. */
  svn: number;
  /** Whether enclave/VM debugging is enabled (MUST be false in production). */
  debugEnabled: boolean;
  /** Hex-encoded hardware signature over the attestation evidence. */
  signatureHex: string;
  /** Optional raw vendor quote payload (e.g., DCAP quote, SNP report, Nitro COSE_Sign1). */
  rawQuoteBase64?: string;
}

/**
 * Callback that MUST invoke real vendor cryptographic verification (e.g., AMD KDS VCEK,
 * Intel DCAP PCK/QVL, AWS Nitro root CA COSE_Sign1). Never stub this to return true in prod.
 */
export type VendorSignatureVerifier = (
  report: AttestationReport
) => Promise<boolean> | boolean;

export interface AttestationPolicy {
  allowedPlatforms: readonly Exclude<TeePlatform, 'none'>[];
  allowedMeasurements: readonly string[];
  expectedNonce: string;
  maxAgeMs: number;
  minSvn: number;
  signatureVerifier?: VendorSignatureVerifier;
}

export type AttestationFailureCode =
  | 'TEE_UNSUPPORTED'
  | 'PLATFORM_NOT_ALLOWED'
  | 'INVALID_ATTESTATION_FORMAT'
  | 'DEBUG_ENCLAVE_REJECTED'
  | 'NONCE_MISMATCH'
  | 'ATTESTATION_EXPIRED'
  | 'FUTURE_TIMESTAMP'
  | 'ROLLBACK_REJECTED'
  | 'MEASUREMENT_NOT_APPROVED'
  | 'NO_CRYPTO_VERIFIER'
  | 'SIGNATURE_INVALID';

export interface AttestationVerificationResult {
  verified: boolean;
  code?: AttestationFailureCode;
  reason: string;
}
