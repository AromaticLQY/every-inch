import type { ReactNode } from "react";
import { CircleDashed } from "lucide-react";

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="empty-state"><CircleDashed size={28} aria-hidden="true" /><h2>{title}</h2>{description && <p>{description}</p>}{action}</div>;
}
