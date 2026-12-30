"use client";

import { ArrowRight, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";

export function JoinForm({ token }: { token: string }) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function sendLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setIsError(false);

    try {
      const response = await fetch("/api/join/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ token, email })
      });
      const result = (await response.json()) as { ok?: boolean; message?: string };
      if (!response.ok || !result.ok) {
        setIsError(true);
        setMessage(result.message || "The sign-in link could not be sent right now.");
      } else {
        setMessage(result.message || "If this address is eligible, a sign-in link is on its way.");
      }
    } catch {
      setIsError(true);
      setMessage("The sign-in link could not be sent right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={sendLink}>
      <label className="field-label" htmlFor="join-email">Email for your account</label>
      <input
        autoComplete="email"
        className="text-input"
        id="join-email"
        maxLength={254}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@example.com"
        required
        type="email"
        value={email}
      />
      <button className="button button-primary auth-submit" disabled={pending} type="submit">
        {pending ? "Sending…" : "Continue with email"}
        {pending ? <Mail aria-hidden="true" size={16} /> : <ArrowRight aria-hidden="true" size={16} />}
      </button>
      <p className="form-help">The account is created only through this invitation flow. Your email is checked again when you join.</p>
      {message ? <p aria-live="polite" className={`form-message${isError ? " form-message-error" : ""}`}>{message}</p> : null}
    </form>
  );
}
