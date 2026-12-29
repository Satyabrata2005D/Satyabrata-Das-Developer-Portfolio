import { verifyAttestationReport } from './attestationPolicy.js';
import type { AttestationPolicy, AttestationReport } from './types.js';

export interface ProvisionedSecretBundle {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  receiver: string;
}

export interface KeyProvisioner {
  readonly mode: 'env-standard' | 'attested-kms';
  readonly requiresAttestation: boolean;
  getSmtpCredentials(): Promise<ProvisionedSecretBundle | null>;
}

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function parseEnvSmtpBundle(
  env: NodeJS.ProcessEnv = process.env
): ProvisionedSecretBundle | null {
  const host = (env.SMTP_HOST ?? 'smtp.gmail.com').trim();
  const port = Number.parseInt((env.SMTP_PORT ?? '465').trim(), 10);
  const secureRaw = (env.SMTP_SECURE ?? 'true').trim().toLowerCase();
  const secure = secureRaw === 'true' || secureRaw === '1' || port === 465;
  const user = (env.SMTP_USER ?? '').trim();
  const pass = (env.SMTP_PASS ?? '').replace(/\s+/g, '');
  const receiver = (env.CONTACT_RECEIVER ?? user).trim();

  if (
    !host ||
    !Number.isFinite(port) ||
    port <= 0 ||
    !user ||
    !EMAIL_PATTERN.test(user) ||
    !pass ||
    pass === 'YOUR_NEW_GOOGLE_APP_PASSWORD' ||
    pass === 'YOUR_NEW_APP_PASSWORD' ||
    !receiver ||
    !EMAIL_PATTERN.test(receiver)
  ) {
    return null;
  }

  return { host, port, secure, user, pass, receiver };
}

/**
 * Standard non-TEE key provisioner used on local dev machines and Vercel serverless.
 * Reads credentials strictly from server-side environment variables; never logs values.
 */
export function createEnvKeyProvisioner(
  env: NodeJS.ProcessEnv = process.env
): KeyProvisioner {
  return {
    mode: 'env-standard',
    requiresAttestation: false,
    async getSmtpCredentials() {
      return parseEnvSmtpBundle(env);
    },
  };
}

/**
 * Modular attestation-gated key provisioner for future Confidential Computing deployments
 * (e.g., AWS Nitro Enclaves + KMS attestation policy, GCP Confidential VM + Cloud KMS,
 * or Azure Confidential VM + Managed HSM SKR).
 *
 * Refuses to release secrets unless `verifyAttestationReport()` passes completely.
 */
export function createAttestedKeyProvisioner(options: {
  report: AttestationReport;
  policy: AttestationPolicy;
  fetchSecretsFromKms: () => Promise<ProvisionedSecretBundle>;
  nowMs?: number;
}): KeyProvisioner {
  return {
    mode: 'attested-kms',
    requiresAttestation: true,
    async getSmtpCredentials() {
      const check = await verifyAttestationReport(
        options.report,
        options.policy,
        options.nowMs
      );
      if (!check.verified) {
        throw new Error(`TEE_KEY_PROVISION_DENIED:${check.code ?? 'UNKNOWN'}`);
      }
      return await options.fetchSecretsFromKms();
    },
  };
}
