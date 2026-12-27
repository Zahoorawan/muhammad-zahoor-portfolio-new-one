/*
  Portfolio facts — one place for the chatbot (browser and server) to read from.
  Keep this in step with index.html. Leave a field empty ("" or []) until you
  have the real detail: the assistant is told never to invent anything.
*/
export const PROFILE = {
  name: "Muhammad Zahoor",
  firstName: "Muhammad",
  role: "AI & Generative AI Engineer",

  // From LinkedIn, still to fill in
  about: "",
  location: "",
  openTo: "",
  email: "",

  links: {
    linkedin: "https://www.linkedin.com/in/muhammad-zahoor-ai/",
    github: "https://github.com/Zahoorawan",
  },

  // { title, what, year, link }
  projects: [],
  // { role, company, when, note }
  experience: [],
  // { title, school, when }
  education: [],
  // plain strings
  skills: [],

  site: {
    built: "Hand-built with plain HTML, CSS and JavaScript, no framework or template.",
    design:
      "An all-light, editorial design: white and off-white sections, near-black text and one slate-blue accent, set in Fraunces, Schibsted Grotesk and JetBrains Mono.",
    ideas: [
      "The name in the hero starts as random characters and settles letter by letter, the way a diffusion model turns noise into an image.",
      "Behind the hero, a field of points drifts like noise and snaps into order around the cursor.",
      "The toolkit shows skills the way an AI tokenizer shows text, as coloured tokens with ids.",
    ],
  },
};
