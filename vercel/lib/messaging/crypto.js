import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { MessagingError } from "./errors.js";

const ALGORITHM = "aes-256-gcm";
const VERSION = "v1";

function encryptionKey() {
  const raw = String(process.env.TOKEN_ENCRYPTION_KEY || "").trim();
  if (!raw) {
    throw new MessagingError(
      "TOKEN_ENCRYPTION_KEY is not configured. Add it in Vercel Environment Variables.",
      { status: 503, code: "ENCRYPTION_NOT_CONFIGURED" }
    );
  }

  let key;
  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    key = Buffer.from(raw, "hex");
  } else {
    key = Buffer.from(raw, "base64");
  }
  if (key.length !== 32) {
    throw new MessagingError(
      "TOKEN_ENCRYPTION_KEY must be a base64-encoded or hex-encoded 32-byte key.",
      { status: 503, code: "ENCRYPTION_KEY_INVALID" }
    );
  }
  return key;
}

// Encrypts a JSON-serializable object with AES-256-GCM. Output is safe to store
// in Firestore `messageChannelSecrets` but must never be sent to the browser.
export function encryptJson(value) {
  const key = encryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const plaintext = Buffer.from(JSON.stringify(value), "utf8");
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv.toString("base64"), tag.toString("base64"), ciphertext.toString("base64")].join(":");
}

export function decryptJson(encoded) {
  const parts = String(encoded || "").split(":");
  if (parts.length !== 4 || parts[0] !== VERSION) {
    throw new MessagingError("Stored channel secret is unreadable.", {
      status: 500,
      code: "SECRET_DECRYPT_FAILED",
    });
  }
  const key = encryptionKey();
  try {
    const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(parts[1], "base64"));
    decipher.setAuthTag(Buffer.from(parts[2], "base64"));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(parts[3], "base64")),
      decipher.final(),
    ]);
    return JSON.parse(plaintext.toString("utf8"));
  } catch {
    throw new MessagingError("Stored channel secret could not be decrypted.", {
      status: 500,
      code: "SECRET_DECRYPT_FAILED",
    });
  }
}

export function timingSafeEqualStrings(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  if (!left.length || left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function sha256Hex(value) {
  return createHash("sha256").update(String(value)).digest("hex");
}

export function randomToken(bytes = 24) {
  return randomBytes(bytes).toString("hex");
}
