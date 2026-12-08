# Jia's Sweets website

Built and hosted by Island Pixel Studios.

- `docs/` – the published website. GitHub Pages: branch `main`, folder `/docs`. Cloudflare Pages later: build output directory `docs`, no build command.
- `tools/build.py` – generates every page in `docs/`. Edit content here, then run `python3 tools/build.py`.
  - Bump `VER` after any CSS/JS change so phones load the new files.
  - `NOINDEX = True` hides the site from search engines until launch. Set to `False` at launch and rebuild.
- Contact form: replace `WEB3FORMS_KEY_AT_LAUNCH` in `tools/build.py` with the Web3Forms access key at launch.
- Images in `docs/images/` are Jia's own product photos. Pink dashed "Jia's words go here" boxes mark text she still needs to supply.

## Launch security checklist (from the Dec 8, 2026 security audit)

Do all of these when Jia's site goes live:

1. **Domain:** jiassweets.com currently shows a GoDaddy "parked" page. Confirm Jia owns it in her GoDaddy account, turn on 2-step sign-in and the domain transfer lock, then point it at the site.
2. **Hosting:** move from GitHub Pages to Cloudflare Pages (build output `docs`, no build command). GitHub Pages can't send security headers.
3. **Security headers:** add `docs/_headers` (same approach as Study Buddy J): HSTS, X-Content-Type-Options, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy and a Content-Security-Policy allowing only: self, fonts.googleapis.com / fonts.gstatic.com, docs.google.com (product sheet CSV), drive.google.com + *.googleusercontent.com (product photos), api.web3forms.com. Check the browser console for CSP errors after deploy.
4. **Contact form:** add maxlength to name (100), email (254), phone (30) and message (2000).
5. **Old demo:** archive or delete the separate `jstern-boop/jiassweets` repo (still live at jstern-boop.github.io/jiassweets).
6. **Product sheet:** keep it "Anyone with the link: Viewer" (never Editor) and put nothing private in it.
7. **Search engines:** set `NOINDEX = False` in tools/build.py, rebuild, and open robots.txt.
