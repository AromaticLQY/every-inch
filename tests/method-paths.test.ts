import test from "node:test";
import assert from "node:assert/strict";
import {legacyMethodRedirect,methodDetailPath,methodsPath,normalizeMethodQuery,safeMethodReturn} from "../src/lib/method-paths.ts";
test("method return paths retain canonical task conditions without redirect payloads",()=>{
 const path=methodsPath({task:"meeting-actions",language:"zh-CN",maxMinutes:"30",q:"行动项",from:"https://evil.invalid",ignored:"anything"});
 assert.equal(safeMethodReturn(path),path);
 const detail=new URL(methodDetailPath("meeting-actions",path),"https://every-inch.invalid");
 assert.equal(detail.pathname,"/methods/meeting-actions");assert.equal(detail.searchParams.get("from"),path);
});
test("external, protocol-relative and unexpected internal return targets are rejected",()=>{
 for(const path of ["https://evil.invalid","//evil.invalid","/\\evil.invalid","/admin","/methods/other","javascript:alert(1)","/methods%2F..%2Fadmin"])assert.equal(safeMethodReturn(path),"/methods");
 assert.equal(safeMethodReturn("/methods?task=meeting-actions&redirect=https://evil.invalid#fragment"),"/methods?task=meeting-actions");
 assert.equal(safeMethodReturn(["/methods","/admin"]),"/methods");
});
test("invalid controlled values cannot acquire meaning during return normalization",()=>{
 assert.deepEqual(normalizeMethodQuery({difficulty:"hacked",maxMinutes:"NaN",language:"javascript:x",task:"a/b",q:"  会议  "}),{q:"会议"});
});
test("legacy saved method links retain the selected version and safe filter context",()=>{
 const path=legacyMethodRedirect("method-meeting-handoff",{version:"2",from:"/methods?task=meeting-actions&budget=free"});
 assert.ok(path);
 const redirect=new URL(path,"https://every-inch.invalid");
 assert.equal(redirect.pathname,"/methods/meeting-actions");
 assert.equal(redirect.searchParams.get("version"),"2");
 assert.equal(redirect.searchParams.get("from"),"/methods?task=meeting-actions&budget=free");
 assert.equal(legacyMethodRedirect("meeting-actions",{}),null);
});
test("legacy invalid versions remain invalid and external return targets are removed",()=>{
 const path=legacyMethodRedirect("method-material-inbox",{version:"not-a-version",from:"//evil.invalid"});
 assert.equal(path,"/methods/bookmark-kit?version=not-a-version");
});
