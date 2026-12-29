import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Origin, User } from '../lib/domain.ts';
import { db } from './db.ts';
import { assert } from './errors.ts';
import { audit, now } from './repository.ts';
export interface Asset {
    id: string;
    ownerId: string;
    environment: 'live' | 'fixture';
    origin: Origin;
    filename: string;
    mime: string;
    sha256: string;
    sizeBytes: number;
    public: boolean;
    redacted: boolean;
    license: string;
    createdAt: string;
    deletedAt: string | null;
    expiresAt: string | null;
}
const MIME = new Set(['text/plain', 'text/csv', 'application/json', 'application/pdf', 'image/png', 'image/jpeg', 'image/webp']);
export function assetFrom(r: Record<string, unknown>): Asset { return { id: String(r.id), ownerId: String(r.owner_id), environment: r.environment as Asset['environment'], origin: r.origin as Origin, filename: String(r.filename), mime: String(r.mime), sha256: String(r.sha256), sizeBytes: Number(r.size_bytes), public: Boolean(r.public), redacted: Boolean(r.redacted), license: String(r.license), createdAt: String(r.created_at), deletedAt: r.deleted_at ? String(r.deleted_at) : null, expiresAt: r.expires_at ? String(r.expires_at) : null }; }
export function createAsset(actor: User, bytes: Uint8Array, metadata: {
    filename: string;
    mime: string;
    environment: 'live' | 'fixture';
    origin: Origin;
    license: string;
    redacted: boolean;
}) { assert(bytes.length > 0 && bytes.length <= 5 * 1024 * 1024, 413, 'UPLOAD_SIZE', '附件需为 1 字节至 5 MB。'); assert(MIME.has(metadata.mime), 422, 'UPLOAD_TYPE', '仅支持文本、CSV、JSON、PDF、PNG、JPEG、WebP。'); if (metadata.mime === 'application/pdf')
    assert(Buffer.from(bytes.slice(0, 5)).toString() === '%PDF-', 422, 'UPLOAD_SIGNATURE', 'PDF 文件标识不正确。'); if (metadata.mime === 'image/png')
    assert(Buffer.from(bytes.slice(0, 8)).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), 422, 'UPLOAD_SIGNATURE', 'PNG 文件标识不正确。'); if (metadata.mime === 'image/jpeg')
    assert(bytes[0] === 255 && bytes[1] === 216, 422, 'UPLOAD_SIGNATURE', 'JPEG 文件标识不正确。'); if (metadata.mime === 'image/webp')
    assert(Buffer.from(bytes.slice(0, 4)).toString() === 'RIFF' && Buffer.from(bytes.slice(8, 12)).toString() === 'WEBP', 422, 'UPLOAD_SIGNATURE', 'WebP 文件标识不正确。'); assert(metadata.environment === 'fixture' ? metadata.origin === 'demo_fixture' : metadata.origin !== 'demo_fixture', 422, 'ORIGIN_ENVIRONMENT_MISMATCH', '演示证据与真实运行证据必须隔离。'); const id = randomUUID(), dir = resolve(process.env.EVERY_INCH_ASSET_DIR || resolve(process.cwd(), '.data/evidence')); mkdirSync(dir, { recursive: true, mode: 0o700 }); const path = resolve(dir, id); writeFileSync(path, bytes, { mode: 0o600, flag: 'wx' }); db().prepare('INSERT INTO evidence_assets(id,owner_id,environment,origin,filename,mime,path,sha256,size_bytes,public,redacted,license,created_at,deleted_at,expires_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(id, actor.id, metadata.environment, metadata.origin, metadata.filename.replace(/[^\p{L}\p{N}._ -]/gu, '_').slice(0, 160), metadata.mime, path, createHash('sha256').update(bytes).digest('hex'), bytes.length, 0, metadata.redacted ? 1 : 0, metadata.license, now(), null, new Date(Date.now() + 90 * 24 * 3600000).toISOString()); audit(actor.id, 'evidence.upload', 'asset', id, null, { environment: metadata.environment, mime: metadata.mime, size: bytes.length }); return getAsset(id)!; }
export function getAsset(id: string) { const row = db().prepare('SELECT * FROM evidence_assets WHERE id=? AND deleted_at IS NULL').get(id); return row ? assetFrom(row) : undefined; }
export function assetResponse(id: string, user: User | null) { const row = db().prepare('SELECT * FROM evidence_assets WHERE id=? AND deleted_at IS NULL').get(id); assert(row, 404, 'NOT_FOUND', '证据附件不存在。'); const asset = assetFrom(row); assert(!asset.expiresAt || asset.expiresAt > new Date().toISOString(), 410, 'EVIDENCE_EXPIRED', '证据已到保留期限，需要重新核验。'); assert(asset.public || user?.id === asset.ownerId || user?.role === 'editor' || user?.role === 'admin', 404, 'NOT_FOUND', '证据附件不存在。'); const bytes = readFileSync(String(row.path)); assert(createHash('sha256').update(bytes).digest('hex') === asset.sha256, 409, 'EVIDENCE_INTEGRITY', '附件哈希不一致，已停止展示。'); return new Response(bytes, { headers: { 'Content-Type': asset.mime, 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(asset.filename)}`, 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox", 'Cache-Control': 'private,no-store' } }); }
export function publicAssetValid(id: string) { const row = db().prepare('SELECT * FROM evidence_assets WHERE id=? AND deleted_at IS NULL AND public=1').get(id); if (!row)
    return false; const asset = assetFrom(row); if (asset.expiresAt && asset.expiresAt <= new Date().toISOString())
    return false; try {
    return createHash('sha256').update(readFileSync(String(row.path))).digest('hex') === asset.sha256;
}
catch {
    return false;
} }
