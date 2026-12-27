import { FILES, fileOf, savedAs } from "@/lib/exports";

/** 打包时就生成好，访客点一下直接存。 */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => FILES.map(item => ({ file: item.name }));
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const file = fileOf((await params).file);
  if (!file) return new Response("没有这份数据", { status: 404 });
  return new Response(file.make(), { headers: { "content-type": file.name.endsWith(".json") ? "application/json; charset=utf-8" : "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${savedAs(file)}"` } });
}
