# Netlify persistence update

## Deployment
Deploy this complete project to the same Netlify site that owns the existing `hyperplay-db` Blob store. Run `npm ci`, `npm test` and `npm run build` before deploying. Blobs must be enabled and available to the site's Functions. Do not replace the live Blob with the bundled seed; the seed is only used when the store has no database. A different Netlify site, context or deleted Blob may not contain the existing data. No change is applied to a deployed site until this project is deployed.

## What changed
- Each signed-in account contributes at most one player per catalog game. A user can change their one rating; the catalog displays the average and count of saved ratings. Dynamic catalog responses are no longer CDN cached; the open page refreshes approximately once a minute.
- Private messages are written to the shared Blob-backed SQLite database for both participants and retrieved with account credentials. The user directory includes public name, username and ID only. The inbox refreshes about every 15 seconds while visible. The database retains messages; the interface currently loads the most recent 1,000 per account. Existing browser-only messages remain in the account's local inbox and may sync as account state; they are not automatically delivered to another account or recoverable from a device on which they were never saved.
- Account-scoped browser state continues to sync through `account_local_state` and is debounced sooner. Browser storage remains a cache, and guest/session, presence and typing data remain device-local. Server-side wallet balances use the existing account implementation. If the network or Blob is unavailable, browser-cached changes are not a guarantee of server persistence; do not clear the browser before verifying sync.

## Important limitations before production
- This prototype uses the existing password-hash-as-credential scheme, plus some older API endpoints that lack robust authentication/authorization. That is not a substitute for secure, revocable sessions. Audit all account, balance, reward, transfer and admin flows before using real money, sensitive personal data or treating messages as strongly confidential. Messages are not end-to-end encrypted and are cached in the browser.
- Some existing features still use browser-only data or last-write-wins account snapshots. In particular, historical data present only on a user's browser cannot be retrieved from Netlify until that user signs in there and syncs. Cross-device edits made concurrently can overwrite each other. Existing local-only transfer/referral and presence paths require a separate server-side redesign. General chat retains the existing 5,000-message cap.
- The whole SQLite database is saved as one Blob with ETag retries. This is suitable only for modest workloads and should be load-tested; it is not an unlimited or backup solution. Configure backups, retention, monitoring and recovery separately. Netlify storage can be deleted or made unavailable; no implementation can promise unconditional permanent storage.

## Guest sessions (added)
- New routes: `POST /api/guest/session` (create or resume, returns saved guest progress), `POST /api/guest/state` (save), `POST /api/guest/end` (delete).
- New tables `guest_sessions` and `guest_state` are created automatically inside the existing Blob database; no new Netlify setting is needed. Deploy the whole project to the same site as before.
- `public/storage-bridge.js` restores missing guest keys at page start (waits at most 2.5 s) and uploads guest changes about 2 s after they happen. It pauses while an account is signed in and resumes after logout.
- Test: `npm test` now also runs `scripts/test-guest.mjs`. See `SECURITY-REVIEW.md` for the design review and the findings that remain open.
