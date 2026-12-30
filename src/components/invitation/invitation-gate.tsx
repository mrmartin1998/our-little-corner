"use client";

import { ArrowRight, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function InvitationGate({ token, pinRequired }: { token: string; pinRequired: boolean }) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function continueToStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/invitation/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ token, pin: pinRequired ? pin : undefined })
      });
      const result = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !result.ok) {
        setError(result.message || "This invitation could not be opened. Please check the link and try again.");
        return;
      }

      router.replace("/invite/story");
    } catch {
      setError("The invitation could not be opened just now. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="gate-wrap">
      <form className="gate-card" onSubmit={continueToStory}>
        <div aria-hidden="true" className="gate-icon">
          <LockKeyhole size={19} strokeWidth={1.7} />
        </div>
        <p className="eyebrow" style={{ marginTop: "1rem" }}>A private invitation</p>
        <h1>There’s a little note for you.</h1>
        <p>
          {pinRequired
            ? "Enter the separate PIN to open it."
            : "When you’re ready, take a look. You can leave at any point."}
        </p>
        {pinRequired ? (
          <div>
            <label className="field-label" htmlFor="invitation-pin">Invitation PIN</label>
            <input
              autoComplete="one-time-code"
              className="text-input"
              id="invitation-pin"
              inputMode="numeric"
              maxLength={32}
              onChange={(event) => setPin(event.target.value)}
              required
              type="password"
              value={pin}
            />
          </div>
        ) : null}
        <button className="button button-primary" disabled={busy || (pinRequired && !pin)} type="submit">
          {busy ? "Opening…" : "Open the note"} <ArrowRight aria-hidden="true" size={16} />
        </button>
        {error ? <p aria-live="polite" className="gate-error">{error}</p> : null}
        <p className="form-help">Your answer, if you choose one, stays on this page and is not recorded.</p>
      </form>
    </div>
  );
}
