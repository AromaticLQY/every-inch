import { packed } from "@/lib/pack";
/** 只有静态版有这一份。 */
export const dynamic = "force-static";
export async function GET() { return Response.json(await packed()); }
