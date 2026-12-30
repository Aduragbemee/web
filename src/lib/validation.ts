import { z } from "zod";

const COUNTRY_RULES: Record<
  string,
  { name: string; minDigits: number; maxDigits: number; pattern?: RegExp }
> = {
  "+234": {
    name: "Nigeria",
    minDigits: 10,
    maxDigits: 10,
    pattern: /^[789]\d{9}$/,
  },
  "+44": { name: "United Kingdom", minDigits: 10, maxDigits: 10 },
  "+1": { name: "US / Canada", minDigits: 10, maxDigits: 10 },
  "+233": { name: "Ghana", minDigits: 9, maxDigits: 9 },
  "+27": { name: "South Africa", minDigits: 9, maxDigits: 9 },
  "+254": { name: "Kenya", minDigits: 9, maxDigits: 9 },
  "+971": { name: "UAE", minDigits: 9, maxDigits: 9 },
  "+49": { name: "Germany", minDigits: 10, maxDigits: 11 },
  "+33": { name: "France", minDigits: 9, maxDigits: 9 },
  "+353": { name: "Ireland", minDigits: 9, maxDigits: 9 },
  "+31": { name: "Netherlands", minDigits: 9, maxDigits: 9 },
  "+61": { name: "Australia", minDigits: 9, maxDigits: 9 },
};

const FAKE_PATTERNS = [
  /^(\d)\1{6,}$/, // 0000000000, 1111111111
  /0123456|1234567|2345678|9876543/,
];

export function validateInternationalPhone(raw: string): {
  valid: boolean;
  normalized?: string;
  message?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("+")) {
    return {
      valid: false,
      message: "Please select a country code and enter a valid phone number.",
    };
  }

  // Match longest known dial code first
  const dialCodes = Object.keys(COUNTRY_RULES).sort(
    (a, b) => b.length - a.length
  );
  const matchedCode = dialCodes.find((code) => trimmed.startsWith(code));

  if (matchedCode) {
    const rule = COUNTRY_RULES[matchedCode];
    let local = trimmed.slice(matchedCode.length).replace(/\D/g, "");

    // Normalize accidental leading trunk '0' (e.g. +234 0801... -> 801...)
    if (local.startsWith("0") && local.length === rule.minDigits + 1) {
      local = local.slice(1);
    }

    if (local.length < rule.minDigits || local.length > rule.maxDigits) {
      return {
        valid: false,
        message: `${rule.name} (${matchedCode}) numbers must have ${
          rule.minDigits === rule.maxDigits
            ? rule.minDigits
            : `${rule.minDigits}–${rule.maxDigits}`
        } digits.`,
      };
    }

    if (rule.pattern && !rule.pattern.test(local)) {
      return {
        valid: false,
        message: `Please enter a valid ${rule.name} mobile or WhatsApp number.`,
      };
    }

    if (FAKE_PATTERNS.some((p) => p.test(local))) {
      return {
        valid: false,
        message: "Please enter a real, reachable phone number.",
      };
    }

    return { valid: true, normalized: `${matchedCode}${local}` };
  }

  // Generic E.164 fallback (7 to 15 digits total)
  const digitsOnly = trimmed.replace(/\D/g, "");
  if (digitsOnly.length < 7 || digitsOnly.length > 15) {
    return {
      valid: false,
      message: "Please enter a valid international phone number (7–15 digits).",
    };
  }

  if (FAKE_PATTERNS.some((p) => p.test(digitsOnly))) {
    return {
      valid: false,
      message: "Please enter a real, reachable phone number.",
    };
  }

  return { valid: true, normalized: `+${digitsOnly}` };
}

export const requiredPhoneSchema = z
  .string()
  .trim()
  .superRefine((val, ctx) => {
    const res = validateInternationalPhone(val);
    if (!res.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: res.message || "Invalid phone number.",
      });
    }
  })
  .transform((val) => validateInternationalPhone(val).normalized || val);

export const optionalPhoneSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .superRefine((val, ctx) => {
    if (!val) return;
    const res = validateInternationalPhone(val);
    if (!res.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: res.message || "Invalid phone number.",
      });
    }
  })
  .transform((val) =>
    val ? validateInternationalPhone(val).normalized || val : ""
  );
