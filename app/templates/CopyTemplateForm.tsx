"use client";
import { copyTemplateAction } from "@/app/actions";
import { LIMITS } from "@/lib/validation";
import { useAction } from "@/app/lists/[listId]/useAction";

/**
 * Loads a copy of a saved list as a new list (then opens it). The name starts as the
 * saved list's name and can be changed, e.g. "ציוד לים – אוגוסט".
 */
export function CopyTemplateForm({
  templateId,
  templateName,
  onCancel,
}: {
  templateId: string;
  templateName: string;
  onCancel?: () => void;
}) {
  const action = useAction();
  return (
    <form className="inline-form" action={(form) => action.run(() => copyTemplateAction(templateId, form))}>
      <input
        name="name"
        defaultValue={templateName}
        aria-label="שם הרשימה החדשה שתיטען"
        maxLength={LIMITS.listName}
        required
        autoFocus
      />
      <button className="btn primary" disabled={action.pending}>
        טעינה
      </button>
      {onCancel && (
        <button type="button" className="btn" onClick={onCancel}>
          ביטול
        </button>
      )}
      {action.error && <p className="error">{action.error}</p>}
    </form>
  );
}
