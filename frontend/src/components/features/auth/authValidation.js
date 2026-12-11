// Aturan mengikuti API.md (Auth). Jangan menambah aturan yang tidak terdokumentasi.
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9_.-]{2,49}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_HINT =
  "8-72 characters, with at least one letter and one number.";
export const NAME_HINT =
  "3-50 characters: letters, numbers, dot, underscore, or hyphen. Must start with a letter or number.";

export function validateEmail(value) {
  const v = value.trim();
  if (!v) return "Email is required";
  if (v.length > 100) return "Email must be at most 100 characters";
  if (!EMAIL_RE.test(v)) return "Enter a valid email address";
  return "";
}

export function validateName(value) {
  const v = value.trim();
  if (!v) return "Username is required";
  if (!NAME_RE.test(v)) return "Username format is not valid";
  return "";
}

export function validateNewPassword(value) {
  if (value.length < 8) return "Password must be at least 8 characters";
  if (value.length > 72) return "Password must be at most 72 characters";
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value))
    return "Password must contain a letter and a number";
  return "";
}
