import { resolveSurvivalArchetype, type PersonaId } from "@/data/warsaw1923Data";

const DEV_ONLY_HMAC_SECRET = "swiadek-milionerzy-1923-dev-hmac-local-only";

export const CANONICAL_URL = "https://swiadek-dziejow.pl/milionerzy-1923";

export const PERSONA_LABELS: Record<PersonaId, string> = {
  slusarz: "Ślusarz fabryczny z Woli",
  nauczycielka: "Nauczycielka szkoły powszechnej",
  subiekt: "Subiekt handlowy z Marszałkowskiej",
  kolejarz: "Kolejarz węzła warszawskiego",
};

const ALLOWED_PERSONAS: readonly PersonaId[] = [
  "slusarz",
  "nauczycielka",
  "subiekt",
  "kolejarz",
];

export interface ChallengePayload {
  v: 1;
  p: PersonaId;
  s: number;
  zl: number;
  n?: string;
}

export interface ChallengePayloadInput {
  p: string;
  s: number;
  zl?: number;
  n?: string;
}

export interface ParsedChallenge extends ChallengePayload {
  verified: boolean;
  token: string;
  roleLabel: string;
  isFeminine: boolean;
  archetypeTitle: string;
}

export type ChallengeSearchInput =
  | string
  | URLSearchParams
  | Record<string, string | string[] | undefined>
  | null
  | undefined;

const SIGNER_ALLOWED_RE = /^[A-Za-z0-9ĄĆĘŁŃÓŚŹŻąćęłńóśźż _.-]{2,28}$/;
const SIGNER_HAS_ALNUM_RE = /[A-Za-z0-9ĄĆĘŁŃÓŚŹŻąćęłńóśźż]/;
const BLOCKED_URL_FRAGMENTS = ["http", "www.", ".pl", ".com", ".net", ".org", ".io", "://"];

const PROFANITY_STEMS = [
  "kurw",
  "chuj",
  "huj",
  "jeb",
  "pierdol",
  "pierdal",
  "pizd",
  "cipk",
  "cipa",
  "skurw",
  "zajeb",
  "wyjeb",
  "pojeb",
  "zjeb",
  "dziwk",
  "szmat",
  "sukinsyn",
  "kutas",
  "fiut",
  "pedal",
  "cwel",
  "czarnuch",
  "hitler",
  "nazist",
  "ssman",
  "fuck",
  "shit",
  "bitch",
  "cunt",
  "nigger",
  "nigga",
  "faggot",
  "whore",
  "dick",
  "pussy",
];

function foldForProfanityCheck(text: string): string {
  const diacriticMap: Record<string, string> = {
    ą: "a",
    ć: "c",
    ę: "e",
    ł: "l",
    ń: "n",
    ó: "o",
    ś: "s",
    ź: "z",
    ż: "z",
    "0": "o",
    "1": "i",
    "3": "e",
    "4": "a",
    "5": "s",
    "7": "t",
  };

  const lowered = text.toLowerCase();
  let folded = "";
  for (const ch of lowered) {
    const mapped = diacriticMap[ch] ?? ch;
    if (/[a-z]/.test(mapped)) {
      folded += mapped;
    }
  }
  const collapsed = folded.replace(/([a-z])\1{2,}/g, "$1");
  const singleCollapsed = folded.replace(/([a-z])\1+/g, "$1");
  return `${folded} ${collapsed} ${singleCollapsed}`;
}

export function sanitizeSigner(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const normalized = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  if (normalized.length < 2 || normalized.length > 28) return undefined;
  if (!SIGNER_ALLOWED_RE.test(normalized)) return undefined;
  if (!SIGNER_HAS_ALNUM_RE.test(normalized)) return undefined;

  const lower = normalized.toLowerCase();
  for (const frag of BLOCKED_URL_FRAGMENTS) {
    if (lower.includes(frag)) return undefined;
  }

  const foldedVariants = foldForProfanityCheck(normalized);
  for (const stem of PROFANITY_STEMS) {
    if (foldedVariants.includes(stem)) {
      return undefined;
    }
  }

  return normalized;
}

