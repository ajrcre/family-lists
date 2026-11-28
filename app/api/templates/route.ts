import { apiRoute, json, readJson } from "@/lib/api";
import { createList, listTemplates } from "@/lib/repo";
import { parseListInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const GET = apiRoute(async () => {
  return json({ templates: await listTemplates() });
}, { sessionRead: true });

export const POST = apiRoute(async (req) => {
  const { name } = parseListInput(await readJson(req));
  return json(await createList(name, { template: true }), 201);
});
