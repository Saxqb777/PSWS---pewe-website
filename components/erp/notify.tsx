"use client";

import { useEffect, useState } from "react";
import { subscribePush, testMyPhone } from "@/app/erp/push-actions";

/**
 * Turning notifications on, on this phone. Shown once the app can take
 * them (on an iPhone, only from the home screen) until they are on, or put
 * away for a week. Once they are on: a quiet line with "Send me a test", and
 * the phone's address is kept fresh.
 */

type State = "unknown" | "cannot" | "off" | "busy" | "on" | "denied";
const NOT_NOW = "psws-notify-not-now";
const FRESH = "psws-notify-fresh";

function toKey(b64: string): Uint8Array<ArrayBuffer> {
  const s = atob(b64.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(b64.length / 4) * 4, "="));
  const out = new Uint8Array(new ArrayBuffer(s.length));
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

const canPush = () => "Notification" in window && "PushManager" in window && "serviceWorker" in navigator;

/** The app's worker, registered and awake. The office's front page sits just outside its scope, so `ready` is not waited on. */
async function worker() {
  const reg = await navigator.serviceWorker.register("/erp/sw.js", { scope: "/erp/" });
  if (reg.active) return reg;
  const w = reg.installing ?? reg.waiting;
  if (!w) return reg;
  await new Promise<void>((done) => {
    const look = () => {
      if (w.state === "activated" || w.state === "redundant") {
        w.removeEventListener("statechange", look);
        done();
      }
    };
    w.addEventListener("statechange", look);
    look();
  });
  return reg;
}

export function NotifyCard({
  className,
  button,
  publicKey,
  line,
}: {
  className: string;
  button: string;
  /** the server's public key; null when notifications are not set up */
  publicKey: string | null;
  /** what this person would be told about */
  line: string;
}) {
  const [state, setState] = useState<State>("unknown");
  const [away, setAway] = useState(true);
  const [problem, setProblem] = useState<string | null>(null);
  const [tested, setTested] = useState<string | null>(null);

  useEffect(() => {
    if (!publicKey || !canPush()) return setState("cannot");
    if (Notification.permission === "denied") return setState("denied");
    try {
      // "Not now" puts it away for a week, not for good
      setAway(Number(localStorage.getItem(NOT_NOW) || 0) > Date.now());
    } catch {
      setAway(false);
    }
    let gone = false;
    worker()
      .then(async (reg) => {
        const sub = await reg.pushManager.getSubscription();
        if (gone) return;
        if (!sub) return setState("off");
        setState("on");
        // the address is told to the office again now and then, in case it was lost
        try {
          const last = Number(localStorage.getItem(FRESH) || 0);
          if (Date.now() - last > 7 * 864e5) {
            await subscribePush(sub.toJSON());
            localStorage.setItem(FRESH, String(Date.now()));
          }
        } catch {}
      })
      .catch(() => !gone && setState("cannot"));
    return () => {
      gone = true;
    };
  }, [publicKey]);

  if (!publicKey) return null;
  if (state === "on")
    return (
      <p className={className} data-on>
        <span>Notifications are on, on this phone.</span>{" "}
        <button
          type="button"
          data-quiet
          onClick={async () => {
            setTested("Sending…");
            const r = await testMyPhone().catch(() => ({ error: "That did not work just now." }));
            setTested("error" in r ? r.error : "Sent. It shows in a moment.");
          }}
        >
          Send me a test
        </button>
        {tested && <span role="status"> {tested}</span>}
      </p>
    );
  if ((state !== "off" && state !== "busy") || away) return null;

  const turnOn = async () => {
    setState("busy");
    setProblem(null);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setState(perm === "denied" ? "denied" : "off");
        return;
      }
      const reg = await worker();
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(publicKey) });
      const r = await subscribePush(sub.toJSON());
      if ("error" in r) {
        await sub.unsubscribe().catch(() => undefined);
        setProblem(r.error);
        setState("off");
        return;
      }
      try {
        localStorage.setItem(FRESH, String(Date.now()));
      } catch {}
      setState("on");
    } catch {
      setProblem("The phone would not turn them on just now. Try again later.");
      setState("off");
    }
  };
  const putAway = () => {
    setAway(true);
    try {
      localStorage.setItem(NOT_NOW, String(Date.now() + 7 * 864e5));
    } catch {}
  };

  return (
    <aside className={className} aria-label="Notifications on this phone">
      <Bell />
      <div>
        <b>Turn on notifications on this phone</b>
        <span>{line}</span>
        {problem && <span role="alert">{problem}</span>}
        <span>
          <button type="button" className={button} onClick={turnOn} disabled={state === "busy"}>
            {state === "busy" ? "Turning on…" : "Turn on notifications"}
          </button>
          <button type="button" onClick={putAway} data-quiet>
            Not now
          </button>
        </span>
      </div>
    </aside>
  );
}

function Bell() {
  return (
    <svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">
      <rect width="44" height="44" rx="10" fill="#1f4d35" />
      <path
        d="M22 11.5a7 7 0 0 0-7 7v4.3c0 .9-.3 1.8-.9 2.5L12.5 27.5h19l-1.6-2.2a4.2 4.2 0 0 1-.9-2.5v-4.3a7 7 0 0 0-7-7Z"
        fill="none"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M19.5 30.5a2.5 2.5 0 0 0 5 0" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="22" cy="10.5" r="1.2" fill="#fff" />
    </svg>
  );
}
