/* Portfolio assistant: a chat window with an avatar that talks while it answers. */
import { PROFILE } from "./profile.js";

const ENDPOINT = window.PORTFOLIO_CHAT_ENDPOINT || "/api/chat";
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

/* ───────── avatar (original drawing) ───────── */
const avatarSVG = (cls) => `
<svg class="avatar ${cls}" viewBox="0 0 64 64" aria-hidden="true">
  <rect class="av-head" x="8" y="8" width="48" height="50" rx="18"/>
  <path class="av-hair" d="M14 24c3-11 11-16 20-16s17 6 18 15c-6-5-12-7-19-6-7 0-13 3-19 7z"/>
  <g class="av-eyes">
    <ellipse class="av-eye" cx="24" cy="32" rx="2.6" ry="3.2"/>
    <ellipse class="av-eye" cx="40" cy="32" rx="2.6" ry="3.2"/>
  </g>
  <circle class="av-cheek" cx="18" cy="40" r="3"/>
  <circle class="av-cheek" cx="46" cy="40" r="3"/>
  <ellipse class="av-mouth" cx="32" cy="45" rx="5" ry="1"/>
</svg>`;

/* ───────── markup ───────── */
const root = document.createElement("div");
root.className = "bot";
root.innerHTML = `
  <button class="bot__launch" type="button" aria-expanded="false" aria-controls="bot-panel">
    ${avatarSVG("avatar--sm")}
    <span class="bot__launch-text">Ask about ${PROFILE.firstName}</span>
  </button>
  <section class="bot__panel" id="bot-panel" role="dialog" aria-label="Portfolio assistant" hidden>
    <header class="bot__head">
      ${avatarSVG("avatar--lg")}
      <div class="bot__who">
        <strong>Portfolio assistant</strong>
        <span class="bot__state" data-state>Ask me anything about ${PROFILE.firstName}</span>
      </div>
      <button class="bot__icon" type="button" data-mute aria-pressed="false" aria-label="Mute voice">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="wave" d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/><path class="slash" d="M16 8l6 8M22 8l-6 8"/></svg>
      </button>
      <button class="bot__icon" type="button" data-close aria-label="Close chat">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </header>
    <ol class="bot__log" aria-live="polite" data-log></ol>
    <div class="bot__chips" data-chips>
      <button type="button">Who is ${PROFILE.firstName}?</button>
      <button type="button">What does he work on?</button>
      <button type="button">How can I contact him?</button>
      <button type="button">How was this site built?</button>
    </div>
    <form class="bot__form" data-form>
      <label class="sr" for="bot-input">Your question</label>
      <input id="bot-input" name="q" autocomplete="off" maxlength="600" placeholder="Type a question…" />
      <button type="submit" aria-label="Send">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>
      </button>
    </form>
  </section>`;
document.body.appendChild(root);

const $ = (s) => root.querySelector(s);
const launch = $(".bot__launch");
const panel = $(".bot__panel");
const log = $("[data-log]");
const form = $("[data-form]");
const input = $("#bot-input");
const stateEl = $("[data-state]");
const muteBtn = $("[data-mute]");
const chips = $("[data-chips]");

/* ───────── face animation ───────── */
const mouths = [...root.querySelectorAll(".av-mouth")];
const eyes = [...root.querySelectorAll(".av-eyes")];
let talking = false, open = 0, target = 0, faceRaf = 0;

const faceLoop = () => {
  if (talking) {
    // flap at speech-like rhythm, nudged by word boundaries when the voice reports them
    if (Math.random() < 0.18) target = 0.25 + Math.random() * 0.75;
    if (Math.random() < 0.08) target = 0.05;
  } else target = 0;
  open += (target - open) * 0.35;
  const ry = 1 + open * 5.5, rx = 5 - open * 1.2;
  mouths.forEach((m) => { m.setAttribute("ry", ry.toFixed(2)); m.setAttribute("rx", rx.toFixed(2)); });
  if (talking || open > 0.02) faceRaf = requestAnimationFrame(faceLoop);
  else faceRaf = 0;
};
const startTalking = () => {
  talking = true;
  root.classList.add("is-talking");
  if (!faceRaf && !reduce) faceRaf = requestAnimationFrame(faceLoop);
};
const stopTalking = () => { talking = false; root.classList.remove("is-talking"); };

