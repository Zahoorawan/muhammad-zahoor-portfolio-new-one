# Muhammad Zahoor — portfolio

Personal portfolio of Muhammad Zahoor, AI & Generative AI Engineer.

Plain HTML, CSS and JavaScript. No build step, no dependencies, so it loads fast and deploys anywhere.

## The idea

- **The name denoises.** On load, the name in the hero starts as random characters and settles letter by letter, the way a diffusion model turns noise into an image. A small "sampling · step 000/050" counter runs alongside it.
- **A latent field.** Behind the hero, a grid of points drifts like noise and snaps into order around the cursor.
- **Skills as tokens.** The toolkit is drawn the way a tokenizer shows text: each skill is a coloured token with an id on hover.
- All light: white and soft off-white sections, near-black text, soft gray secondary text and one quiet slate-blue accent. Type is Fraunces (display), Schibsted Grotesk (text) and JetBrains Mono (numbers), with the name in Urdu Nastaliq as a quiet detail.
- Full keyboard support, and every animation turns off for people who set "reduce motion".

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Fill in your details

Everything still waiting for real content has `class="fill"` and shows a dashed underline. Search `index.html` for `fill`, replace the text, and remove the class.

- **About:** the paragraph under "The short version", plus "Based in" and "Open to".
- **Work:** one `<li class="work__item">` per project. Put the project link in `href`. `data-seed` changes its generative preview.
- **Path:** one `<li class="path__row">` per role or degree.
- **Toolkit:** one `<li>` per skill. `data-group` picks the colour: `genai`, `ml`, `lang`, `data` or `ship`.
- **Contact:** your email in the `mailto:` link.

## Deploy on GitHub Pages (free)

1. In the repo on GitHub, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
3. The site goes live at `https://zahoorawan.github.io/muhammad-zahoor-portfolio-new-one/` within a minute or two.

It also works on Vercel or Netlify with no settings: import the repo and deploy.

If you move it to your own domain, update the `canonical` and `og:url` addresses at the top of `index.html`.
