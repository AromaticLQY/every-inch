import test from 'node:test';
import assert from 'node:assert/strict';
import { revalidatePublicResponse } from '../src/server/public-response.ts';

const req = (path:string, etag?:string, method='GET') => new Request('http://localhost/api/'+path,{method,headers:etag?{'If-None-Match':etag}:{}});
const res = (data:unknown,status=200) => Response.json({data},{status,headers:{'Cache-Control':'no-store'}});
test('unchanged public representations revalidate with 304 and zero body bytes',async()=>{
 const first=await revalidatePublicResponse(req('methods'),res({title:'会议行动项'}));
 const etag=first.headers.get('etag')!;
 assert.equal(first.headers.get('cache-control'),'public, max-age=0, must-revalidate');
 const again=await revalidatePublicResponse(req('methods',`W/${etag}`),res({title:'会议行动项'}));
 assert.equal(again.status,304); assert.equal(await again.text(),'');
 const changed=await revalidatePublicResponse(req('methods',etag),res({title:'修订后行动项'}));
 assert.equal(changed.status,200); assert.notEqual(changed.headers.get('etag'),etag);
});
test('withdrawals, missing permissions, private data and writes never reuse public validators',async()=>{
 const first=await revalidatePublicResponse(req('evaluations/meeting-actions'),res({runs:['approved']}));
 const tag=first.headers.get('etag')!;
 const withdrawn=await revalidatePublicResponse(req('evaluations/meeting-actions',tag),res({runs:[]}));
 assert.equal(withdrawn.status,200);
 for(const path of ['auth/session','me/trials','admin/overview','evidence/private','health']) {
  const response=await revalidatePublicResponse(req(path,tag),res({private:true}));
  assert.equal(response.headers.get('etag'),null); assert.equal(response.headers.get('cache-control'),'no-store');
 }
 for(const response of [res(null,404),res(null,403),res(null,500)]) {
  assert.equal((await revalidatePublicResponse(req('methods',tag),response)).headers.get('etag'),null);
 }
 assert.equal((await revalidatePublicResponse(req('methods',tag,'POST'),res({}))).headers.get('etag'),null);
});
