/** The number as WhatsApp wants it, with the country and only digits. Numbers without a country are Pakistani. Empty when it cannot be right. */
export function whatsappNumber(text: string): string {
  const international = /^\s*(\+|00)/.test(text);
  const digits = text.replace(/[\s()+.-]/g, '').replace(/^00/, '');
  if (!/^\d+$/.test(digits)) return '';
  if (international) return digits.length >= 8 && digits.length <= 15 ? digits : '';
  if (/^03\d{9}$/.test(digits)) return `92${digits.slice(1)}`;
  if (/^3\d{9}$/.test(digits)) return `92${digits}`;
  return /^923\d{9}$/.test(digits) ? digits : '';
}
