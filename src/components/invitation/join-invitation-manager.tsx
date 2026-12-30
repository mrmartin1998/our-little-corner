"use client";

import { Copy, Link2, RotateCw, ShieldCheck } from "lucide-react";
import { useActionState, useState } from "react";

import {
  publishJoinInvitation,
  revokeJoinInvitation,
  type EditorActionState
} from "@/app/owner/invitation/actions";

const idleState: EditorActionState = { status: "idle", message: "" };

export function JoinInvitationManager({
  status,
  expiresAt
}: {
  status: "draft" | "published" | "revoked";
  expiresAt: string | null;
}) {
  const [publishState, publishAction, isPublishing] = useActionState(publishJoinInvitation, idleState);
  const [revokeState, revokeAction, isRevoking] = useActionState(revokeJoinInvitation, idleState);
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    if (!publishState.publishedUrl) return;
    try {
      await navigator.clipboard.writeText(publishState.publishedUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="owner-setup-card" aria-labelledby="join-invite-title">
      <p className="eyebrow">A separate, optional step</p>
      <h2 id="join-invite-title">Invite someone into the app.</h2>
      <p>
        This link only grants membership after email verification. It is separate from the story invitation and does not depend on an answer.
      </p>
      <div className="chapter-editor-header" style={{ marginTop: ".8rem" }}>
        <span className={`status-chip${status === "draft" ? " status-chip-draft" : status === "revoked" ? " status-chip-revoked" : ""}`}>
          <span aria-hidden="true">●</span>{status}
        </span>
        {expiresAt ? <span>Expires {new Date(expiresAt).toLocaleDateString()}</span> : null}
      </div>

      <form action={publishAction} className="owner-editor-form">
        <div className="editor-field">
          <label htmlFor="join-email">Intended email (optional)</label>
          <input autoComplete="off" id="join-email" maxLength={254} name="intendedEmail" placeholder="Leave blank to use the private link" type="email" />
          <small>If added, the verified account email must match. Only a one-way hash is stored for this check.</small>
        </div>
        <div className="editor-field">
          <label htmlFor="join-expires-days">Join link expiration</label>
          <select defaultValue="30" id="join-expires-days" name="expiresDays">
            <option value="1">1 day</option>
            <option value="7">7 days</option>
            <option value="14">14 days</option>
            <option value="30">30 days</option>
            <option value="60">60 days</option>
            <option value="90">90 days</option>
          </select>
        </div>
        <div>
          <button className="button button-primary" disabled={isPublishing} type="submit">
            <Link2 aria-hidden="true" size={15} /> {isPublishing ? "Creating…" : status === "published" ? "Replace join link" : "Create join link"}
          </button>
        </div>
      </form>
      {publishState.message ? <p aria-live="polite" className={`form-message${publishState.status === "error" ? " form-message-error" : ""}`}>{publishState.message}</p> : null}
      {publishState.publishedUrl ? (
        <div className="publish-box">
          <h3>One-time display</h3>
          <p className="form-help">The raw link is not stored for display later. Copy it now and share it with the intended person.</p>
          <div className="publish-link-row">
            <input aria-label="Published join link" readOnly value={publishState.publishedUrl} />
            <button className="button button-secondary" onClick={copyLink} type="button">
              <Copy aria-hidden="true" size={15} /> {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        </div>
      ) : null}
      {status === "published" ? (
        <form action={revokeAction} style={{ marginTop: ".8rem" }}>
          <button className="button button-quiet" disabled={isRevoking} type="submit">
            <RotateCw aria-hidden="true" size={14} /> {isRevoking ? "Closing…" : "Revoke join link"}
          </button>
        </form>
      ) : null}
      {revokeState.message ? <p aria-live="polite" className={`form-message${revokeState.status === "error" ? " form-message-error" : ""}`}>{revokeState.message}</p> : null}
      <p className="form-help"><ShieldCheck aria-hidden="true" size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: ".3rem" }} />A third account cannot join this space.</p>
    </section>
  );
}
