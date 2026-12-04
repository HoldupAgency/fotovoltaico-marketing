"use client";

import { type RefObject, useEffect, useRef, useState } from "react";

const MESSAGE = "Hai modifiche non salvate. Vuoi uscire senza salvare?";

// Every text value of the form, in order. File inputs are skipped: photos travel as hidden path inputs.
function snapshot(form: HTMLFormElement): string {
  return JSON.stringify([...new FormData(form)].filter(([, value]) => typeof value === "string"));
}

function isLeavingLink(event: MouseEvent): HTMLAnchorElement | null {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!link || link.target === "_blank" || link.hasAttribute("download")) return null;
  const url = new URL(link.href, window.location.href);
  // Only links that replace this page: other sites open in new tabs, and #anchors stay here.
  if (url.origin !== window.location.origin) return null;
  if (url.pathname === window.location.pathname && url.search === window.location.search) return null;
  return link;
}

// Warns before the admin leaves a form with unsaved edits: in-app links, other forms that navigate
// (e.g. "+ Nuovo store"), and closing or reloading the tab. Returns whether the form differs from how it opened.
export function useUnsavedChanges(formRef: RefObject<HTMLFormElement | null>): boolean {
  const initial = useRef<string | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    initial.current = snapshot(form);
    const isDirty = () => initial.current !== null && snapshot(form) !== initial.current;

    const onEdit = () => setDirty(isDirty());
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isDirty()) return;
      event.preventDefault();
      // Older Safari and Chrome only show the "leave site?" dialog when returnValue is set.
      event.returnValue = "";
    };
    // Capture phase on document: runs before Next.js handles the click, so a "stay" really stays.
    const onClick = (event: MouseEvent) => {
      if (isLeavingLink(event) && isDirty() && !window.confirm(MESSAGE)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    const onSubmit = (event: SubmitEvent) => {
      if (event.target === form || event.defaultPrevented) return;
      if (isDirty() && !window.confirm(MESSAGE)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    form.addEventListener("input", onEdit);
    form.addEventListener("change", onEdit);
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      form.removeEventListener("input", onEdit);
      form.removeEventListener("change", onEdit);
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, [formRef]);

  return dirty;
}

export function UnsavedBadge({ dirty }: { dirty: boolean }) {
  if (!dirty) return null;
  return <span className="font-s-mono text-accent pr-3 text-[11px] tracking-[0.14em] uppercase">Modifiche non salvate</span>;
}
