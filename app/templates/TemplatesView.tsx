"use client";
import { useState } from "react";
import Link from "next/link";
import type { TemplateSummary } from "@/lib/repo";
import { LIMITS } from "@/lib/validation";
import { addExampleTemplatesAction, createTemplateAction } from "@/app/actions";
import { useAction } from "@/app/lists/[listId]/useAction";
import { CopyTemplateForm } from "./CopyTemplateForm";

export function TemplatesView({ templates }: { templates: TemplateSummary[] }) {
  const [copying, setCopying] = useState<string | null>(null);
  const create = useAction();
  const examples = useAction();

  return (
    <>
      <header className="topbar">
        <div className="topbar-row">
          <Link href="/" className="btn icon" aria-label="חזרה לרשימות" title="חזרה לרשימות">
            →
          </Link>
          <div className="topbar-title">
            <h1>רשימות שמורות</h1>
          </div>
        </div>
      </header>

      <main className="page">
        <p className="muted intro">
          רשימות קבועות, כמו ציוד לים או לטיול. בכל פעם טוענים מהן עותק חדש ועורכים אותו, והרשימה השמורה נשארת כמו
          שהיא.
        </p>

        {templates.length === 0 ? (
          <div className="panel empty-templates">
            <p>אין עדיין רשימות שמורות.</p>
            <button
              className="btn primary"
              disabled={examples.pending}
              onClick={() => examples.run(() => addExampleTemplatesAction())}
            >
              הוספת רשימות לדוגמה
            </button>
            <p className="muted small-text">ציוד לים, טיול בארץ וטיול לחו״ל. אפשר לערוך אותן אחר כך.</p>
            {examples.error && <p className="error">{examples.error}</p>}
          </div>
        ) : (
          <ul className="templates">
            {templates.map((t) => (
              <li key={t.id} className="template">
                <div className="template-head">
                  <Link href={`/lists/${t.id}`} className="template-name" aria-label={`עריכת הרשימה השמורה "${t.name}"`}>
                    <span>{t.name}</span>
                    <span className="muted small-text">
                      {t.item_count === 1 ? "פריט אחד" : `${t.item_count} פריטים`}
                    </span>
                  </Link>
                  {copying !== t.id && (
                    <button
                      className="btn primary small"
                      aria-label={`טעינת עותק של "${t.name}"`}
                      onClick={() => setCopying(t.id)}
                    >
                      טעינת עותק
                    </button>
                  )}
                </div>
                {copying === t.id && (
                  <CopyTemplateForm templateId={t.id} templateName={t.name} onCancel={() => setCopying(null)} />
                )}
              </li>
            ))}
          </ul>
        )}

        <section className="new-template">
          <h2 className="group-title">רשימה שמורה חדשה</h2>
          <form className="inline-form" action={(form) => create.run(() => createTemplateAction(form))}>
            <input
              name="name"
              placeholder="למשל: ציוד לסקי"
              aria-label="שם הרשימה השמורה החדשה"
              maxLength={LIMITS.listName}
              required
            />
            <button className="btn primary" disabled={create.pending}>
              יצירה
            </button>
            {create.error && <p className="error">{create.error}</p>}
          </form>
          <p className="muted small-text">
            אפשר גם לשמור רשימה קיימת: בתפריט ⋯ של הרשימה, &quot;שמירה כרשימה שמורה&quot;.
          </p>
        </section>
      </main>
    </>
  );
}
