import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/content";
import { MethodDetail } from "@/components/method-detail";
export const dynamic="force-dynamic";
export default async function StackPage({params}:{params:Promise<{slug:string}>}) {const [{slug},catalog]=await Promise.all([params,getCatalog()]);const method=catalog.methods.find(m=>m.slug===slug||m.id===slug);if(!method)notFound();return <MethodDetail method={method} catalog={catalog}/>;}
