"use client";

import { useId, useLayoutEffect, useRef, type FormEventHandler, type ReactNode } from "react";
import { Actions } from "./fields";

export type EditorOptions = {
  busy: boolean;
  error: string;
  close: () => void;
  editGuard: (dirty: boolean) => void;
};

export function EditorForm({
  title, children, busy, error, close, editGuard, onSubmit, saveLabel, actions, onChange, dirty,
}: EditorOptions & {
  title: string;
  children: ReactNode;
  dirty?: boolean;
  onChange?: () => void;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  saveLabel?: string;
  actions?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const changed = useRef(false);
  const headingId = useId();

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    heading.current?.focus({ preventScroll: true });
    return () => element?.close();
  }, []);

  function cancel() {
    if (!busy && (!(changed.current || dirty) || window.confirm("Discard unsaved changes?"))) close();
  }

  return <dialog className="odd-editor-dialog" ref={dialog} aria-labelledby={headingId} onCancel={(event) => {
    event.preventDefault();
    cancel();
  }}>
    <form className="odd-modal-form" onSubmit={(event) => {
      event.preventDefault();
      if (!busy) onSubmit?.(event);
    }} onChange={() => { changed.current = true; editGuard(true); onChange?.(); }}
    onKeyDown={(event) => {
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && saveLabel && !busy) {
        event.preventDefault();
        event.currentTarget.requestSubmit();
      }
    }}>
      <header className="odd-editor-header">
        <h2 id={headingId} ref={heading} tabIndex={-1}>{title}</h2>
      </header>
      <fieldset className="odd-editor-body" disabled={busy}>
        {children}
      </fieldset>
      <footer className="odd-editor-footer">
        {error && <p role="alert">{error}</p>}
        <Actions>
          {actions}
          {saveLabel && <button type="submit" className="odd-primary" disabled={busy}>{busy ? "Saving…" : saveLabel}</button>}
          <button type="button" disabled={busy} onClick={cancel}>{saveLabel || actions ? "Cancel" : "Close"}</button>
        </Actions>
      </footer>
    </form>
  </dialog>;
}
