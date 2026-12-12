import { CATALOG } from "../content/catalog.ts";
import { validateCatalog, catalogHash } from "../src/lib/catalog-validation.ts";

const valid = validateCatalog(CATALOG);
const invalid = structuredClone(valid);
invalid.methods[0].claims[0] = {text:"故意写入的无出处能力断言",sourceIds:[],verification:"vendor_claim"};
let rejected = false;
try { validateCatalog(invalid); } catch(error) { rejected = error instanceof Error && error.message.includes("bare claim"); }
if(!rejected) throw new Error("Bare-claim negative check did not reject an unsupported claim");
console.log(JSON.stringify({valid:true,counts:Object.fromEntries(Object.entries(valid).map(([key,values])=>[key,values.length])),sha256:catalogHash(valid),bareClaimNegativeCheck:"rejected as expected",liveProductResults:"not seeded; awaiting real authorized runs"},null,2));
