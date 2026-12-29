/* Portfolio assistant: live chat and voice chat, with an avatar that talks while it answers. */
import { PROFILE } from "./profile.js?v=6";
import { CHAT_ENDPOINT } from "./site-config.js?v=6";

// Where live answers come from: the setting in site-config.js, or this site's own
// /api/chat when it runs on Vercel. With neither, answers come from profile.js.
const ENDPOINT =
  window.PORTFOLIO_CHAT_ENDPOINT ||
  CHAT_ENDPOINT ||
  (/\.vercel\.app$/.test(location.hostname) ? "/api/chat" : "");

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

/* ───────── avatar (original drawing) ───────── */
const avatarSVG = (cls) => `
<svg class="avatar ${cls}" viewBox="0 0 64 64" aria-hidden="true">
  <circle class="av-ring" cx="32" cy="33" r="30"/>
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

/* ───────── speech recognition (voice input) ───────── */
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;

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
        <strong>Portfolio assistant <span class="bot__live" data-live hidden>Live</span></strong>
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
    <div class="bot__voice" data-voicebar hidden>
      <span class="bot__wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
      <span data-voicetext>Listening…</span>
      <button type="button" data-voicestop>End voice chat</button>
    </div>
    <div class="bot__chips" data-chips>
      <button type="button">Who is ${PROFILE.firstName}?</button>
      <button type="button">What is FinAI?</button>
      <button type="button">How can I contact him?</button>
      <button type="button">How was this site built?</button>
    </div>
    <form class="bot__form" data-form>
      <label class="sr" for="bot-input">Your question</label>
      <input id="bot-input" name="q" autocomplete="off" maxlength="600" placeholder="Type or tap the mic…" />
      <button type="button" class="bot__mic" data-mic aria-pressed="false" aria-label="Start voice chat">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>
      </button>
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
const micBtn = $("[data-mic]");
const chips = $("[data-chips]");
const voiceBar = $("[data-voicebar]");
const voiceText = $("[data-voicetext]");
const liveTag = $("[data-live]");
const idleText = `Ask me anything about ${PROFILE.firstName}`;
const setState = (t) => (stateEl.textContent = t);

/* ───────── face animation ───────── */
const mouths = [...root.querySelectorAll(".av-mouth")];
const eyes = [...root.querySelectorAll(".av-eyes")];
let talking = false, open = 0, target = 0, faceRaf = 0;

const faceLoop = () => {
  if (talking) {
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

const blink = () => {
  eyes.forEach((e) => e.classList.add("blink"));
  setTimeout(() => eyes.forEach((e) => e.classList.remove("blink")), 140);
  setTimeout(blink, 2600 + Math.random() * 3200);
};
if (!reduce) setTimeout(blink, 2000);

/* ───────── voice output: speak sentence by sentence as the answer streams in ───────── */
const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
let muted = store.get("bot-muted") === "1" || !synth;
const setMute = (m) => {
  muted = m || !synth;
  muteBtn.setAttribute("aria-pressed", String(muted));
  muteBtn.setAttribute("aria-label", muted ? "Turn voice on" : "Mute voice");
  muteBtn.classList.toggle("is-muted", muted);
  store.set("bot-muted", muted ? "1" : "0");
  if (muted) stopSpeaking();
};
if (!synth) muteBtn.hidden = true;

let voice = null;
const pickVoice = () => {
  const vs = synth ? synth.getVoices() : [];
  voice =
    vs.find((v) => /en-GB/i.test(v.lang) && /natural|neural|google|daniel|arthur/i.test(v.name)) ||
    vs.find((v) => /en-(US|GB)/i.test(v.lang) && /natural|neural|google/i.test(v.name)) ||
    vs.find((v) => /^en/i.test(v.lang)) || null;
};
if (synth) { pickVoice(); synth.addEventListener?.("voiceschanged", pickVoice); }

let pending = 0;          // utterances queued or playing
let onSpeechIdle = null;  // called when everything queued has been spoken
const speechDone = () => {
  pending = Math.max(0, pending - 1);
  if (!pending) { stopTalking(); const f = onSpeechIdle; onSpeechIdle = null; f && f(); }
};
const say = (text) => {
  text = text.replace(/\s+/g, " ").trim();
  if (!text || muted || !synth) return;
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.rate = 1.03;
  u.onstart = startTalking;
  u.onboundary = () => { target = 1; };
  u.onend = u.onerror = speechDone;
  pending++;
  synth.speak(u);
  setTimeout(() => { if (synth.speaking) startTalking(); }, 250);
};
function stopSpeaking() {
  if (synth) synth.cancel();
  pending = 0;
  stopTalking();
}
const whenSpoken = () => new Promise((r) => { if (!pending) r(); else onSpeechIdle = r; });

// splits streamed text into speakable sentences
const sentencer = () => {
  let buf = "";
  return {
    push(t) {
      buf += t;
      const parts = buf.split(/(?<=[.!?])\s+/);
      buf = parts.pop();
      parts.forEach(say);
    },
    flush() { say(buf); buf = ""; },
  };
};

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
const scroll = () => (log.scrollTop = log.scrollHeight);
const typeOut = async (li, text, onWord) => {
  if (reduce) { li.textContent = text; onWord && onWord(text); return; }
  const words = text.split(/(\s+)/);
  for (const w of words) {
    li.textContent += w;
    onWord && onWord(w);
    scroll();
    await new Promise((r) => setTimeout(r, 26));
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
  if (has(q, "detector", "fake image", "ai image", "ai-generated", "ai generated", "deepfake", "real or"))
    return `${n} has built two AI image detectors. ${P.projects[1].title} ${P.projects[1].what} The first version, ${P.projects[2].title}, was ${P.projects[2].what}`;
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

/* ───────── live answers (streamed from the server) ───────── */
let live = !!ENDPOINT;
if (live) liveTag.hidden = false;

// Streams the reply into `li`. Returns the full text, or null if the live service isn't available.
const streamAnswer = async (li, onText) => {
  if (!live) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const r = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      body: JSON.stringify({ messages: history, stream: true }),
      signal: ctrl.signal,
    });
    if ([404, 405, 503].includes(r.status)) { live = false; liveTag.hidden = true; return null; }
    if (!r.ok || !r.body) return null;

    if (!(r.headers.get("content-type") || "").includes("event-stream")) {
      const data = await r.json();
      if (typeof data.reply !== "string") return null;
      onText(data.reply);
      return data.reply;
    }

    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = "", full = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n\n")) >= 0) {
        const block = buf.slice(0, i); buf = buf.slice(i + 2);
        const line = block.split("\n").find((l) => l.startsWith("data:"));
        if (!line) continue;
        let ev; try { ev = JSON.parse(line.slice(5)); } catch { continue; }
        if (ev.t) { full += ev.t; onText(ev.t); }
        if (ev.error && !full) return null;
      }
    }
    return full.trim() || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

/* ───────── ask ───────── */
let busy = false;
const send = async (text) => {
  text = text.trim();
  if (!text || busy) return;
  busy = true;
  chips.hidden = true;
  stopSpeaking();
  add("you", text);
  history.push({ role: "user", content: text });
  setState("Thinking…");
  root.classList.add("is-thinking");
  const li = add("bot");
  li.classList.add("is-typing");

  const speech = sentencer();
  let first = true;
  const onText = (t) => {
    if (first) { first = false; li.classList.remove("is-typing"); li.classList.add("is-streaming"); root.classList.remove("is-thinking"); setState("Answering…"); }
    li.textContent += t;
    speech.push(t);
    if (muted) startTalking();
    scroll();
  };

  let reply = await streamAnswer(li, onText);
  if (reply === null) {
    li.textContent = "";
    reply = localAnswer(text);
    root.classList.remove("is-thinking");
    li.classList.remove("is-typing");
    setState("Answering…");
    if (muted) startTalking();
    await typeOut(li, reply, (w) => speech.push(w));
  }
  speech.flush();
  li.classList.remove("is-streaming");
  history.push({ role: "assistant", content: reply });
  if (muted) stopTalking();
  await whenSpoken();
  setState(idleText);
  busy = false;
  if (voiceOn) listen();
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

/* ───────── voice chat: listen, answer aloud, listen again ───────── */
let voiceOn = false, rec = null;
const setVoice = (on) => {
  voiceOn = on;
  micBtn.setAttribute("aria-pressed", String(on));
  micBtn.setAttribute("aria-label", on ? "End voice chat" : "Start voice chat");
  root.classList.toggle("is-voice", on);
  voiceBar.hidden = !on;
  if (on) { setMute(false); listen(); }
  else { try { rec && rec.abort(); } catch {} root.classList.remove("is-listening"); setState(idleText); }
};
const listen = () => {
  if (!voiceOn || busy || !Recognition) return;
  stopSpeaking();
  rec = new Recognition();
  rec.lang = navigator.language || "en-US";
  rec.interimResults = true;
  rec.continuous = false;
  let heard = "";
  rec.onstart = () => { root.classList.add("is-listening"); setState("Listening…"); voiceText.textContent = "Listening…"; };
  rec.onresult = (e) => {
    heard = [...e.results].map((r) => r[0].transcript).join(" ");
    input.value = heard;
    voiceText.textContent = heard;
  };
  rec.onerror = (e) => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      setVoice(false);
      add("bot", "I can't hear you because the microphone is blocked. Allow it in your browser, or type your question instead.");
    }
  };
  rec.onend = () => {
    root.classList.remove("is-listening");
    if (!voiceOn) return;
    const q = heard.trim();
    input.value = "";
    if (q) { voiceText.textContent = "Thinking…"; send(q); }
    else setTimeout(listen, 300); // heard nothing: keep listening
  };
  try { rec.start(); } catch { /* already started */ }
};

if (!Recognition) {
  micBtn.disabled = true;
  micBtn.title = "Voice input isn't supported in this browser. Try Chrome, Edge or Safari.";
}
micBtn.addEventListener("click", () => setVoice(!voiceOn));
$("[data-voicestop]").addEventListener("click", () => setVoice(false));
muteBtn.addEventListener("click", () => setMute(!muted));
setMute(muted);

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
      const hello = `Hi, I'm the assistant on ${PROFILE.name}'s portfolio. Ask me anything, or tap the mic to talk.`;
      const li = add("bot");
      startTalking();
      typeOut(li, hello).then(() => setTimeout(stopTalking, 200));
    }
  } else {
    setVoice(false);
    stopSpeaking();
  }
};
launch.addEventListener("click", () => setOpen(panel.hidden));
$("[data-close]").addEventListener("click", () => { setOpen(false); launch.focus(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !panel.hidden) { setOpen(false); launch.focus(); }
});
