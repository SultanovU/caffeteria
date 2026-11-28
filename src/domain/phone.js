/** Uzbekistan phone formatting. Pure functions: usable by UI and tests. */
export function nationalDigits(value) {
  const raw = String(value ?? "");
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("998") && (raw.startsWith("+") || digits.length > 9)) {
    digits = digits.slice(3);
  }
  return digits.slice(0, 9);
}

export function formatPhone(value) {
  const digits = nationalDigits(value);
  if (!digits) return "";
  return (
    "+998 " +
    [
      digits.slice(0, 2),
      digits.slice(2, 5),
      digits.slice(5, 7),
      digits.slice(7, 9),
    ]
      .filter(Boolean)
      .join(" ")
  );
}

export function canonicalPhone(value) {
  const digits = nationalDigits(value);
  return digits ? "+998" + digits : "";
}

export function validPhone(value) {
  return /^\+998\d{9}$/.test(canonicalPhone(value));
}
