// Утиліти для генерації та перевірки коротких кодів
const crypto = require('crypto');

const ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CODE_LENGTH = 6;
const CODE_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;
const RESERVED = new Set(['api', 'docs', 'health', 'favicon.ico']);

function generateCode() {
  let code = '';
  const randomBytes = crypto.randomBytes(CODE_LENGTH);
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += ALPHABET[randomBytes[i] % ALPHABET.length];
  }
  return code;
}

function isValidUrl(url) {
  if (typeof url !== 'string' || url.length === 0) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidAlias(alias) {
  if (typeof alias !== 'string') return false;
  if (!CODE_PATTERN.test(alias)) return false;
  if (RESERVED.has(alias.toLowerCase())) return false;
  return true;
}

module.exports = { generateCode, isValidUrl, isValidAlias, CODE_PATTERN, RESERVED };