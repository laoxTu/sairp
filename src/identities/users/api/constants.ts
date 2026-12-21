// 用于格式化邮箱
export function normalizeEmail(text: string) {
  return text.trim().normalize('NFC').toLowerCase();
}
