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

- **Live chat:** answers stream in word by word as they are written, like Claude or ChatGPT, and are read aloud sentence by sentence while the avatar's mouth moves.
- **Voice chat:** tap the mic to talk. It listens, answers out loud, then listens again, until you tap End voice chat. This uses the browser's own speech recognition (Chrome, Edge and Safari; Firefox can type only).
- `chat.js` draws the chat and the avatar. `profile.js` holds the facts it may use. `api/chat.js` is the serverless function that asks Claude and streams the reply back. The API key stays on the server.
- Until live answers are switched on, it answers common questions from `profile.js` by itself, and voice chat still works with those answers.

### Switching on live answers (about 10 minutes)

1. **Get an API key:** sign up at https://platform.claude.com, add a payment method or credits, and create an API key. With the default model an answer costs about one US cent.
2. **Deploy the function on Vercel (free plan):** sign in at https://vercel.com with your GitHub account, choose Add New, then Project, import this repo and press Deploy. No settings are needed.
3. **Add the key:** in the Vercel project, open Settings, then Environment Variables, add `ANTHROPIC_API_KEY` with your key, and redeploy.
4. **Point the GitHub Pages site at it:** in `site-config.js`, set `CHAT_ENDPOINT` to your Vercel address plus `/api/chat`, for example `https://muhammad-zahoor-portfolio-new-one.vercel.app/api/chat`, and commit.

The copy on Vercel works live straight away. The GitHub Pages copy works live after step 4.

Options on Vercel: `CHAT_MODEL` picks the model (default `claude-opus-5-6`, which needs your Console organization on 30-day data retention; `claude-haiku-5-5` is much cheaper, at a small fraction of a cent per answer). `ALLOWED_ORIGINS` lists the sites allowed to call the function (default `https://zahoorawan.github.io`). The function allows about 20 messages a minute per visitor, and you can set a monthly spend limit in the Claude Console.

## Updating your details

The content comes from Muhammad's LinkedIn profile (December 2026): About, projects, education and skills, plus his profile photo in `assets/zahoor.jpg`.

- **Page text:** edit `index.html` (About, Selected work, Path so far, Toolkit, Contact).
- **Chatbot:** edit `profile.js` with the same facts, so the assistant knows them too.
- **Skills:** one `<li>` per skill in the Toolkit. `data-group` picks the colour: `genai`, `ml`, `lang`, `data` or `ship`.
- **Projects:** one `<li class="work__item">` each, linking to its GitHub repo. `data-seed` changes its generative preview.

## Deploy on GitHub Pages (free)

1. In the repo on GitHub, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
3. The site goes live at `https://zahoorawan.github.io/muhammad-zahoor-portfolio-new-one/` within a minute or two.

GitHub Pages serves the site but can't run the chat function, so for live answers it calls your Vercel copy (step 4 above).

If you move it to your own domain, update the `canonical` and `og:url` addresses at the top of `index.html`.

## Updating the live site

Browsers keep the old CSS and JavaScript for a while. After changing `styles.css`, `main.js`, `chat.js`, `profile.js` or `site-config.js`, bump the `?v=` number where they're loaded (in `index.html`, and the two imports at the top of `chat.js`).
