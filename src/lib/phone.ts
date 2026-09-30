export function normalizePhone(value: string): string | null {
  const digits = value.replace(/[\s()+.-]/g, "");
  return /^\d{8,15}$/.test(digits) ? digits : null;
}

export function isAllowedPhone(phone: string): boolean {
  return (process.env.ALLOWED_WHATSAPP_NUMBERS ?? "")
    .split(",")
    .map((value) => normalizePhone(value.trim()))
    .includes(phone);
}
