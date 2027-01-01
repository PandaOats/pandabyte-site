"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import styles from "@/styles/panda-window.module.css";

type Position = { x: number; y: number };
type Mood = "awake" | "napping" | "waking";

const BAMBOO_KEY = "pandabyte-bamboo";
const NAP_MS = 1800;
const WAKE_MS = 1100;
const MUNCH_MS = 1600;

declare global {
  interface Window {
    feedPanda?: () => string;
  }
}

function WindowIcon({ action }: { action: "close" | "minimize" | "restore" | "reset" }) {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {action === "close" && <path d="m6 6 12 12M6 18 18 6" />}
      {action === "minimize" && <path d="M5 12h14" />}
      {action === "restore" && <path d="M5 12h14M12 5v14" />}
      {action === "reset" && <><path d="M3 10a9 9 0 1 1 2.5 8.5" /><path d="M3 4v6h6" /></>}
    </svg>
  );
}

function BambooIcon({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M10 22V2" />
      <path d="M8 8h4M8 15h4" />
      <path d="M10 8c2-3 5-3.5 8-3-1 2.5-4 4-8 3Z" />
      <path d="M10 15c-2-2.5-4.5-3-7-2.5 1 2 3.5 3.2 7 2.5Z" />
    </svg>
  );
}

export function PandaWindow() {
  const [closed, setClosed] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [walking, setWalking] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const [mood, setMood] = useState<Mood>("awake");
  const [munching, setMunching] = useState(false);
  const [bamboo, setBamboo] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const reopen = useRef<HTMLButtonElement>(null);
  const hasInteracted = useRef(false);
  const drag = useRef<{ id: number; start: Position; origin: Position; lastX: number } | null>(null);
  const walkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const moodTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const munchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function constrain(next: Position): Position {
    if (!stage.current || !windowRef.current) return { x: 0, y: 0 };
    const x = Math.max(0, (stage.current.clientWidth - windowRef.current.offsetWidth) / 2);
    const y = Math.max(0, (stage.current.clientHeight - windowRef.current.offsetHeight) / 2);
    return { x: Math.max(-x, Math.min(x, next.x)), y: Math.max(-y, Math.min(y, next.y)) };
  }

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      // Reset after responsive layout changes so the controls remain reachable.
      setPosition({ x: 0, y: 0 });
      drag.current = null;
      setDragging(false);
    });
    if (stage.current) observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasInteracted.current) return;
    if (closed) reopen.current?.focus();
    else handle.current?.focus();
  }, [closed]);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(BAMBOO_KEY));
      if (Number.isFinite(saved) && saved > 0) setBamboo(Math.floor(saved));
    } catch {}
    const timers = moodTimers;
    return () => {
      timers.current.forEach(clearTimeout);
      if (walkTimer.current) clearTimeout(walkTimer.current);
      if (munchTimer.current) clearTimeout(munchTimer.current);
    };
  }, []);

  const clearMoodTimers = useCallback(() => {
    moodTimers.current.forEach(clearTimeout);
    moodTimers.current = [];
  }, []);

  const wakeUp = useCallback(() => {
    clearMoodTimers();
    setMood("waking");
    moodTimers.current.push(setTimeout(() => setMood("awake"), WAKE_MS));
  }, [clearMoodTimers]);

  function startNap() {
    clearMoodTimers();
    setMood("napping");
    moodTimers.current.push(setTimeout(wakeUp, NAP_MS));
  }

  function stepWalk(dx: number) {
    if (dx < -1) setFacingLeft(true);
    else if (dx > 1) setFacingLeft(false);
    setWalking(true);
    if (walkTimer.current) clearTimeout(walkTimer.current);
    walkTimer.current = setTimeout(() => setWalking(false), 220);
  }

  const feed = useCallback(() => {
    if (closed) return "The panda is out. Click \"Bring panda back\" first.";
    if (mood !== "awake") {
      wakeUp();
      return "You woke him up. Try again in a second.";
    }
    if (munchTimer.current) clearTimeout(munchTimer.current);
    setMinimized(false);
    setMunching(true);
    munchTimer.current = setTimeout(() => setMunching(false), MUNCH_MS);
    setBamboo((count) => {
      const next = count + 1;
      try { localStorage.setItem(BAMBOO_KEY, String(next)); } catch {}
      return next;
    });
    return "nom nom nom";
  }, [closed, mood, wakeUp]);

  useEffect(() => {
    window.feedPanda = feed;
    return () => { delete window.feedPanda; };
  }, [feed]);

  useEffect(() => {
    console.log(
      "%cpsst. the panda is hungry. type feedPanda() to give him some bamboo.",
      "font: 12px monospace; color: #426449; background: #e8edde; padding: 6px 10px; border-radius: 6px;",
    );
  }, []);

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, start: { x: event.clientX, y: event.clientY }, origin: position, lastX: event.clientX };
    setDragging(true);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;
    const dx = event.clientX - active.lastX;
    active.lastX = event.clientX;
    if (mood === "awake") stepWalk(dx);
    setPosition(constrain({
      x: active.origin.x + event.clientX - active.start.x,
      y: active.origin.y + event.clientY - active.start.y,
    }));
  }

  function endDrag() {
    drag.current = null;
    setDragging(false);
  }

  function toggleSize() {
    setMinimized(!minimized);
    setPosition({ x: 0, y: 0 });
  }

  const rigClass = [
    styles.rig,
    facingLeft ? styles.facingLeft : "",
    mood === "napping" ? styles.napping : "",
    mood === "waking" ? styles.waking : "",
    mood === "awake" && walking ? styles.walking : "",
    mood === "awake" && !walking && munching ? styles.munching : "",
  ].filter(Boolean).join(" ");

  const status = mood === "napping" ? "zzz… napping"
    : mood === "waking" ? "waking up…"
    : munching ? "nom nom nom"
    : walking ? "walking…"
    : "happy to be here";

  return (
    <div className={styles.desktop}>
      <div className={styles.stage} ref={stage}>
        {closed ? (
          <button ref={reopen} className={styles.reopen} onClick={() => {
            setPosition({ x: 0, y: 0 });
            setMinimized(false);
            setClosed(false);
            startNap();
          }}>
            <Image src="/PandaDrawing.png" alt="" width={64} height={64} />
            Bring panda back <span aria-hidden="true">↗</span>
          </button>
        ) : (
          <div ref={windowRef} className={`${styles.window} ${minimized ? styles.small : ""} ${dragging ? styles.dragging : ""}`}
            style={{ transform: `translate(${position.x}px, ${position.y}px)` }}>
            <div className={styles.bar}>
              <div className={styles.controls}>
                <button className={styles.close} aria-label="Close panda window" title="Close panda window" onClick={() => {
                  hasInteracted.current = true;
                  clearMoodTimers();
                  setMood("awake");
                  setClosed(true);
                }}><WindowIcon action="close" /></button>
                <button className={styles.minimize} aria-label={minimized ? "Restore panda window" : "Minimize panda window"}
                  title={minimized ? "Restore" : "Minimize"} onClick={toggleSize}><WindowIcon action={minimized ? "restore" : "minimize"} /></button>
                <button className={styles.reset} aria-label="Reset panda window" title="Reset position and size" onClick={() => {
                  setMinimized(false);
                  setPosition({ x: 0, y: 0 });
                }}><WindowIcon action="reset" /></button>
              </div>
              <button ref={handle} className={styles.handle} aria-label="Move panda window" aria-describedby="panda-help"
                onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
                onPointerCancel={endDrag} onLostPointerCapture={endDrag}
                onKeyDown={(event) => {
                  const moves: Record<string, Position> = {
                    ArrowLeft: { x: -16, y: 0 }, ArrowRight: { x: 16, y: 0 },
                    ArrowUp: { x: 0, y: -16 }, ArrowDown: { x: 0, y: 16 },
                  };
                  if (moves[event.key]) {
                    event.preventDefault();
                    if (mood === "awake") stepWalk(moves[event.key].x);
                    setPosition(constrain({ x: position.x + moves[event.key].x, y: position.y + moves[event.key].y }));
                  } else if (event.key === "Home" || event.key === "Escape") {
                    event.preventDefault();
                    setPosition({ x: 0, y: 0 });
                  }
                }}>
                panda.exe
                <svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true" focusable="false">
                  <circle cx="4" cy="3" r="1" /><circle cx="8" cy="3" r="1" />
                  <circle cx="4" cy="6" r="1" /><circle cx="8" cy="6" r="1" />
                  <circle cx="4" cy="9" r="1" /><circle cx="8" cy="9" r="1" />
                </svg>
              </button>
              <button className={styles.feed} aria-label="Give the panda bamboo" title="Give the panda bamboo" onClick={() => {
                hasInteracted.current = true;
                feed();
              }}><BambooIcon /></button>
            </div>
            {!minimized && <>
              <div className={styles.body} onClick={() => { if (mood === "napping") wakeUp(); }}>
                <span className={styles.path}>{mood === "awake" ? "~/a-small-corner-of-the-internet" : "~/do-not-disturb"}</span>
                <div className={rigClass}>
                  <Image src="/PandaDrawing.png" alt="PandaByte, Huntington's hand-drawn panda mascot" fill priority
                    draggable={false} sizes="(min-width: 900px) 380px, (min-width: 480px) 400px, 85vw" className={styles.panda} />
                </div>
                {mood === "napping" && <span className={styles.zzz} aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>}
                {munching && mood === "awake" && <span key={bamboo} className={styles.snack} aria-hidden="true"><BambooIcon size={34} /></span>}
              </div>
              <div className={styles.foot}>
                <span role="status"><i /> {status}</span>
                <span>{bamboo > 0 ? `bamboo eaten: ${bamboo}` : "est. pandabyte"}</span>
              </div>
            </>}
          </div>
        )}
      </div>
      <p className={styles.help} id="panda-help">Drag the title bar to walk him. Close the window and he naps. He likes bamboo.<span>Keyboard: focus the title bar, use arrow keys to move; Home to reset.</span></p>
    </div>
  );
}
