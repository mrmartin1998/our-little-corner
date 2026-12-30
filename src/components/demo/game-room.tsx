"use client";

import { ArrowLeft, ArrowRight, Check, CircleHelp, Eye, EyeOff, Heart, RotateCw, Shuffle, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { demoPromptDecks, type DemoGame, type DemoPrompt, type PromptCategory } from "@/lib/demo/data";

const gameCards: { id: DemoGame; title: string; description: string; label: string; icon: string }[] = [
  { id: "would-you-rather", title: "Would You Rather?", description: "Two ridiculous options. One very important debate.", label: "PLAYFUL", icon: "↔" },
  { id: "get-to-know-you", title: "Get To Know You", description: "Little questions with room for lovely answers.", label: "CONVERSATION", icon: "✳" },
  { id: "how-well-do-you-know-me", title: "How Well Do You Know Me?", description: "One writes an answer, the other makes a guess.", label: "PASS THE PHONE", icon: "♡" }
];

const categories: (PromptCategory | "all")[] = ["all", "funny", "light", "thoughtful", "relationship", "childhood", "preferences", "future dreams"];

function shuffle<T>(values: T[]) {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

export function GameRoom() {
  const [category, setCategory] = useState<PromptCategory | "all">("all");
  const [activeGame, setActiveGame] = useState<DemoGame | null>(null);
  const [deck, setDeck] = useState<DemoPrompt[]>([]);
  const [index, setIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [stage, setStage] = useState<"answer" | "guess" | "reveal">("answer");
  const [writtenAnswer, setWrittenAnswer] = useState("");
  const [guess, setGuess] = useState("");
  const [score, setScore] = useState(0);
  const [answerInput, setAnswerInput] = useState("");
  const [guessInput, setGuessInput] = useState("");

  const prompt = deck[index];
  const activeConfig = activeGame ? gameCards.find((game) => game.id === activeGame) : null;

  function startGame(kind: DemoGame) {
    const source = demoPromptDecks[kind].filter((item) => category === "all" || item.category === category);
    setDeck(shuffle(source));
    setIndex(0);
    setActiveGame(kind);
    setSelectedChoice(null);
    setWrittenAnswer("");
    setGuess("");
    setAnswerInput("");
    setGuessInput("");
    setStage("answer");
    setScore(0);
  }

  function nextPrompt() {
    setIndex((current) => Math.min(current + 1, deck.length));
    setSelectedChoice(null);
    setWrittenAnswer("");
    setGuess("");
    setAnswerInput("");
    setGuessInput("");
    setStage("answer");
  }

  function shuffleRemaining() {
    setDeck((current) => [...current.slice(0, index + 1), ...shuffle(current.slice(index + 1))]);
  }

  function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = answerInput.trim();
    if (!value) return;
    setWrittenAnswer(value);
    setAnswerInput("");
    setStage("guess");
  }

  function submitGuess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = guessInput.trim();
    if (!value) return;
    setGuess(value);
    setGuessInput("");
    setStage("reveal");
  }

  if (activeGame && activeConfig) {
    return (
      <section className="game-session" aria-labelledby="game-session-title">
        <div className="game-session-top">
          <button className="text-action" onClick={() => setActiveGame(null)} type="button"><ArrowLeft aria-hidden="true" size={14} /> All games</button>
          <span className="game-score"><Heart aria-hidden="true" fill="currentColor" size={13} /> {score} good guesses</span>
        </div>
        {prompt ? (
          <>
            <div className="game-prompt-card">
              <div className="game-prompt-top"><span className="activity-tag">{prompt.category}</span><span>{index + 1} of {deck.length}</span></div>
              <p className="eyebrow">{activeConfig.label}</p>
              <h2 id="game-session-title">{prompt.question}</h2>

              {activeGame === "would-you-rather" ? (
                <div className="would-you-rather-options">
                  <button aria-pressed={selectedChoice === "a"} className={selectedChoice === "a" ? "is-chosen" : ""} onClick={() => setSelectedChoice("a")} type="button"><span>A</span>{prompt.optionA}</button>
                  <div className="or-stamp">or</div>
                  <button aria-pressed={selectedChoice === "b"} className={selectedChoice === "b" ? "is-chosen" : ""} onClick={() => setSelectedChoice("b")} type="button"><span>B</span>{prompt.optionB}</button>
                  {selectedChoice ? <p className="choice-followup" aria-live="polite">What made you pick that one? <span>Talk it out, then draw another.</span></p> : null}
                </div>
              ) : null}

              {activeGame === "get-to-know-you" ? (
                <div className="conversation-nudge"><CircleHelp aria-hidden="true" size={19} /><p>Take turns answering. Skip anything that does not feel like a good fit today.</p></div>
              ) : null}

              {activeGame === "how-well-do-you-know-me" ? (
                <div className="pass-phone-flow">
                  {stage === "answer" ? (
                    <form onSubmit={submitAnswer}>
                      <p className="pass-phone-step"><EyeOff aria-hidden="true" size={15} /> Person one: write your answer, then hand over the phone.</p>
                      <label htmlFor="private-answer">Your answer (it stays in this screen)</label>
                      <textarea autoComplete="off" id="private-answer" maxLength={240} onChange={(event) => setAnswerInput(event.target.value)} placeholder="Write what you think…" value={answerInput} />
                      <button className="button button-primary" type="submit">Pass the phone <ArrowRight aria-hidden="true" size={15} /></button>
                    </form>
                  ) : null}
                  {stage === "guess" ? (
                    <form onSubmit={submitGuess}>
                      <p className="pass-phone-step"><Eye aria-hidden="true" size={15} /> Person two: make your guess before the reveal.</p>
                      <label htmlFor="private-guess">Your guess</label>
                      <textarea autoComplete="off" id="private-guess" maxLength={240} onChange={(event) => setGuessInput(event.target.value)} placeholder="What do you think they wrote?" value={guessInput} />
                      <button className="button button-primary" type="submit">Reveal the answer <Eye aria-hidden="true" size={15} /></button>
                    </form>
                  ) : null}
                  {stage === "reveal" ? (
                    <div aria-live="polite" className="guess-reveal">
                      <div><span>THEIR ANSWER</span><p>{writtenAnswer}</p></div>
                      <div><span>YOUR GUESS</span><p>{guess}</p></div>
                      <div className="guess-score-actions"><button onClick={() => { setScore((value) => value + 1); nextPrompt(); }} type="button"><Check aria-hidden="true" size={14} /> Nailed it</button><button onClick={nextPrompt} type="button">Close enough</button><button onClick={nextPrompt} type="button">Not quite</button></div>
                      <small>Score is only in this browser session.</small>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
            <div className="game-session-actions">
              <button className="button button-quiet" onClick={nextPrompt} type="button"><X aria-hidden="true" size={14} /> Skip</button>
              <button className="button button-secondary" onClick={shuffleRemaining} type="button"><Shuffle aria-hidden="true" size={14} /> Shuffle remaining</button>
              {activeGame !== "how-well-do-you-know-me" ? <button className="button button-primary" onClick={nextPrompt} type="button">Next prompt <ArrowRight aria-hidden="true" size={15} /></button> : null}
            </div>
          </>
        ) : (
          <div className="game-finished"><span aria-hidden="true">✳</span><p className="eyebrow">Deck complete</p><h2>You made it through all {deck.length} prompts.</h2><p>No repeats that time. Take a break or shuffle the deck for another round.</p><div><button className="button button-primary" onClick={() => startGame(activeGame)} type="button"><RotateCw aria-hidden="true" size={15} /> Play again</button><button className="button button-secondary" onClick={() => setActiveGame(null)} type="button">Pick another game</button></div></div>
        )}
      </section>
    );
  }

  return (
    <div className="game-library">
      <section className="game-intro-card">
        <div aria-hidden="true" className="game-intro-doodle">♡</div>
        <p className="eyebrow">Pass the phone, take your time</p>
        <h2>Play is a good way to get talking.</h2>
        <p>These little games keep answers between the two of you. Nothing is sent or saved in this preview.</p>
      </section>

      <section aria-labelledby="game-category-title" className="game-categories">
        <div><p className="eyebrow">Pick the kind of conversation</p><h2 id="game-category-title">A little flavor.</h2></div>
        <div className="category-chip-row">
          {categories.map((item) => <button aria-pressed={category === item} className={category === item ? "category-chip is-selected" : "category-chip"} key={item} onClick={() => setCategory(item)} type="button">{item === "all" ? "Any mood" : item}</button>)}
        </div>
      </section>

      <div className="game-library-grid">
        {gameCards.map((game) => {
          const count = demoPromptDecks[game.id].filter((promptItem) => category === "all" || promptItem.category === category).length;
          return (
            <article className="game-library-card" key={game.id}>
              <div aria-hidden="true" className={`game-card-symbol game-symbol-${game.id}`}>{game.icon}</div>
              <span className="game-library-label">{game.label}</span>
              <h3>{game.title}</h3><p>{game.description}</p>
              <div className="game-library-bottom"><span>{count} prompts</span><button className="button button-secondary" disabled={count === 0} onClick={() => startGame(game.id)} type="button">Play <ArrowRight aria-hidden="true" size={14} /></button></div>
            </article>
          );
        })}
      </div>
      <p className="demo-footnote">A prompt can be skipped, and no question needs to be answered.</p>
    </div>
  );
}
