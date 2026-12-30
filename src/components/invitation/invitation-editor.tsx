"use client";

import { ArrowDown, ArrowUp, Copy, Download, Eye, Plus, Save, Trash2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useActionState, useRef, useState } from "react";

import {
  publishStoryInvitation,
  revokeStoryInvitation,
  saveStoryDraft,
  type EditorActionState
} from "@/app/owner/invitation/actions";
import { InvitationExperience } from "@/components/invitation/invitation-experience";
import { JoinInvitationManager } from "@/components/invitation/join-invitation-manager";
import type { InvitationStory } from "@/lib/invitations/story";

const idleState: EditorActionState = { status: "idle", message: "" };

export function InvitationEditor({
  initialStory,
  invitationStatus,
  expiresAt,
  pinProtected,
  joinStatus,
  joinExpiresAt
}: {
  initialStory: InvitationStory;
  invitationStatus: "draft" | "published" | "revoked";
  expiresAt: string | null;
  pinProtected: boolean;
  joinStatus: "draft" | "published" | "revoked";
  joinExpiresAt: string | null;
}) {
  const [story, setStory] = useState(initialStory);
  const [previewMode, setPreviewMode] = useState(false);
  const [saveState, saveAction, isSaving] = useActionState(saveStoryDraft, idleState);
  const [publishState, publishAction, isPublishing] = useActionState(publishStoryInvitation, idleState);
  const [revokeState, revokeAction, isRevoking] = useActionState(revokeStoryInvitation, idleState);
  const [copied, setCopied] = useState(false);
  const qrContainer = useRef<HTMLDivElement>(null);

  function updateStory<K extends keyof InvitationStory>(key: K, value: InvitationStory[K]) {
    setStory((current) => ({ ...current, [key]: value }));
  }

  function updateChapter(index: number, patch: Partial<InvitationStory["chapters"][number]>) {
    setStory((current) => ({
      ...current,
      chapters: current.chapters.map((chapter, chapterIndex) => chapterIndex === index ? { ...chapter, ...patch } : chapter)
    }));
  }

  function moveChapter(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= story.chapters.length) return;
    const chapters = [...story.chapters];
    [chapters[index], chapters[target]] = [chapters[target], chapters[index]];
    updateStory("chapters", chapters);
  }

  function removeChapter(index: number) {
    updateStory("chapters", story.chapters.filter((_, chapterIndex) => chapterIndex !== index));
  }

  function addChapter() {
    if (story.chapters.length >= 12) return;
    updateStory("chapters", [...story.chapters, { title: "A new chapter", body: "", type: "story" }]);
  }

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

  function downloadQr() {
    const svg = qrContainer.current?.querySelector("svg");
    if (!svg) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = "our-little-corner-invitation-qr.svg";
    link.click();
    URL.revokeObjectURL(objectUrl);
  }

  if (previewMode) {
    return (
      <div>
        <div className="preview-callout" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: ".8rem", margin: "1rem auto", width: "min(100% - 2rem, 980px)" }}>
          <span>Owner preview · answers are not recorded or saved.</span>
          <button className="small-action" onClick={() => setPreviewMode(false)} type="button">Back to editor</button>
        </div>
        <InvitationExperience mode="preview" story={story} />
      </div>
    );
  }

  const publishedUrl = publishState.publishedUrl;

  return (
    <div className="dashboard-content">
      <section className="dashboard-greeting" aria-labelledby="editor-title">
        <div>
          <p className="eyebrow">A small story, made for one person</p>
          <h1 id="editor-title">The invitation.</h1>
          <p>Write it in your own words. Preview every path before you share it.</p>
        </div>
        <button className="button button-secondary" onClick={() => setPreviewMode(true)} type="button">
          <Eye aria-hidden="true" size={16} /> Preview
        </button>
      </section>

      <section className="owner-setup-card">
        <p className="eyebrow">Invitation status</p>
        <div className="chapter-editor-header" style={{ marginTop: ".65rem" }}>
          <span className={`status-chip${invitationStatus === "draft" ? " status-chip-draft" : invitationStatus === "revoked" ? " status-chip-revoked" : ""}`}>
            <span aria-hidden="true">●</span>{invitationStatus}
          </span>
          {expiresAt ? <span>Current link expires {new Date(expiresAt).toLocaleDateString()}</span> : null}
        </div>
        <p style={{ marginBottom: 0 }}>
          Your draft and published story are separate. Editing this form will not change a link already in someone’s hands.
        </p>
      </section>

      <section className="owner-setup-card" aria-label="Invitation story editor">
        <div className="preview-callout">
          Starter copy is marked in brackets. Replace or remove those parts before publishing. Nothing personal is prefilled.
        </div>

        <div className="owner-editor-form">
          <div className="editor-field">
            <label htmlFor="story-title">Welcome title</label>
            <input id="story-title" maxLength={100} onChange={(event) => updateStory("title", event.target.value)} value={story.title} />
          </div>
          <div className="editor-field">
            <label htmlFor="story-intro">Opening note</label>
            <textarea id="story-intro" maxLength={1500} onChange={(event) => updateStory("intro", event.target.value)} value={story.intro} />
          </div>

          <div>
            <div className="chapter-editor-header">
              <span>Story chapters ({story.chapters.length}/12)</span>
              <button className="small-action" disabled={story.chapters.length >= 12} onClick={addChapter} type="button">
                <Plus aria-hidden="true" size={14} /> Add chapter
              </button>
            </div>
            {story.chapters.length ? story.chapters.map((chapter, index) => (
              <section className="chapter-editor" key={index}>
                <div className="chapter-editor-header">
                  <span>Chapter {index + 1}</span>
                  <div style={{ display: "flex", gap: ".3rem" }}>
                    <button aria-label={`Move chapter ${index + 1} up`} className="small-action" disabled={index === 0} onClick={() => moveChapter(index, -1)} type="button">
                      <ArrowUp aria-hidden="true" size={14} />
                    </button>
                    <button aria-label={`Move chapter ${index + 1} down`} className="small-action" disabled={index === story.chapters.length - 1} onClick={() => moveChapter(index, 1)} type="button">
                      <ArrowDown aria-hidden="true" size={14} />
                    </button>
                    <button aria-label={`Remove chapter ${index + 1}`} className="small-action" onClick={() => removeChapter(index)} type="button">
                      <Trash2 aria-hidden="true" size={14} />
                    </button>
                  </div>
                </div>
                <div className="editor-field">
                  <label htmlFor={`chapter-title-${index}`}>Chapter title</label>
                  <input id={`chapter-title-${index}`} maxLength={100} onChange={(event) => updateChapter(index, { title: event.target.value })} value={chapter.title} />
                </div>
                <div className="editor-field" style={{ marginTop: ".7rem" }}>
                  <label htmlFor={`chapter-body-${index}`}>Story text</label>
                  <textarea id={`chapter-body-${index}`} maxLength={4000} onChange={(event) => updateChapter(index, { body: event.target.value })} value={chapter.body} />
                </div>
                <div className="editor-field" style={{ marginTop: ".7rem" }}>
                  <label htmlFor={`chapter-note-${index}`}>Optional caption or note</label>
                  <input id={`chapter-note-${index}`} maxLength={300} onChange={(event) => updateChapter(index, { note: event.target.value })} value={chapter.note || ""} />
                </div>
                <div className="editor-field" style={{ marginTop: ".7rem" }}>
                  <label htmlFor={`chapter-type-${index}`}>Chapter type</label>
                  <select id={`chapter-type-${index}`} onChange={(event) => updateChapter(index, { type: event.target.value as "story" | "memory" | "reveal" })} value={chapter.type}>
                    <option value="story">Story</option>
                    <option value="memory">Memory note</option>
                    <option value="reveal">Reveal</option>
                  </select>
                </div>
              </section>
            )) : <p className="form-help">No chapters yet. Add one if you want to tell a little more.</p>}
          </div>

          <hr className="section-rule" />
          <div className="editor-field">
            <label htmlFor="final-question">Final question</label>
            <input id="final-question" maxLength={200} onChange={(event) => updateStory("finalQuestion", event.target.value)} value={story.finalQuestion} />
          </div>
          <div className="editor-field">
            <label htmlFor="yes-message">After “Yes”</label>
            <textarea id="yes-message" maxLength={800} onChange={(event) => updateStory("yesMessage", event.target.value)} value={story.yesMessage} />
          </div>
          <div className="editor-field">
            <label htmlFor="talk-message">After “Let’s talk first”</label>
            <textarea id="talk-message" maxLength={800} onChange={(event) => updateStory("talkMessage", event.target.value)} value={story.talkMessage} />
          </div>
          <div className="editor-field">
            <label htmlFor="not-now-message">After “Not right now”</label>
            <textarea id="not-now-message" maxLength={800} onChange={(event) => updateStory("notNowMessage", event.target.value)} value={story.notNowMessage} />
          </div>
        </div>

        <div className="chapter-editor-actions">
          <form action={saveAction}>
            <input name="story" type="hidden" value={JSON.stringify(story)} />
            <button className="button button-secondary" disabled={isSaving} type="submit">
              <Save aria-hidden="true" size={15} /> {isSaving ? "Saving…" : "Save draft"}
            </button>
          </form>
          <button className="button button-quiet" onClick={() => setPreviewMode(true)} type="button">
            <Eye aria-hidden="true" size={15} /> Preview this version
          </button>
        </div>
        {saveState.message ? <p aria-live="polite" className={`form-message${saveState.status === "error" ? " form-message-error" : ""}`}>{saveState.message}</p> : null}

        <hr className="section-rule" />
        <h2 className="serif" style={{ margin: 0, fontSize: "1.7rem" }}>Publish a private link</h2>
        <p className="form-help">Publishing creates a fresh random link and closes any older one. The raw link is shown once here, so copy it somewhere private.</p>
        <form action={publishAction} className="owner-editor-form">
          <input name="story" type="hidden" value={JSON.stringify(story)} />
          <div className="editor-field">
            <label htmlFor="expires-days">Link expiration</label>
            <select defaultValue="30" id="expires-days" name="expiresDays">
              <option value="1">1 day</option>
              <option value="3">3 days</option>
              <option value="7">7 days</option>
              <option value="14">14 days</option>
              <option value="30">30 days</option>
              <option value="60">60 days</option>
              <option value="90">90 days</option>
            </select>
          </div>
          <div className="editor-field">
            <label htmlFor="story-pin">Optional separate PIN</label>
            <input autoComplete="new-password" id="story-pin" maxLength={32} minLength={4} name="pin" placeholder="Leave blank to skip" type="password" />
            <small>Share the PIN separately from the link. It is checked on the server and never placed in the URL.</small>
          </div>
          <div>
            <button className="button button-primary" disabled={isPublishing} type="submit">
              {isPublishing ? "Publishing…" : "Publish invitation"}
            </button>
          </div>
        </form>
        {publishState.message ? <p aria-live="polite" className={`form-message${publishState.status === "error" ? " form-message-error" : ""}`}>{publishState.message}</p> : null}
        {publishedUrl ? (
          <div className="publish-box">
            <h3>Your private invitation link</h3>
            <p className="form-help">Anyone with this link can open the invitation until it expires or you revoke it. Keep it private.</p>
            <div className="publish-link-row">
              <input aria-label="Published invitation link" readOnly value={publishedUrl} />
              <button className="button button-secondary" onClick={copyLink} type="button">
                <Copy aria-hidden="true" size={15} /> {copied ? "Copied" : "Copy link"}
              </button>
            </div>
            <div className="publish-qr" ref={qrContainer}>
              <QRCodeSVG bgColor="#fffdf9" fgColor="#242622" level="M" marginSize={3} size={188} value={publishedUrl} />
            </div>
            <div>
              <button className="small-action" onClick={downloadQr} style={{ marginTop: ".6rem" }} type="button">
                <Download aria-hidden="true" size={14} /> Download QR as SVG
              </button>
            </div>
          </div>
        ) : null}

        {invitationStatus === "published" ? (
          <form action={revokeAction} style={{ marginTop: "1.1rem" }}>
            <button className="button button-quiet" disabled={isRevoking} type="submit">
              {isRevoking ? "Closing…" : "Revoke current link"}
            </button>
          </form>
        ) : null}
        {revokeState.message ? <p aria-live="polite" className={`form-message${revokeState.status === "error" ? " form-message-error" : ""}`}>{revokeState.message}</p> : null}
        {pinProtected ? <p className="form-help">The current invitation has PIN protection.</p> : null}
      </section>
      <JoinInvitationManager expiresAt={joinExpiresAt} status={joinStatus} />
    </div>
  );
}