export function isAllowedPersona(val: unknown): val is PersonaId {
  return typeof val === "string" && (ALLOWED_PERSONAS as readonly string[]).includes(val);
}

/* ============================================================================
 * Izomorficzny SHA-256 + HMAC-SHA256 + Base64URL (RFC 6234 / RFC 2104)
 * ========================================================================== */

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

function sha256Bytes(message: Uint8Array): Uint8Array {
  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const bitLenHi = Math.floor((message.length * 8) / 4294967296);
  const bitLenLo = (message.length * 8) >>> 0;
  const paddedLen = Math.ceil((message.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(message);
  padded[message.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, bitLenHi, false);
  view.setUint32(paddedLen - 4, bitLenLo, false);

  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, h0, false);
  outView.setUint32(4, h1, false);
  outView.setUint32(8, h2, false);
  outView.setUint32(12, h3, false);
  outView.setUint32(16, h4, false);
  outView.setUint32(20, h5, false);
  outView.setUint32(24, h6, false);
  outView.setUint32(28, h7, false);
  return out;
}

export function hmacSha256(secret: string, message: string): Uint8Array {
  const encoder = new TextEncoder();
  let keyBytes = encoder.encode(secret);
  if (keyBytes.length > 64) {
    keyBytes = new Uint8Array(sha256Bytes(keyBytes));
  }

  const blockKey = new Uint8Array(64);
  blockKey.set(keyBytes);

  const oKeyPad = new Uint8Array(64);
  const iKeyPad = new Uint8Array(64);
  for (let i = 0; i < 64; i++) {
    oKeyPad[i] = blockKey[i] ^ 0x5c;
    iKeyPad[i] = blockKey[i] ^ 0x36;
  }

  const msgBytes = encoder.encode(message);
  const innerInput = new Uint8Array(64 + msgBytes.length);
  innerInput.set(iKeyPad, 0);
  innerInput.set(msgBytes, 64);
  const innerHash = sha256Bytes(innerInput);

  const outerInput = new Uint8Array(64 + 32);
  outerInput.set(oKeyPad, 0);
  outerInput.set(innerHash, 64);
  return sha256Bytes(outerInput);
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

const B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

function encodeBase64Url(bytes: Uint8Array): string {
  let out = "";
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out +=
      B64_CHARS[(n >>> 18) & 63] +
      B64_CHARS[(n >>> 12) & 63] +
      B64_CHARS[(n >>> 6) & 63] +
      B64_CHARS[n & 63];
  }
  const rem = bytes.length - i;
  if (rem === 1) {
    const n = bytes[i] << 16;
    out += B64_CHARS[(n >>> 18) & 63] + B64_CHARS[(n >>> 12) & 63];
  } else if (rem === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out +=
      B64_CHARS[(n >>> 18) & 63] +
      B64_CHARS[(n >>> 12) & 63] +
      B64_CHARS[(n >>> 6) & 63];
  }
  return out;
}

function decodeBase64Url(str: string): Uint8Array | null {
  if (!str || str.length > 1024 || !/^[A-Za-z0-9\-_]+$/.test(str)) {
    return null;
  }
  const rem = str.length % 4;
  if (rem === 1) return null;

  const lookup = new Int16Array(128).fill(-1);
  for (let i = 0; i < B64_CHARS.length; i++) {
    lookup[B64_CHARS.charCodeAt(i)] = i;
  }

  const outLen = Math.floor((str.length * 3) / 4);
  const out = new Uint8Array(outLen);
  let outIdx = 0;
  let buffer = 0;
  let bits = 0;

  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code >= 128) return null;
    const val = lookup[code];
    if (val < 0) return null;
    buffer = (buffer << 6) | val;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[outIdx++] = (buffer >>> bits) & 0xff;
    }
  }
  if (bits > 0 && (buffer & ((1 << bits) - 1)) !== 0) {
    return null;
  }
  return out;
}

