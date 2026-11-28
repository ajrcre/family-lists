import { apiRoute, json, notFound, readJson } from "@/lib/api";
import { copyTemplate, getListEntry } from "@/lib/repo";
import { parseListName, requireObject } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Loads a copy of a saved list as a new regular list. `name` defaults to the saved list's name. */
export const POST = apiRoute(async (req, ctx: RouteContext<"/api/templates/[templateId]/copy">) => {
  const { templateId } = await ctx.params;
  const body = requireObject(await readJson(req, { allowEmpty: true }));
  const entry = await getListEntry(templateId);
  if (!entry?.isTemplate) return notFound();
  const name = body.name === undefined ? entry.list.name : parseListName(body.name);
  const list = await copyTemplate(templateId, name);
  return list ? json(list, 201) : notFound();
});
