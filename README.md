# Muhammad Zahoor — portfolio

Personal portfolio of Muhammad Zahoor, AI & Generative AI Engineer.

Plain HTML, CSS and JavaScript with no build step, plus one small serverless function for the chat assistant.

## The idea

- **The name denoises.** On load, the name in the hero starts as random characters and settles letter by letter, the way a diffusion model turns noise into an image. A small "sampling · step 000/050" counter runs alongside it.
- **A latent field.** Behind the hero, a grid of points drifts like noise and snaps into order around the cursor.
- **Skills as tokens.** The toolkit is drawn the way a tokenizer shows text: each skill is a coloured token with an id on hover.
- All light: white and soft off-white sections, near-black text, soft gray secondary text and one quiet slate-blue accent. Type is Fraunces (display), Schibsted Grotesk (text) and JetBrains Mono (numbers), with the name in Urdu Nastaliq as a quiet detail.
- **A talking assistant.** A chat window in the corner answers visitors' questions about Muhammad and the site. Its drawn avatar blinks, and its mouth moves while it speaks the answer aloud (with a mute button).
- Extra motion: a cursor ring that grows over anything you can press, the hero name drifting away as you scroll, rules that draw in under each role.
- Full keyboard support, and every animation turns off for people who set "reduce motion".

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## The chat assistant

- `chat.js` draws the chat window and the avatar, speaks answers with the browser's built-in voice, and animates the mouth while it talks.
- `api/chat.js` is the brain: a serverless function that sends the conversation to Claude with a prompt built from `profile.js`. It is told to answer anything, put Muhammad and the site first, and never invent facts about him.
- Without the function (GitHub Pages, opening the file locally, or before a key is set) the assistant still works: it answers common questions from `profile.js` on its own, but it can't answer general questions.

To switch on full AI answers:

1. Deploy on **Vercel** (import this repo, no settings needed). GitHub Pages can't run the function.
2. Create an API key in the Claude Console (https://platform.claude.com).
3. In the Vercel project, open **Settings → Environment Variables**, add `ANTHROPIC_API_KEY` with the key, and redeploy.

Optional: `CHAT_MODEL` picks the model (default `claude-opus-5-6`, which needs your Console organization on 30-day data retention; under zero data retention set `claude-opus-5-5`). Replies are kept short and the function allows about 20 messages a minute per visitor. Every answer is billed to your Console account.

To try it locally with the function: `npx vercel dev` with `ANTHROPIC_API_KEY` set in your shell.

## Fill in your details

Everything still waiting for real content has `class="fill"` and shows a dashed underline. Search `index.html` for `fill`, replace the text, and remove the class.

- **About:** the paragraph under "The short version", plus "Based in" and "Open to".
- **Work:** one `<li class="work__item">` per project. Put the project link in `href`. `data-seed` changes its generative preview.
- **Path:** one `<li class="path__row">` per role or degree.
- **Toolkit:** one `<li>` per skill. `data-group` picks the colour: `genai`, `ml`, `lang`, `data` or `ship`.
- **Contact:** your email in the `mailto:` link.
- **Assistant:** put the same details in `profile.js`, so the chatbot knows them too.

## Deploy on GitHub Pages (free, without AI answers)

1. In the repo on GitHub, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
3. The site goes live at `https://zahoorawan.github.io/muhammad-zahoor-portfolio-new-one/` within a minute or two.

On Vercel the whole site works, chat function included (see above).

If you move it to your own domain, update the `canonical` and `og:url` addresses at the top of `index.html`.