declare global {
  var __milionerzyEphemeralHmacSecret: string | undefined;
  var __milionerzyWarnedMissingSecret: boolean | undefined;
}

function getServerHmacSecret(secretOverride?: string): string {
  if (typeof secretOverride === "string" && secretOverride.length > 0) {
    return secretOverride;
  }
  if (typeof process !== "undefined" && process.env && process.env.CHALLENGE_HMAC_SECRET) {
    return process.env.CHALLENGE_HMAC_SECRET;
  }
  if (typeof process !== "undefined" && process.env && process.env.NODE_ENV === "production") {
    if (!globalThis.__milionerzyEphemeralHmacSecret) {
      const randomBytes = new Uint8Array(32);
      globalThis.crypto.getRandomValues(randomBytes);
      globalThis.__milionerzyEphemeralHmacSecret = encodeBase64Url(randomBytes);
      if (!globalThis.__milionerzyWarnedMissingSecret) {
        globalThis.__milionerzyWarnedMissingSecret = true;
        console.warn(
          "[challengeCodec] Brak CHALLENGE_HMAC_SECRET w środowisku — wygenerowano losowy klucz sesyjny 256-bit."
        );
      }
    }
    return globalThis.__milionerzyEphemeralHmacSecret;
  }
  return DEV_ONLY_HMAC_SECRET;
}

function normalizePayload(input: ChallengePayloadInput): ChallengePayload {
  const personaId: PersonaId = isAllowedPersona(input.p) ? input.p : "slusarz";
  const saved = Number.isFinite(input.s)
    ? Math.max(0, Math.min(160, Math.round(input.s)))
    : 0;
  const zloty =
    typeof input.zl === "number" && Number.isFinite(input.zl)
      ? Math.max(0, Math.min(50_000, Math.round(input.zl)))
      : 0;
  const cleanSigner = sanitizeSigner(input.n);

  return {
    v: 1,
    p: personaId,
    s: saved,
    zl: zloty,
    ...(cleanSigner ? { n: cleanSigner } : {}),
  };
}

function validateDecodedPayload(raw: unknown): ChallengePayload | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  if (obj.v !== 1) return null;
  if (!isAllowedPersona(obj.p)) return null;
  if (
    typeof obj.s !== "number" ||
    !Number.isInteger(obj.s) ||
    obj.s < 0 ||
    obj.s > 160
  ) {
    return null;
  }
  if (
    typeof obj.zl !== "number" ||
    !Number.isInteger(obj.zl) ||
    obj.zl < 0 ||
    obj.zl > 50_000
  ) {
    return null;
  }

  const payload: ChallengePayload = {
    v: 1,
    p: obj.p,
    s: obj.s,
    zl: obj.zl,
  };

  if (obj.n !== undefined) {
    const cleanSigner = sanitizeSigner(obj.n);
    if (!cleanSigner) return null;
    payload.n = cleanSigner;
  }

  return payload;
}

export function extractChallengeToken(input: ChallengeSearchInput): string | null {
  if (!input) return null;

  if (input instanceof URLSearchParams) {
    const raw = input.get("w") ?? input.get("challenge");
    return raw && raw.trim().length > 0 ? raw.trim() : null;
  }

  if (typeof input === "object") {
    const candidate = input.w ?? input.challenge;
    const str = Array.isArray(candidate) ? candidate[0] : candidate;
    return typeof str === "string" && str.trim().length > 0 ? str.trim() : null;
  }

  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed || trimmed.length > 2048) return null;
    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("?") ||
      trimmed.includes("w=") ||
      trimmed.includes("challenge=")
    ) {
      try {
        const queryPart = trimmed.includes("?")
          ? trimmed.slice(trimmed.indexOf("?") + 1)
          : trimmed;
        const sp = new URLSearchParams(queryPart);
        const extracted = sp.get("w") ?? sp.get("challenge");
        return extracted && extracted.trim().length > 0 ? extracted.trim() : null;
      } catch {
        return null;
      }
    }
    return trimmed;
  }

  return null;
}

