"use client";

import { ArrowRight, Mail } from "lucide-react";
import { useActionState } from "react";

import { requestMagicLink, type LoginActionState } from "@/app/login/actions";

const initialState: LoginActionState = { status: "idle", message: "" };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(requestMagicLink, initialState);

  return (
    <form action={formAction}>
      <label className="field-label" htmlFor="email">Your email</label>
      <input
        autoComplete="email"
        className="text-input"
        id="email"
        maxLength={254}
        name="email"
        placeholder="you@example.com"
        required
        type="email"
      />
      <button className="button button-primary auth-submit" disabled={pending} type="submit">
        {pending ? "Sending…" : "Email me a sign-in link"}
        {pending ? <Mail aria-hidden="true" size={16} /> : <ArrowRight aria-hidden="true" size={16} />}
      </button>
      <p className="form-help">No password to remember. Only existing invited accounts can sign in here.</p>
      {state.message ? (
        <p aria-live="polite" className={`form-message${state.status === "error" ? " form-message-error" : ""}`}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
