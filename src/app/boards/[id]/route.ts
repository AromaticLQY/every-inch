import { ALL_TESTS } from "@/lib/arena-tests";
import { boardFile } from "@/lib/all-boards";

/** 一个榜一份文件，打包时就生成好。页面上点到哪一项，浏览器才取哪一项。 */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => ALL_TESTS.map(test => ({ id: test.id }));
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const file = boardFile((await params).id);
  return file ? Response.json(file) : new Response("没有这个榜", { status: 404 });
}
