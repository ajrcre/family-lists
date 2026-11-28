import { describe, expect, it } from "vitest";
import * as repo from "@/lib/repo";
import { parseItemInput } from "@/lib/validation";

describe("renameCategory", () => {
  it("renames a category for every item (open and bought) in one list only", async () => {
    const a = await repo.createList("א");
    const b = await repo.createList("ב");
    const open = (await repo.createItem(a.id, parseItemInput({ name: "חלב", category: "חלבי" })))!;
    const bought = (await repo.createItem(a.id, parseItemInput({ name: "גבינה", category: "חלבי" })))!;
    await repo.updateItem(bought.id, { status: "bought" });
    const other = (await repo.createItem(b.id, parseItemInput({ name: "יוגורט", category: "חלבי" })))!;

    expect(await repo.renameCategory(a.id, "חלבי", "מוצרי חלב")).toBe(2);
    expect((await repo.getItem(open.id))!.category).toBe("מוצרי חלב");
    expect((await repo.getItem(bought.id))!.category).toBe("מוצרי חלב");
    expect((await repo.getItem(other.id))!.category).toBe("חלבי");
    expect(await repo.listCategories(a.id)).toEqual(["מוצרי חלב"]);
  });
});

describe("saved lists (templates)", () => {
  const add = (listId: string, name: string, category = "כללי", extra: Record<string, unknown> = {}) =>
    repo.createItem(listId, parseItemInput({ name, category, ...extra }, "web")).then((i) => i!);

  it("are kept apart from regular lists", async () => {
    const t = await repo.createList("ציוד לים (בדיקה)", { template: true });
    const l = await repo.createList("רגילה (בדיקה)");
    expect((await repo.listLists()).map((x) => x.id)).toContain(l.id);
    expect((await repo.listLists()).map((x) => x.id)).not.toContain(t.id);
    const templates = await repo.listTemplates();
    expect(templates.find((x) => x.id === t.id)).toMatchObject({ name: "ציוד לים (בדיקה)", item_count: 0 });
    expect(templates.map((x) => x.id)).not.toContain(l.id);
    expect(await repo.getListEntry(t.id)).toMatchObject({ isTemplate: true });
    expect(await repo.getListEntry(l.id)).toMatchObject({ isTemplate: false });
  });

  it("loading a copy creates a new regular list with new, open items and leaves the saved list unchanged", async () => {
    const t = await repo.createList("ים", { template: true });
    const towel = await add(t.id, "מגבת", "בגדים", { quantity: "לכל אחד", notes: "גדולות" });
    await add(t.id, "קרם הגנה");

    const copy = (await repo.copyTemplate(t.id, "ים – אוגוסט"))!;
    expect(copy.name).toBe("ים – אוגוסט");
    expect(copy.id).not.toBe(t.id);
    expect((await repo.getListEntry(copy.id))!.isTemplate).toBe(false);
    expect((await repo.listLists()).map((x) => x.id)).toContain(copy.id);

    const items = await repo.listOpenItems(copy.id);
    expect(items.map((i) => i.name)).toEqual(["מגבת", "קרם הגנה"]);
    expect(items[0]).toMatchObject({ quantity: "לכל אחד", category: "בגדים", notes: "גדולות", list_id: copy.id });
    expect(items[0].id).not.toBe(towel.id);

    // Editing the copy does not touch the saved list.
    await repo.updateItem(items[0].id, { status: "bought" });
    await repo.deleteItem(items[1].id);
    expect((await repo.listOpenItems(t.id)).map((i) => i.name)).toEqual(["מגבת", "קרם הגנה"]);
    expect((await repo.listTemplates()).find((x) => x.id === t.id)!.item_count).toBe(2);

    // Deleting the saved list does not delete copies.
    await repo.deleteList(t.id);
    expect(await repo.getListEntry(copy.id)).not.toBeNull();
  });

  it("copyTemplate only copies saved lists", async () => {
    const l = await repo.createList("רגילה");
    expect(await repo.copyTemplate(l.id, "x")).toBeNull();
    expect(await repo.copyTemplate("00000000-0000-4000-8000-000000000000", "x")).toBeNull();
    expect(await repo.copyTemplate("nope", "x")).toBeNull();
  });

  it("saves a list as a saved list, including recently bought items, all open", async () => {
    const l = await repo.createList("טיול");
    await add(l.id, "אוהל");
    const bought = await add(l.id, "פנס");
    await repo.updateItem(bought.id, { status: "bought" });

    const t = (await repo.saveListAsTemplate(l.id, "טיול (שמורה)"))!;
    expect((await repo.getListEntry(t.id))!.isTemplate).toBe(true);
    expect((await repo.listOpenItems(t.id)).map((i) => i.name)).toEqual(["אוהל", "פנס"]);
    // A saved list cannot itself be "saved as a saved list".
    expect(await repo.saveListAsTemplate(t.id, "x")).toBeNull();
  });

  it("seeds a saved list with items once per name", async () => {
    const items = [
      { name: "דרכונים", quantity: "לכל אחד", category: "מסמכים" },
      { name: "מטען", quantity: "1", category: "אלקטרוניקה" },
    ];
    const t = (await repo.createTemplateWithItems("חו״ל (בדיקה)", items, "web"))!;
    expect(await repo.createTemplateWithItems("חו״ל (בדיקה)", items, "web")).toBeNull();
    const seeded = await repo.listOpenItems(t.id);
    expect(seeded.map((i) => [i.category, i.name, i.quantity])).toEqual([
      ["אלקטרוניקה", "מטען", "1"],
      ["מסמכים", "דרכונים", "לכל אחד"],
    ]);
    expect(seeded[0]).toMatchObject({ added_by: "web", status: "open", notes: null });
  });
});
