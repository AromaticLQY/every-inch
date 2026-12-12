import { randomUUID } from 'node:crypto';
export class AppError extends Error {
    status: number;
    code: string;
    details: unknown;
    constructor(status: number, code: string, message: string, details: unknown = null) { super(message); this.status = status; this.code = code; this.details = details; }
}
export function errorResponse(error: unknown) { const id = randomUUID();
    if(error instanceof Error && /UNIQUE constraint failed/.test(error.message)) return Response.json({error:{code:'VERSION_OR_UNIQUENESS_CONFLICT',message:'记录已存在或已被另一项操作更新，请刷新后重试。',request_id:id,details:null}},{status:409,headers:{'Cache-Control':'no-store'}}); if (error instanceof AppError)
    return Response.json({ error: { code: error.code, message: error.message, request_id: id, details: error.details } }, { status: error.status, headers: { 'Cache-Control': 'no-store' } }); console.error(JSON.stringify({ event: 'request_failed', request_id: id, type: error instanceof Error ? error.name : 'unknown' })); return Response.json({ error: { code: 'INTERNAL_ERROR', message: '这次操作没有完成，请稍后重试。', request_id: id, details: null } }, { status: 500 }); }
export function assert(condition: unknown, status: number, code: string, message: string): asserts condition { if (!condition)
    throw new AppError(status, code, message); }
