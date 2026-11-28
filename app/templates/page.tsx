import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/web";
import { listTemplates } from "@/lib/repo";
import { TemplatesView } from "./TemplatesView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "רשימות שמורות" };

export default async function TemplatesPage() {
  await requireSession();
  return <TemplatesView templates={await listTemplates()} />;
}
