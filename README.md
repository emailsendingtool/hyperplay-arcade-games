# HyperPlay Arcade – Netlify version

Live domain: **https://hyperplay-arcade-games.netlify.app/**

Poora project ab sirf Netlify par chalta hai (koi alag server / MySQL / SQLite file nahi):

| Kaam | Kahan hota hai |
|---|---|
| Website (HTML/CSS/JS/images) | Netlify CDN (`public/`) |
| Login, register, wallet, requests, chat, admin | Netlify Function `netlify/functions/api.mjs` |
| SEO pages (title, description, logo, sitemap) | Netlify Function `netlify/functions/seo.mjs` (CDN cache ke saath) |
| Database (users, games, requests, audit…) | **Netlify Blobs** – ek compressed (gzip) file, abhi sirf ~15 KB |

## Deploy karne ke steps (sirf ek baar)

1. Is folder ko **PRIVATE** GitHub repository mein push karein (public mat rakhein – `netlify/seed/seed-db.cjs` mein aapke purane user ka data hai).
2. Netlify → *Add new site → Import from Git* → repo select karein. Settings khud `netlify.toml` se aa jayengi (build command `node scripts/build.mjs`, publish `public`).
3. Site settings → *Environment variables* mein ye 3 add karein:
   - `ADMIN_USERNAME` = admin ka username
   - `ADMIN_PASSWORD` = lamba private password (purani `.env` wala ya naya)
   - `SESSION_SECRET` = koi bhi 40+ random characters
   - (optional) `PUBLIC_SITE_URL` = `https://hyperplay-arcade-games.netlify.app`
4. Deploy karein. Pehli request par purana database (users, games, requests, sab kuch) khud Netlify Blobs mein import ho jata hai.
5. Seed file mein private historical user data hai; repo private rakhein. Blob backup aur migration confirm hone ke baad, seed file delete na karein (import ko iski zaroorat hai); iski content `module.exports = "";` se replace kar sakte hain. Pehle backup lein; fresh site par isse purana data import nahi hoga.
6. Admin panel: `https://hyperplay-arcade-games.netlify.app/admin-world`
7. Google Search Console mein site add karein → `https://hyperplay-arcade-games.netlify.app/sitemap.xml` submit karein.

## Usage / space kam kaise rakha

- Database ek gzip file hai (~15 KB). Har user ~2–3 KB leta hai, yani hazaron users bhi kai saal chalenge.
- Public catalog aur sab SEO pages Netlify CDN par cache hote hain → wapas aane wale visitors ke liye function run nahi hota.
- Pehle har device ka poora browser snapshot server par jata tha (sabse bada bojh) – ab band hai.
- Account sync ab sirf tab hota hai jab data sach mein badla ho (30 sec batch), presence/typing server par nahi jata.
- Background checks 15 sec → 2 min, chat 2.5 sec → 8 sec, aur tab hidden ho to band.
- Read-only requests database par kuch write nahi karti.

## Local test

```
npm install
npm test
```

## Email verification and Gmail API setup

New registrations require a valid email and a six-digit code. The code expires after 5 minutes, can be used once, and is locked after five incorrect attempts. The verification screen allows a new code after expiry; hourly server-side limits also apply. Going back to registration or refreshing the page starts a new attempt. Existing users remain available; this does not retroactively verify them. Email changes are disabled until a separate verified change flow is implemented.

1. Set `SESSION_SECRET` to a long, random, stable secret of at least 32 characters in Netlify. Set `PUBLIC_SITE_URL` to the exact HTTPS site origin. Changing the secret invalidates admin sessions, active codes and stored Gmail credentials; reconnect Gmail afterward. Restrict administrator and Netlify Blob access, and back up the database.
2. In Google Cloud, enable the Gmail API. Configure the OAuth consent screen and add your Gmail account as a test user while the app is in Testing. Create an OAuth **Web application** client and add `https://hyperplay-arcade-games.netlify.app/admin.html` (or your own `PUBLIC_SITE_URL` followed by `/admin.html`) as an authorized redirect URI. Configure authorized domains and consent branding as Google requires. For wider use Google may require app verification; Testing refresh tokens can expire. This is Gmail API OAuth, not SMTP.
3. Deploy the updated project to the existing Netlify site, sign in at `/admin-world`, open **Email / Gmail**, enter the complete sender email, OAuth client ID and client secret, and choose **Save and connect Google**. Sign in as that same Google account and approve access. The status will say Connected only after authorization. The secret and refresh token are encrypted at rest using `SESSION_SECRET`; do not commit credentials or share them in chat. If a credential was exposed, rotate it in Google Cloud and reconnect.
4. Test signup with a real mailbox, check spam, test wrong/expired codes and resend, and confirm the user appears in admin only after verification. If delivery fails, verify the Cloud setup, sender identity, Google consent, quotas and Netlify function logs; reconnect if permission was revoked. Live delivery requires a real deployment and account consent.

**Security limitations:** The original project has client-controlled account/session and wallet flows outside signup (including account balance and some account endpoints). OTP verification does not make those flows secure for real money or sensitive data. Have them redesigned and security-reviewed before production use. Browser-only legacy accounts that were never registered on the server can no longer be imported through account sync; contact the administrator for a safe migration.

## Account updates / zaroori deployment notes

- Naye verified accounts ko registration par **100 sample diamonds** milte hain; existing users ke balances change nahi hote. Balance server ke Netlify Blobs database mein hai aur login par wapas load hota hai. Backups aur Netlify Blobs availability zaroori hain; no service can promise permanent storage.
- Signup usernames: 3–20 lowercase English letters or numbers only. Purane usernames par koi migration nahi.
- Password reset sign-in screen par hai. Har reset code signup ke 6-digit OTP se alag `R` format ka hai, 5 minutes mein expire hota hai, aur ek dafa use hota hai. Request aur attempts limited hain. Gmail OAuth connect hona chahiye (admin panel mein); support.hyperplay.arcade@gmail.com ko sender banane ke liye usi Google account ko authorize karein. Support email link alag hai; existing support form admin inbox mein save hota hai, email nahi bhejta.
- SEO pages existing server-side meta tags, favicon, logo schema, sitemap aur dynamic game image link use karti hain. Deploy ke baad Google Search Console mein sitemap submit karein. Google indexing, title, favicon aur rank ki guarantee nahi; social networks apni cache aur preview rules use karte hain.
- **Security warning:** this is an existing demo prototype, not a secure production wallet or cash-out system. Some account/game APIs still trust client-supplied user IDs or balances, and browser-side password hashes act as credentials. Do not use for real money or valuable assets without a full security redesign, authenticated sessions, server-authoritative transactions, audit and backups.

### Branded account emails

Signup verification and password reset use responsive HTML and a matching plain-text alternative, generated by `netlify/lib/auth-email.cjs`. Open `email-preview/verification.html` and `email-preview/password-reset.html` for sample previews (the codes there are not real). The sender remains the authorized Gmail account; deploy and test with real mailboxes. See `email-preview/README.md` for SVG compatibility, DNS authentication and deliverability checks. Inbox placement is determined by receiving providers and cannot be guaranteed by a template.