// blink now and then
const blink = () => {
  eyes.forEach((e) => e.classList.add("blink"));
  setTimeout(() => eyes.forEach((e) => e.classList.remove("blink")), 140);
  setTimeout(blink, 2600 + Math.random() * 3200);
};
if (!reduce) setTimeout(blink, 2000);

/* ───────── voice ───────── */
const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
let muted = store.get("bot-muted") === "1" || !synth;
const setMute = (m) => {
  muted = m;
  muteBtn.setAttribute("aria-pressed", String(m));
  muteBtn.setAttribute("aria-label", m ? "Turn voice on" : "Mute voice");
  muteBtn.classList.toggle("is-muted", m);
  store.set("bot-muted", m ? "1" : "0");
  if (m && synth) synth.cancel();
};
setMute(muted);
if (!synth) muteBtn.hidden = true;
muteBtn.addEventListener("click", () => setMute(!muted));

let voice = null;
const pickVoice = () => {
  const vs = synth ? synth.getVoices() : [];
  voice =
    vs.find((v) => /en-GB/i.test(v.lang) && /natural|neural|google|daniel|arthur/i.test(v.name)) ||
    vs.find((v) => /en-(US|GB)/i.test(v.lang) && /natural|neural|google/i.test(v.name)) ||
    vs.find((v) => /^en/i.test(v.lang)) || null;
};
if (synth) { pickVoice(); synth.addEventListener?.("voiceschanged", pickVoice); }

const speak = (text) => new Promise((resolve) => {
  if (muted || !synth) return resolve(false);
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.rate = 1.02; u.pitch = 1;
  u.onstart = startTalking;
  u.onboundary = () => { target = 1; };
  u.onend = u.onerror = () => { stopTalking(); resolve(true); };
  synth.speak(u);
  // some browsers never fire onstart; animate anyway
  setTimeout(() => { if (synth.speaking) startTalking(); }, 250);
});

/* ───────── messages ───────── */
const history = [];
const add = (who, text = "") => {
  const li = document.createElement("li");
  li.className = `msg msg--${who}`;
  li.textContent = text;
  log.appendChild(li);
  log.scrollTop = log.scrollHeight;
  return li;
};

const typeOut = async (li, text) => {
  if (reduce) { li.textContent = text; return; }
  const words = text.split(/(\s+)/);
  for (let i = 0; i < words.length; i++) {
    li.textContent += words[i];
    log.scrollTop = log.scrollHeight;
    await new Promise((r) => setTimeout(r, 28));
  }
};

/* ───────── answers ───────── */
let serverDown = false;
const ask = async (msgs) => {
  if (serverDown) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 20000);
    const r = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: msgs }),
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (r.status === 404 || r.status === 405 || r.status === 503) { serverDown = true; return null; }
    if (!r.ok) return null;
    const data = await r.json();
    return typeof data.reply === "string" ? data.reply : null;
  } catch {
    serverDown = true;
    return null;
  }
};

const has = (q, ...words) => words.some((w) => q.includes(w));
const join = (arr) => (arr.length < 2 ? arr.join("") : arr.slice(0, -1).join(", ") + " and " + arr.at(-1));

