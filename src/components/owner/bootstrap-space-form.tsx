"use client";

import { ArrowRight } from "lucide-react";
import { useActionState } from "react";

import { bootstrapOwnerSpace, type EditorActionState } from "@/app/owner/invitation/actions";

const initialState: EditorActionState = { status: "idle", message: "" };

export function BootstrapSpaceForm() {
  const [state, action, pending] = useActionState(bootstrapOwnerSpace, initialState);

  return (
    <form action={action} className="owner-setup-form">
      <div className="form-field editor-field">
        <label htmlFor="space-name">Name for your shared space</label>
        <input autoComplete="off" defaultValue="Our Little Corner" id="space-name" maxLength={80} name="name" required />
      </div>
      <button className="button button-primary" disabled={pending} type="submit">
        {pending ? "Setting up…" : "Create private space"} <ArrowRight aria-hidden="true" size={15} />
      </button>
      {state.message ? <p aria-live="polite" className={`form-message${state.status === "error" ? " form-message-error" : ""}`}>{state.message}</p> : null}
    </form>
  );
}
