import test from "node:test";
import assert from "node:assert/strict";
import { isStaleRecord } from "../src/lib/presentation.ts";
test("an untested method never acquires a tested date from presentation",()=>{assert.equal(isStaleRecord("unverified",null,0),false);assert.equal(isStaleRecord("tested","invalid",0),false);});
test("maintenance badge preserves explicit stale and crosses the 90-day boundary",()=>{const checked="2026-01-01T00:00:00.000Z";const start=Date.parse(checked);assert.equal(isStaleRecord("tested",checked,start+90*86400000),false);assert.equal(isStaleRecord("tested",checked,start+90*86400000+1),true);assert.equal(isStaleRecord("stale",null,start),true);});
