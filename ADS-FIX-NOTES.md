# Ad integration update

- Banner tags run in separate `srcdoc` frames. Each size has its own `atOptions`, and parser-inserted scripts can use `document.write` without replacing the main application page. Visible slots are loaded once; no artificial refresh or clicks are generated.
- Native banner container now appears before its async script, preventing the script from executing before the container exists. Popunder and all supplied placement IDs remain in place.
- Public SPA views have common placements, with an additional 320x50 placement in the game overlay; the separate sitemap and 404 pages also have ad code. Admin pages are excluded. The 160x300 slot remains hidden on narrow screens to fit mobile layouts.
- The game overlay ad is outside the externally hosted game, not inside the game provider's iframe or a game opened in another tab. A provider's own fullscreen mode may hide the surrounding page and its ads.
- Google Tag Manager / Search Console code was left unchanged. `scripts/build.mjs` rebuilds the SEO function's embedded shell and sitemap template.

## Before and after deploying

1. Deploy the full project to Netlify with the existing build settings (`node scripts/build.mjs`, publish `public`). Check the deployed page after the CDN has updated.
2. Confirm each site and ad unit is approved and active in Adsterra, and verify the placement's iframe implementation is accepted by Adsterra. Check fill rates, policy requirements, traffic quality, and the dashboard. Ad blockers, consent/privacy requirements, geography, inventory and in-app browser restrictions can prevent ads or popunders from appearing; impressions and revenue are not guaranteed. Never click your own ads.
3. Test home, a game page, the game overlay, the sitemap and admin on desktop and mobile, including actual social-app visits. Look for blocked requests or iframe restrictions in browser developer tools and contact Adsterra if creatives do not serve. Configure any legally required consent before ad loading for relevant visitors.

Local verification used mocked network ad scripts (including `document.write`) in desktop and simulated Instagram user agents, not live ads or real social-app devices. The existing `npm test` suite could not run in the provided environment because project dependencies were not installed. Install the project dependencies and run it in the deployment/development environment.
