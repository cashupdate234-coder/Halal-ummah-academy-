import { createHash, timingSafeEqual } from 'crypto';

export const ADMIN_EMAIL = 'halalummah001@gmail.com';

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? 'Ummah@1000';
}

export function checkCredentials(email: string, password: string): boolean {
  if (email.trim().toLowerCase() !== ADMIN_EMAIL) return false;
  const given = createHash('sha256').update(password).digest();
  const expected = createHash('sha256').update(adminPassword()).digest();
  return timingSafeEqual(given, expected);
}
