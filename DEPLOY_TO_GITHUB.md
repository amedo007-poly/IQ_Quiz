DEPLOYING THIS VITE + REACT APP TO GITHUB (GitHub Pages)

This document shows the exact PowerShell commands and steps to publish your project so anyone can use it via a URL (https://<your-username>.github.io/<repo-name>/). It assumes you have Git and Node.js/npm installed and a GitHub account.

1) Quick checklist (what you need locally)
- Node.js and npm
- git CLI
- A GitHub account
- This project contains a working `package.json` with a `build` script (it does: `vite build`).

2) Prepare the project (only needed once)
# From project root
# Install deps (if you haven't already)
npm install

3) Create a new GitHub repository and push your code
- On GitHub: create a new repository named e.g. `iq-quiz` (public)
- Locally (PowerShell commands):

# Initialize git (if not already initialized)
git init; git add .; git commit -m "initial commit"
# Add remote and push (replace <your-username> and <repo-name>)
git remote add origin https://github.com/<your-username>/<repo-name>.git; git branch -M main; git push -u origin main

4) Build the production files

# Run the Vite build command
npm run build

This produces a `dist` folder ready for static hosting.

5) Deploy to GitHub Pages (recommended, using the `gh-pages` branch method)

Option A — Using the `gh-pages` package (single-command):
- Install gh-pages as a dev dependency:

npm install --save-dev gh-pages

- Add these scripts to your `package.json` (edit manually or run the commands below to update):

"predeploy": "npm run build",
"deploy": "gh-pages -d dist"

- Then deploy:

npm run deploy

After this, your site will be available at: https://<your-username>.github.io/<repo-name>/

Option B — Manual push to `gh-pages` branch (no extra package):

# Make sure `dist` exists
npm run build
# Switch to a temporary branch, commit dist contents, and push to gh-pages
git checkout --orphan gh-pages
git --work-tree dist add --all
git --work-tree dist commit -m "Deploy to gh-pages"
git push origin gh-pages --force
# Return to main branch
git checkout -f main

6) Set GitHub Pages repo settings (if needed)
- On GitHub > Settings > Pages, ensure source is set to the `gh-pages` branch (or `main`/`gh-pages` depending on method). The URL will appear there.

7) Alternative (recommended for easier CI) — Use GitHub Actions or Vercel/Netlify
- Vercel: import the repo on vercel.com, it will build and provide a URL (good for previews and custom domains).
- Netlify: connect the repo and set build command `npm run build` and publish directory `dist`.
- GitHub Actions: use the `actions/configure-pages` + `actions/upload-pages-artifact` + `actions/deploy-pages` workflow (I can add a ready-to-use workflow file if you want).

8) Troubleshooting & tips
- If your app uses client-side routing (React Router), you must configure redirects on GitHub Pages. This app is SPA with no router, so `index.html` in `dist` should load fine.
- If the site doesn't show immediately, wait a minute; GitHub Pages can take ~1 minute to propagate.
- To use a custom domain, configure DNS and set the custom domain in GitHub Pages settings.

9) Example full PowerShell session (replace placeholder values)

# 1) Install dependencies
npm install

# 2) Build
npm run build

# 3) Deploy via gh-pages package
npm install --save-dev gh-pages
# Add `predeploy` and `deploy` scripts manually, then:
npm run deploy

10) Want me to automate adding `gh-pages` and scripts to package.json and commit/push? I can do that for you if you give the GitHub repo URL and confirm you want me to modify files and run the deploy commands.


---

If you want a GitHub Actions workflow file instead (auto-deploy on push to `main`), tell me and I will add `.github/workflows/pages.yml` with an automatic deploy flow.