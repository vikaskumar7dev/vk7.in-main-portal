import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";

function getSecretKey() {
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "vikas-portfolio-dev-secret";

  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptValue(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, getSecretKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptValue(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const [ivHex, tagHex, encryptedHex] = value.split(":");

  if (!ivHex || !tagHex || !encryptedHex) {
    return null;
  }

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    getSecretKey(),
    Buffer.from(ivHex, "hex"),
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}

export function signPayload(payload: Record<string, unknown>) {
  const json = JSON.stringify(payload);
  const signature = crypto
    .createHmac("sha256", getSecretKey())
    .update(json)
    .digest("hex");

  return Buffer.from(JSON.stringify({ json, signature })).toString("base64url");
}

export function verifyPayload<T>(token: string | undefined): T | null {
  if (!token) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(token, "base64url").toString("utf8")) as {
      json: string;
      signature: string;
    };

    const expected = crypto
      .createHmac("sha256", getSecretKey())
      .update(parsed.json)
      .digest("hex");

    if (parsed.signature !== expected) {
      return null;
    }

    return JSON.parse(parsed.json) as T;
  } catch {
    return null;
  }
}

