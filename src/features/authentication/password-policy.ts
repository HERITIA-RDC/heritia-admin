export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 256;

export type PasswordStrengthLevel =
  | "EMPTY"
  | "WEAK"
  | "FAIR"
  | "GOOD"
  | "STRONG";

export interface PasswordPolicyResult {
  isValid: boolean;
  errors: readonly string[];
  score: number;
  percentage: number;
  level: PasswordStrengthLevel;
  label: string;
  checks: {
    minimumLength: boolean;
    acceptableLength: boolean;
    notCommon: boolean;
  };
}

const COMMON_PASSWORDS = new Set([
  "12345678",
  "123456789",
  "1234567890",
  "87654321",
  "admin123",
  "abcdefgh",
  "abcdefghij",
  "azerty123",
  "bonjour123",
  "heritia123",
  "iloveyou",
  "letmein123",
  "motdepasse",
  "password",
  "password1",
  "qwerty123",
  "qwertyui",
  "qwertyuiop",
  "welcome1",
]);

const STRENGTH_LABELS: Record<PasswordStrengthLevel, string> = {
  EMPTY: "Non évalué",
  WEAK: "Faible",
  FAIR: "Acceptable",
  GOOD: "Bon",
  STRONG: "Fort",
};

function isRepeatedSequence(value: string): boolean {
  return /^(.)\1+$/.test(value) || /^(.{1,4})\1{2,}$/.test(value);
}

function isCommonPassword(value: string): boolean {
  const normalized = value.toLocaleLowerCase("fr");
  return COMMON_PASSWORDS.has(normalized)
    || isRepeatedSequence(normalized);
}

function calculateScore(password: string): number {
  if (!password) return 0;

  let score = 0;
  if (password.length >= PASSWORD_MIN_LENGTH) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  if (password.length >= 24) score += 1;
  if (/[a-zà-ÿ]/i.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^\p{L}\p{N}]/u.test(password)) score += 1;
  if (/\s/.test(password) && password.trim().split(/\s+/).length >= 3) {
    score += 1;
  }
  if (isCommonPassword(password)) score = Math.min(score, 1);

  return Math.min(score, 8);
}

function strengthLevel(score: number): PasswordStrengthLevel {
  if (score === 0) return "EMPTY";
  if (score <= 2) return "WEAK";
  if (score <= 4) return "FAIR";
  if (score <= 6) return "GOOD";
  return "STRONG";
}

/**
 * Politique commune à l'inscription, au changement et à la réinitialisation.
 * La longueur et le rejet des secrets connus comme faibles sont obligatoires.
 * Les mélanges arbitraires de catégories de caractères ne le sont pas.
 */
export function evaluatePassword(password: string): PasswordPolicyResult {
  const checks = {
    minimumLength: password.length >= PASSWORD_MIN_LENGTH,
    acceptableLength: password.length <= PASSWORD_MAX_LENGTH,
    notCommon: Boolean(password) && !isCommonPassword(password),
  };
  const errors: string[] = [];

  if (!checks.minimumLength) {
    errors.push(`Utilisez au moins ${PASSWORD_MIN_LENGTH} caractères.`);
  }
  if (!checks.acceptableLength) {
    errors.push(`Le mot de passe ne peut pas dépasser ${PASSWORD_MAX_LENGTH} caractères.`);
  }
  if (password && !checks.notCommon) {
    errors.push("Ce mot de passe est trop courant ou trop facile à deviner.");
  }

  const score = calculateScore(password);
  const level = strengthLevel(score);

  return {
    isValid: errors.length === 0,
    errors,
    score,
    percentage: Math.round((score / 8) * 100),
    level,
    label: STRENGTH_LABELS[level],
    checks,
  };
}

