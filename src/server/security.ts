import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { request } from 'node:https';
import { AppError, assert } from './errors.ts';
export function publicAddress(address: string) { if (isIP(address) === 4) {
    const p = address.split('.').map(Number);
    return !(p[0] === 0 || p[0] === 10 || p[0] === 127 || p[0] >= 224 || (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) || (p[0] === 192 && p[1] === 168) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127) || (p[0] === 198 && (p[1] === 18 || p[1] === 19)));
} if (isIP(address) === 6) {
    let a: string;
    try {
        a = new URL(`http://[${address}]/`).hostname.slice(1, -1).toLowerCase();
    }
    catch {
        return false;
    }
    const first = parseInt(a.split(':')[0] || '0', 16);
    return first >= 0x2000 && first <= 0x3fff && !a.startsWith('2001:db8:') && !a.includes('::ffff:');
} return false; }
export function checkedUrl(raw: string, hosts: string[]) { let u: URL; try {
    u = new URL(raw);
}
catch {
    throw new AppError(422, 'INVALID_URL', '请输入完整的 HTTPS 链接。');
} assert(u.protocol === 'https:' && !u.username && !u.password && (!u.port || u.port === '443') && !isIP(u.hostname), 422, 'UNSAFE_URL', '仅允许登记域名的公开 HTTPS 地址。'); assert(hosts.includes(u.hostname.toLowerCase()), 403, 'HOST_NOT_ALLOWED', '这个域名不在来源允许清单。'); u.hash = ''; for (const k of [...u.searchParams.keys()])
    if (/^utm_|^(fbclid|gclid)$/i.test(k))
        u.searchParams.delete(k); return u; }
export interface ConditionalSourceRequest {
    etag?: string | null;
    lastModified?: string | null;
    validatorUrl?: string | null;
}
export interface SourceFetchResponse {
    url: string;
    text: string;
    contentType: string;
    status?: 200 | 304;
    etag?: string | null;
    lastModified?: string | null;
}
/** Validators are opaque resource metadata: never forward them to a different URL. */
export function conditionalSourceHeaders(url: string, options: ConditionalSourceRequest) {
    const headers: Record<string, string> = {};
    if (url !== options.validatorUrl) return headers;
    const bounded = (value?: string | null) => typeof value === 'string' && value.length <= 512 && !/[\r\n\x00-\x1f\x7f]/.test(value) ? value : null;
    const etag = bounded(options.etag), modified = bounded(options.lastModified);
    if (etag) headers['If-None-Match'] = etag;
    else if (modified && Number.isFinite(Date.parse(modified))) headers['If-Modified-Since'] = modified;
    return headers;
}
export function sourceRetryAfter(value: string | undefined, at = Date.now()) {
    if (!value) return undefined;
    const seconds = /^\d+$/.test(value) ? Number(value) : (Date.parse(value) - at) / 1000;
    return Number.isFinite(seconds) ? Math.max(30, Math.min(86400, Math.ceil(seconds))) : undefined;
}
export async function withinSourceDeadline<T>(operation: Promise<T>, deadline: number): Promise<T> {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
        return await Promise.race([operation, new Promise<never>((_resolve, reject) => {
            timeout = setTimeout(() => reject(new AppError(504, 'SOURCE_TIMEOUT', '来源读取超过总时限。')), Math.max(0, deadline - Date.now()));
        })]);
    } finally { if (timeout) clearTimeout(timeout); }
}
/** The 12 second absolute budget includes DNS, every redirect and the response body. */
export async function safeFetch(raw: string, hosts: string[], options: ConditionalSourceRequest = {}, redirects = 0, deadline = Date.now() + 12000): Promise<SourceFetchResponse> {
    assert(redirects <= 3, 422, 'TOO_MANY_REDIRECTS', '页面跳转次数超过限制。');
    const url = checkedUrl(raw, hosts);
    assert(Date.now() < deadline, 504, 'SOURCE_TIMEOUT', '来源读取超过总时限。');
    const addresses = await withinSourceDeadline(lookup(url.hostname, { all: true }), deadline);
    assert(addresses.length > 0 && addresses.every(a => publicAddress(a.address)), 403, 'PRIVATE_ADDRESS', '来源地址不可指向本地或内网。');
    assert(Date.now() < deadline, 504, 'SOURCE_TIMEOUT', '来源读取超过总时限。');
    const selected = addresses[0];
    return await new Promise((resolve, reject) => {
        const req = request(url, {
            method: 'GET', family: selected.family,
            headers: { 'User-Agent': 'AI-Raspberry-Research/1.0 (bounded public source verification)', 'Accept': 'text/html,application/json,application/rss+xml,text/plain', ...conditionalSourceHeaders(url.href, options) },
            lookup: (_host, _options, callback) => { callback(null, selected.address, selected.family); }, timeout: 8000,
        }, res => {
            const code = res.statusCode ?? 0;
            if ([301, 302, 303, 307, 308].includes(code) && res.headers.location) {
                res.resume();
                safeFetch(new URL(res.headers.location, url).href, hosts, options, redirects + 1, deadline).then(resolve, reject);
                return;
            }
            const metadata = { etag: typeof res.headers.etag === 'string' ? res.headers.etag.slice(0, 512) : null, lastModified: typeof res.headers['last-modified'] === 'string' ? res.headers['last-modified'].slice(0, 512) : null };
            if (code === 304) {
                res.resume();
                resolve({ url: url.href, text: '', contentType: '', status: 304, ...metadata });
                return;
            }
            if (code < 200 || code >= 300) {
                res.resume();
                reject(new AppError(code === 429 ? 429 : 502, 'SOURCE_UNAVAILABLE', `来源返回 HTTP ${code}，未发布新内容。`, { retryAfterSeconds: sourceRetryAfter(res.headers['retry-after']) }));
                return;
            }
            const type = String(res.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
            if (!/^(text\/|application\/(json|xml|rss\+xml|atom\+xml))/.test(type)) {
                res.resume(); reject(new AppError(422, 'SOURCE_TYPE_REJECTED', '来源不是可读取的文本格式。')); return;
            }
            const chunks: Buffer[] = []; let length = 0;
            res.on('data', (chunk: Buffer) => {
                length += chunk.length;
                if (length > 1000000) req.destroy(new AppError(413, 'SOURCE_TOO_LARGE', '来源超过 1 MB，已停止读取。'));
                else chunks.push(chunk);
            });
            res.on('end', () => resolve({ url: url.href, text: Buffer.concat(chunks).toString('utf8'), contentType: type, status: 200, ...metadata }));
            res.on('error', reject);
        });
        const absoluteTimeout = setTimeout(() => req.destroy(new AppError(504, 'SOURCE_TIMEOUT', '来源读取超过总时限。')), Math.max(1, deadline - Date.now()));
        req.on('close', () => clearTimeout(absoluteTimeout));
        req.on('timeout', () => req.destroy(new AppError(504, 'SOURCE_TIMEOUT', '来源读取超时。')));
        req.on('error', reject); req.end();
    });
}
export function readableText(raw: string) { return raw.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 12000); }
