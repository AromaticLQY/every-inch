import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Role, User } from '../lib/domain.ts';
import { db } from './db.ts';
import { AppError, assert } from './errors.ts';
import { audit, now, requireWritable } from './repository.ts';
const COOKIE = 'every_inch_session';
export function digest(s: string) { return createHash('sha256').update(s).digest('hex'); }
export function passwordHash(password: string) { const salt = randomBytes(16).toString('hex'); return `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`; }
function passwordMatches(password: string, encoded: string) { const [, salt, hex] = encoded.split('$'); if (!salt || !hex)
    return false; const actual = scryptSync(password, salt, 64), expected = Buffer.from(hex, 'hex'); return actual.length === expected.length && timingSafeEqual(actual, expected); }
export function createUser(email: string, password: string, name: string, role: Role = 'user') { requireWritable(); assert(password.length >= 12, 422, 'WEAK_PASSWORD', '密码至少 12 个字符。'); const user: User = { id: randomUUID(), email: email.trim().toLowerCase(), name, role }; db().prepare('INSERT INTO users VALUES(?,?,?,?,?,?,?)').run(user.id, user.email, user.name, user.role, passwordHash(password), now(), now()); return user; }
export function rateLimit(key: string, limit: number, windowMs: number) { const time = Date.now(); const old = db().prepare('SELECT * FROM rate_limits WHERE key=?').get(key); if (!old || time - Number(old.window_start) > windowMs) {
    db().prepare('INSERT INTO rate_limits VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET count=1,window_start=excluded.window_start').run(key, 1, time);
    return;
} if (Number(old.count) >= limit)
    throw new AppError(429, 'RATE_LIMITED', '操作过于频繁，请稍后再试。', { retry_after: Math.ceil(windowMs / 1000) }); db().prepare('UPDATE rate_limits SET count=count+1 WHERE key=?').run(key); }
export function login(email: string, password: string, request: Request) { requireWritable(); rateLimit(`login:${digest(email.toLowerCase())}`, 8, 15 * 60000); const row = db().prepare('SELECT * FROM users WHERE email=?').get(email.trim().toLowerCase()); const encoded = row ? String(row.password_hash) : `scrypt$invalid-user-padding$${'0'.repeat(128)}`; assert(passwordMatches(password, encoded) && row, 401, 'INVALID_CREDENTIALS', '邮箱或密码不正确。'); const user: User = { id: String(row.id), email: String(row.email), name: String(row.name), role: row.role as Role }; const token = randomBytes(32).toString('base64url'); db().prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(digest(token), user.id, new Date(Date.now() + 7 * 24 * 3600000).toISOString(), now()); audit(user.id, 'auth.login', 'user', user.id); return { user, cookie: `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}` }; }
export function currentUser(request: Request): User | null { const token = request.headers.get('cookie')?.split(';').map(x => x.trim()).find(x => x.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1); if (!token)
    return null; const row = db().prepare('SELECT u.id,u.email,u.name,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').get(digest(token), now()); return row ? { id: String(row.id), email: String(row.email), name: String(row.name), role: row.role as Role } : null; }
export function requireUser(request: Request, role: Role = 'user') { const user = currentUser(request); assert(user, 401, 'AUTH_REQUIRED', '请先登录，以保存和查看自己的记录。'); const level = { user: 0, editor: 1, admin: 2 }; assert(level[user.role] >= level[role], 403, 'FORBIDDEN', '当前账号没有此操作权限。'); return user; }
export function csrf(request: Request) { const origin = request.headers.get('origin'), expected = new URL(request.url).origin; assert(origin ? origin === expected : request.headers.get('x-every-inch-csrf') === '1', 403, 'CSRF_REJECTED', '请求来源校验失败，请从本站页面重新操作。'); }
export function logout(request: Request) { const token = request.headers.get('cookie')?.split(';').map(x => x.trim()).find(x => x.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1); if (token)
    db().prepare('DELETE FROM sessions WHERE token_hash=?').run(digest(token)); return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`; }
