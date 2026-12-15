# Online status and footer update

Deploy the complete Netlify project (including `public`, `netlify`, `netlify.toml`, and `package.json`), not just the `public` folder. Netlify will install dependencies and run the build. Both the top-level project and the `hyperplay-arcade-games` project included in the original ZIP have been updated; deploy whichever project is connected to your site.

- Signed-in tabs renew server-side presence approximately once per minute, even when another tab is active. A user's status is online while any tab has a valid heartbeat; it expires 10 minutes after the last heartbeat. Returning to the site renews it immediately. A viewer with Find friends or Messages open refreshes roughly every 15 seconds.
- Logging out removes only that tab's heartbeat. The status privacy switch is respected across browsers. If the server cannot be reached, status is shown as unavailable rather than incorrectly claiming offline.
- The top-level project's private messages and typing indicators remain browser-local. The nested project's existing server-backed messaging has been retained; its typing indicators remain browser-local.
- The Netlify Blobs database receives periodic writes for online users. Deployments with large numbers of concurrent users may require a dedicated scalable presence service.
- Run `npm ci && npm test` to execute the included tests.
