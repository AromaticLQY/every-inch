import { connection } from "next/server";
import { STATIC } from "./mode";
/** 内容会在后台改，带服务器时每次打开都现拼。静态版没有后台，打包时拼一次就够。 */
export const live = async () => { if (!STATIC) await connection(); };
