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
      <button type="button">What is FinAI?</button>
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
    return `Hello! This is ${P.name}'s portfolio. He's an ${P.role} in ${P.location}. Ask me about his projects, his skills or how to reach him.`;
  if (/\bwho\b|\bwhose\b|introduce|his name|tell me about (him|muhammad|zahoor)|about (him|muhammad|zahoor)\b/.test(q))
    return `This is the portfolio of ${P.name}, an ${P.role} from ${P.location}. He works with LLMs, RAG and AI agents, plus deep learning and computer vision, and he's building FinAI as his final-year project.`;
  if (has(q, "contact", "email", "reach", "hire", "linkedin", "get in touch", "message him", "talk to him"))
    return `${P.email ? `You can email him at ${P.email}. Otherwise, ` : ""}The best way to reach ${n} is a message on LinkedIn. He's open to ${P.openTo}. The links are in the contact section at the bottom of the page.`;
  if (has(q, "site", "website", "built", "design", "animation", "made this"))
    return `${P.site.built} ${P.site.ideas[0]} ${P.site.ideas[2]}`;
  if (has(q, "skill", "stack", "tools", "technolog", "language", "framework"))
    return P.skills.length ? `${n} works with ${join(["Python", "PyTorch", "LangChain", "RAG", "AI agents", "computer vision", "scikit-learn", "React"])}. His full list of ${P.skills.length} skills is in the Toolkit section.` : notYet("skills");
  if (has(q, "project", "work on", "working on", "his work", "work does"))
    return P.projects.length
      ? `${n}'s main project is ${P.projects[0].title}, ${P.projects[0].what} He has also built ${join(P.projects.slice(1).map((p) => p.title))}. They're all under Selected work, with links to GitHub.`
      : `${n} works in generative AI. ${notYet("project write-ups")}`;
  if (has(q, "experience", "job", "career", "company", "worked", "employ", "role"))
    return P.experience.length
      ? `${n} has worked as ${join(P.experience.slice(0, 2).map((e) => `${e.role} at ${e.company}`))}.`
      : `${n} is a computer science student and an ${P.role}, so his experience so far is in projects like FinAI rather than jobs. He's open to ${P.openTo}.`;
  if (has(q, "study", "education", "degree", "university", "school", "college"))
    return P.education.length ? `${n} is studying for a ${P.education[0].title} at ${P.education[0].school}, ${P.education[0].when}, ${P.education[0].note}.` : notYet("education details");
  if (has(q, "hobby", "hobbies", "sport", "free time", "cricket", "football"))
    return P.interests;
  if (has(q, "finai", "fin ai", "finance"))
    return `FinAI is ${P.projects[0].what}`;
  if (has(q, "where", "location", "based", "live", "country", "city"))
    return P.location ? `${n} is based in ${P.location}.` : `${n}'s location isn't on the site yet; LinkedIn is the best place to check.`;
  const terms = {
    "rag": "RAG, retrieval-augmented generation, lets a language model look up relevant documents first and answer from them, so its answers stay grounded.",
    "retrieval": "Retrieval-augmented generation lets a language model look up relevant documents first and answer from them, so its answers stay grounded.",
    "llm": "A large language model is a neural network trained on huge amounts of text to understand and generate language. Chat assistants are built on them.",
    "language model": "A large language model is a neural network trained on huge amounts of text to understand and generate language. Chat assistants are built on them.",
    "agent": "An AI agent is a model that can plan steps and use tools, like search or code, to finish a task rather than just answer once.",
    "cnn": "A convolutional neural network learns visual patterns, from edges up to whole objects, which makes it the workhorse of image classification.",
    "convolution": "A convolutional neural network learns visual patterns, from edges up to whole objects, which makes it the workhorse of image classification.",
    "rnn": "A recurrent neural network reads sequences one step at a time and carries a memory forward, which suits text and time series.",
    "computer vision": "Computer vision teaches machines to understand images and video, like classifying photos or spotting defects.",
    "fine-tun": "Fine-tuning takes a pretrained model and trains it a little more on your own data so it fits a specific task.",
    "fine tun": "Fine-tuning takes a pretrained model and trains it a little more on your own data so it fits a specific task.",
    "embedding": "An embedding turns text or images into a list of numbers so that similar things sit close together, which powers search and RAG.",
  };
  const key = Object.keys(terms).find((k) => new RegExp(`\\b${k}`).test(q));
  if (key) return `${terms[key]} It's one of the areas ${n} works in.`;
  if (/\b(ai|generative|machine learning|deep learning)\b/.test(q))
    return `That's ${n}'s field. He works with large language models, RAG and AI agents, and with deep learning for computer vision. Even this site plays with the idea: his name resolves out of noise like a diffusion model.`;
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
