"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, LockKeyhole, Sparkles } from "lucide-react";
import { useState, type CSSProperties } from "react";

import { Brand } from "@/components/brand";
import type { InvitationStory } from "@/lib/invitations/story";

type Answer = "yes" | "talk" | "not-now";

const confettiColors = ["#c08178", "#788875", "#d2ad75", "#9b795e", "#a5ad92"];

export function InvitationExperience({
  story,
  mode
}: {
  story: InvitationStory;
  mode: "preview" | "live";
}) {
  const [chapterIndex, setChapterIndex] = useState(-1);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const isQuestion = chapterIndex >= story.chapters.length;
  const chapter = chapterIndex >= 0 && !isQuestion ? story.chapters[chapterIndex] : null;
  const progress = chapterIndex < 0 ? 0 : Math.min(100, ((chapterIndex + 1) / (story.chapters.length + 1)) * 100);

  function moveTo(nextIndex: number) {
    setAnswer(null);
    setChapterIndex(Math.max(-1, Math.min(nextIndex, story.chapters.length)));
  }

  const answerCopy = answer === "yes" ? story.yesMessage : answer === "talk" ? story.talkMessage : story.notNowMessage;

  return (
    <main className="invitation-page">
      <header className="invitation-topbar">
        <Brand compact />
        <span className="invitation-mode">
          {mode === "preview" ? <Sparkles aria-hidden="true" size={13} /> : <LockKeyhole aria-hidden="true" size={12} />}
          {mode === "preview" ? "Owner preview" : "Private invitation"}
        </span>
      </header>

      <section aria-label="Invitation story" className="invitation-main">
        <div className="story-card">
          <div className="story-card-inner">
            {chapterIndex < 0 ? (
              <div className="story-chapter" key="welcome">
                <p className="eyebrow">A small note, just for you</p>
                <h1 className="story-heading">{story.title}</h1>
                <p className="story-intro">{story.intro}</p>
                <div className="chapter-placeholder">Whenever you’re ready.</div>
              </div>
            ) : chapter ? (
              <article className="story-chapter" key={`chapter-${chapterIndex}`}>
                <p className="eyebrow">A few pages from our story</p>
                <h1>{chapter.title}</h1>
                <p className="story-body">{chapter.body}</p>
                {chapter.note ? <p className="chapter-placeholder">{chapter.note}</p> : null}
              </article>
            ) : (
              <div aria-live="polite" className="question-view" key="question">
                <p className="question-kicker">One last thing…</p>
                <h1>{story.finalQuestion}</h1>
                {!answer ? (
                  <>
                    <div className="response-choices">
                      <button className="button button-primary" onClick={() => setAnswer("yes")} type="button">
                        Yes <Sparkles aria-hidden="true" size={16} />
                      </button>
                      <button className="button button-secondary" onClick={() => setAnswer("talk")} type="button">
                        Let’s talk first
                      </button>
                      <button className="button button-quiet" onClick={() => setAnswer("not-now")} type="button">
                        Not right now
                      </button>
                    </div>
                    <p className="response-note">Your choice stays on this page. Nothing is sent or saved.</p>
                  </>
                ) : (
                  <div className="response-result">
                    {answer === "yes" ? (
                      <div aria-hidden="true" className="confetti">
                        {confettiColors.map((color, index) => (
                          <span
                            key={`${color}-${index}`}
                            style={{
                              "--x": `${9 + index * 18}`,
                              "--color": color,
                              "--delay": `${index * 45}ms`
                            } as CSSProperties}
                          />
                        ))}
                      </div>
                    ) : null}
                    <h2>{answer === "yes" ? "That makes me happy." : answer === "talk" ? "Absolutely." : "Thank you for being honest."}</h2>
                    <p>{answerCopy}</p>
                    {answer === "yes" ? (
                      <div className="response-actions">
                        <Link className="button button-primary" href="/login">
                          Explore our app <ArrowRight aria-hidden="true" size={15} />
                        </Link>
                        <button className="button button-quiet" onClick={() => setAnswer(null)} type="button">
                          Stay here
                        </button>
                      </div>
                    ) : (
                      <div className="response-actions">
                        <button className="button button-secondary" onClick={() => setAnswer(null)} type="button">
                          Back to the question
                        </button>
                        <Link className="button button-quiet" href="/">
                          Leave this page
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {chapterIndex < story.chapters.length && !answer ? (
              <div className="story-bottom">
                <div aria-label={`Story progress: ${chapterIndex + 1} of ${story.chapters.length + 2}`} className="story-progress-row">
                  <span>{chapterIndex < 0 ? "A note for you" : `Chapter ${chapterIndex + 1} of ${story.chapters.length + 1}`}</span>
                  <span aria-hidden="true" className="story-progress-track">
                    <span className="story-progress-value" style={{ width: `${progress}%` }} />
                  </span>
                </div>
                <div className="story-controls">
                  {chapterIndex >= 0 ? (
                    <button className="button button-quiet" onClick={() => moveTo(chapterIndex - 1)} type="button">
                      <ArrowLeft aria-hidden="true" size={15} /> Back
                    </button>
                  ) : (
                    <span />
                  )}
                  <div className="story-controls-right">
                    {chapterIndex < story.chapters.length - 1 ? (
                      <button className="button button-secondary" onClick={() => moveTo(chapterIndex + 1)} type="button">
                        Skip <ArrowRight aria-hidden="true" size={15} />
                      </button>
                    ) : null}
                    <button className="button button-primary" onClick={() => moveTo(chapterIndex + 1)} type="button">
                      {chapterIndex < 0 ? "Begin" : chapterIndex === story.chapters.length - 1 ? "The question" : "Next"}
                      <ArrowRight aria-hidden="true" size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
            {isQuestion && !answer ? (
              <div className="story-bottom">
                <div className="story-controls">
                  <button className="button button-quiet" onClick={() => moveTo(story.chapters.length - 1)} type="button">
                    <ArrowLeft aria-hidden="true" size={15} /> Back to the story
                  </button>
                  <span className="story-progress-row" style={{ margin: 0 }}>Final question</span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
