# Sarmand Farhad — Portfolio

A fast, animated static portfolio with no dependencies and no build step. Open `index.html` to view it.

## Structure
- `index.html`: all page content (edit text here)
- `assets/css/style.css`: design (light and dark themes)
- `assets/js/theme.js`, `assets/js/main.js`: theme toggle, mobile menu, animations
- `assets/Sarmand-Farhad-CV.pdf`: the file behind the "Download CV" button (replace to update)
- `_headers` (Netlify / Cloudflare Pages), `vercel.json` (Vercel), `.htaccess` (Apache / cPanel): security headers

## Security
- No inline scripts or styles, so a strict Content-Security-Policy works (`script-src 'self'`)
- No third-party scripts or trackers. The only outside request is Google Fonts (CSS and font files only, allowed in the CSP)
- HSTS, `X-Frame-Options: DENY` / `frame-ancestors 'none'` (blocks clickjacking), `nosniff`, a strict Referrer-Policy, and a Permissions-Policy that turns off camera, microphone and location
- External links use `rel="noopener noreferrer"`
- No forms or back end to attack; contact goes through mailto, tel and WhatsApp
- Apache: directory listing is off, HTTPS is forced, and dotfiles are blocked

## Deploy (free)
- **Netlify**: drag this folder onto app.netlify.com/drop
- **Vercel**: `npx vercel` in this folder
- **Cloudflare Pages / GitHub Pages**: upload the folder (GitHub Pages ignores `_headers`; the meta CSP still applies)

After you deploy, check your headers at securityheaders.com.
