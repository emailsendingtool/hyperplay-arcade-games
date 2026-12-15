# Guest wallet and session security review

Reviewed from the code in this project (not a penetration test). Status: **FIXED** = changed in this update, **OPEN** = reported, not changed.

## Guest progress and guest wallet (new, FIXED)
- Guest progress is now kept in Netlify Blobs (inside the `hyperplay-db` SQLite blob) under an opaque 256-bit token held in an `HttpOnly; Secure; SameSite=Lax; Path=/api/guest` cookie. Only the SHA-256 hash of the token is stored.
- A guest session has no identity and no privileges. It is refused by every account, wallet, chat, message and admin route (tested).
- Only allow-listed guest keys are accepted (`kikabet-*:guest`, `kikabet_*_guest` and the legacy guest wallet key). Anything that looks like a credential (hash, salt, token, session, OTP, user list) is rejected. The browser never uploads `kikabet-demo-users-v1` or `kikabet-demo-session-v1`.
- Limits: 60 keys, 100 KB per value, 512 KB per guest, 30-day sliding lifetime, 20 new sessions per IP per hour, 5,000 active sessions, same-origin check, expired sessions purged automatically.
- The guest wallet is a demo balance: validated as a bounded number only, never convertible to value by the server. Guests have no way to reach purchase or withdrawal routes.
- Local data on a device always wins; the server only restores keys the browser lost (cleared storage). Guest progress is per browser: clearing cookies as well, or using another browser, starts a new guest.

## Temporary login information (NOT stored, by design)
Login info (password hash/salt, the `kikabet-demo-session-v1` id, OTP codes) must not go into a client-writable guest store. A value the browser can set is not proof of identity. Sign-in sessions need a separate server-issued, revocable session (see findings 1 and 2).

## Fixed in the second pass
- **#3 purchases and withdrawals** now require the account credentials (constant-time comparison). A bare user id is refused (401).
- **#4 records** is now `POST /api/account/records` with credentials. The old unauthenticated `GET ?id=` returns 405.
- **#6 daily reward** now rejects a client date more than one calendar day away from the server's UTC date (time zones span -12h to +14h).
- Correction: an earlier note said sign-in lockout counters live in function memory. They are already stored in the database (`DbMap`), so that item was wrong and is removed.

## Findings that remain OPEN (most serious first)
1. **Password hash is the login credential.** The browser derives a PBKDF2 hash, keeps it in `localStorage`, and sends `passwordSalt` + `passwordHash` with each request. Anyone who copies it (XSS, shared device, backup) can act as the user without the password, and it cannot be revoked except by changing the password. Fix: server-issued opaque session cookies (HttpOnly, rotating, revocable), same design as the guest cookie.
2. **`POST /api/account/balance` lets a signed-in client set its own diamond balance** (up to 1,000,000,000,000). Withdrawals pay out of that balance, but each withdrawal is a pending request that an admin must approve. Until balances change only through server-side game/reward logic, review every withdrawal manually.
3. Game-stay and daily-reward routes identify the player by a client-supplied `accountKey` (for example `account:<email>`), with no credentials.
4. The whole database is one Blob with optimistic locking. Fine for modest traffic; add backups and a load test before launch.
