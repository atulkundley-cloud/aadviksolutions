import crypto from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';

function getEncryptionKey() {
  const raw = (process.env.WA_TOKEN_ENCRYPTION_KEY || process.env.META_APP_SECRET || '').trim();
  if (!raw) {
    throw new Error('WA_TOKEN_ENCRYPTION_KEY is not configured on the server.');
  }
  // Derive a deterministic 32-byte key from the env secret using SHA-256
  return crypto.createHash('sha256').update(raw, 'utf8').digest();
}

export function encryptSecret(plaintext) {
  const value = String(plaintext || '');
  if (!value) return { ciphertext: '', iv: '', authTag: '' };
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return {
    ciphertext: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
  };
}

export function decryptSecret(ciphertext, ivB64, authTagB64) {
  if (!ciphertext || !ivB64 || !authTagB64) return '';
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(ivB64, 'base64')
  );
  decipher.setAuthTag(Buffer.from(authTagB64, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(ciphertext, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}