// Answers from the portfolio itself, used when the AI service isn't switched on.
const localAnswer = (raw) => {
  const q = raw.toLowerCase();
  const P = PROFILE, n = P.firstName;
  const notYet = (what) => `${n}'s ${what} aren't on the site yet. His LinkedIn has the full picture, and there's a link in the contact section.`;

  if (/^(hi|hello|hey|salam|assalam|good (morning|afternoon|evening))\b/.test(q))
    return `Hello! This is ${P.name}'s portfolio. He's an ${P.role}. Ask me about his work, his skills or how to reach him.`;
  if (/\bwho\b|\bwhose\b|introduce|his name|tell me about (him|muhammad|zahoor)|about (him|muhammad|zahoor)\b/.test(q))
    return P.about || `This is the portfolio of ${P.name}, an ${P.role}. He builds with generative AI, and this site walks through his work, his path and his toolkit.`;
  if (has(q, "contact", "email", "reach", "hire", "linkedin", "get in touch", "message him", "talk to him"))
    return `${P.email ? `You can email him at ${P.email}, or` : "You can"} reach ${n} on LinkedIn or GitHub. Both links are in the contact section at the bottom of the page.`;
  if (has(q, "site", "website", "built", "design", "animation", "made this"))
    return `${P.site.built} ${P.site.ideas[0]} ${P.site.ideas[2]}`;
  if (has(q, "skill", "stack", "tools", "technolog", "language", "framework"))
    return P.skills.length ? `${n} works with ${join(P.skills.slice(0, 8))}.` : notYet("skills");
  if (has(q, "project", "work on", "working on", "his work", "work does"))
    return P.projects.length
      ? `Some of ${n}'s work: ${join(P.projects.slice(0, 3).map((p) => p.title))}. You'll find them under Selected work.`
      : `${n} works in generative AI. ${notYet("project write-ups")}`;
  if (has(q, "experience", "job", "career", "company", "worked", "employ", "role"))
    return P.experience.length
      ? `${n} has worked as ${join(P.experience.slice(0, 2).map((e) => `${e.role} at ${e.company}`))}.`
      : `${n} is an ${P.role}. ${notYet("past roles")}`;
  if (has(q, "study", "education", "degree", "university", "school", "college"))
    return P.education.length ? `${n} studied ${join(P.education.map((e) => `${e.title} at ${e.school}`))}.` : notYet("education details");
  if (has(q, "where", "location", "based", "live", "country", "city"))
    return P.location ? `${n} is based in ${P.location}.` : `${n}'s location isn't on the site yet; LinkedIn is the best place to check.`;
  if (has(q, "ai", "generative", "llm", "machine learning", "model"))
    return `That's ${n}'s field: he's an ${P.role}. Even this site plays with the idea, with a name that resolves out of noise like a diffusion model.`;
  return `Good question. I'm best on ${n} and this portfolio, so try asking about his work, his skills or how to contact him.`;
};

let busy = false;
const send = async (text) => {
  text = text.trim();
  if (!text || busy) return;
  busy = true;
  chips.hidden = true;
  add("you", text);
  history.push({ role: "user", content: text });
  stateEl.textContent = "Thinking…";
  root.classList.add("is-thinking");
  const li = add("bot");
  li.classList.add("is-typing");

  const reply = (await ask(history)) || localAnswer(text);
  history.push({ role: "assistant", content: reply });

  root.classList.remove("is-thinking");
  li.classList.remove("is-typing");
  stateEl.textContent = "Speaking…";
  const spoken = speak(reply);
  if (muted) startTalking();
  await typeOut(li, reply);
  if (muted) stopTalking();
  await spoken;
  stateEl.textContent = `Ask me anything about ${PROFILE.firstName}`;
  busy = false;
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const v = input.value;
  input.value = "";
  send(v);
});
chips.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) send(b.textContent);
});

/* ───────── open / close ───────── */
let greeted = false;
const setOpen = (o) => {
  panel.hidden = !o;
  launch.setAttribute("aria-expanded", String(o));
  root.classList.toggle("is-open", o);
  if (o) {
    input.focus();
    if (!greeted) {
      greeted = true;
      const hello = `Hi, I'm the assistant on ${PROFILE.name}'s portfolio. Ask me about his work, his skills, or anything else.`;
      const li = add("bot");
      startTalking();
      typeOut(li, hello).then(() => setTimeout(stopTalking, 200));
    }
  } else if (synth) {
    synth.cancel();
    stopTalking();
  }
};
launch.addEventListener("click", () => setOpen(panel.hidden));
$("[data-close]").addEventListener("click", () => { setOpen(false); launch.focus(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !panel.hidden) { setOpen(false); launch.focus(); }
});
