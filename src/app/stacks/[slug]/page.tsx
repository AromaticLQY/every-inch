import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/content";
import { MethodDetail } from "@/components/method-detail";
import { live } from "@/lib/live";
export const generateStaticParams = async () => (await getCatalog()).methods.map(item => ({ slug: item.slug }));
export default async function StackPage({params}:{params:Promise<{slug:string}>}) {await live();const [{slug},catalog]=await Promise.all([params,getCatalog()]);const method=catalog.methods.find(m=>m.slug===slug||m.id===slug);if(!method)notFound();return <MethodDetail method={method} catalog={catalog}/>;}
