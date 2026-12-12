import { getCatalog } from "@/lib/content";
import { PersonalArea } from "@/components/personal-area";
export default async function SavedPage() { const catalog = await getCatalog(); return <PersonalArea methods={catalog.methods} tab="saved" />; }