/**
 * Podpisuje kryptograficznie ładunek wyzwania kluczem HMAC-SHA256 po stronie serwera.
 */
export function signChallengePayload(
  input: ChallengePayloadInput,
  secretOverride?: string
): string {
  const secret = getServerHmacSecret(secretOverride);
  const payload = normalizePayload(input);
  const payloadB64 = encodeBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sigBytes = hmacSha256(secret, payloadB64);
  const sigB64 = encodeBase64Url(sigBytes);
  return `${payloadB64}.${sigB64}`;
}

export function buildSignedShareUrl(token: string, origin = "https://swiadek-dziejow.pl"): string {
  return `${origin.replace(/\/$/, "")}/milionerzy-1923?w=${encodeURIComponent(token)}`;
}

function hydrateParsedChallenge(
  payload: ChallengePayload,
  token: string,
  verified: boolean
): ParsedChallenge {
  return {
    ...payload,
    verified,
    token,
    roleLabel: PERSONA_LABELS[payload.p],
    isFeminine: payload.p === "nauczycielka",
    archetypeTitle: resolveSurvivalArchetype(payload.s).title,
  };
}

/**
 * Weryfikuje po stronie serwera podpis HMAC-SHA256 tokenu `?w=<payload>.<sig>`.
 * Niepodpisane query stringi (`?n=&a=&role=&s=...`) lub błędne podpisy zwracają `null`.
 */
export function parseAndVerifyChallenge(
  input: ChallengeSearchInput,
  secretOverride?: string
): ParsedChallenge | null {
  const token = extractChallengeToken(input);
  if (!token || token.length > 1024) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const providedSig = decodeBase64Url(sigB64);
  if (!providedSig || providedSig.length !== 32) {
    return null;
  }

  const secret = getServerHmacSecret(secretOverride);
  const expectedSig = hmacSha256(secret, payloadB64);
  if (!timingSafeEqualBytes(providedSig, expectedSig)) {
    return null;
  }

  const decodedBytes = decodeBase64Url(payloadB64);
  if (!decodedBytes || decodedBytes.length > 512) return null;

  let parsedJson: unknown;
  try {
    const jsonText = new TextDecoder("utf-8", { fatal: true }).decode(decodedBytes);
    parsedJson = JSON.parse(jsonText);
  } catch {
    return null;
  }

  const validPayload = validateDecodedPayload(parsedJson);
  if (!validPayload) return null;

  return hydrateParsedChallenge(validPayload, token, true);
}

/**
 * Bezpieczne odczytanie struktury 2-częściowego tokenu `?w=` w przeglądarce (baner wyzwania).
 * Nie ma wpływu na SSR `<title>` ani karty OpenGraph (które wymagają weryfikacji HMAC na serwerze).
 */
export function decodeChallengeForClient(input: ChallengeSearchInput): ParsedChallenge | null {
  const token = extractChallengeToken(input);
  if (!token || token.length > 1024) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, sigB64] = parts;
  const sigBytes = decodeBase64Url(sigB64);
  if (!sigBytes || sigBytes.length !== 32) return null;

  const decodedBytes = decodeBase64Url(payloadB64);
  if (!decodedBytes || decodedBytes.length > 512) return null;

  try {
    const jsonText = new TextDecoder("utf-8", { fatal: true }).decode(decodedBytes);
    const validPayload = validateDecodedPayload(JSON.parse(jsonText));
    if (!validPayload) return null;
    return hydrateParsedChallenge(validPayload, token, false);
  } catch {
    return null;
  }
}
