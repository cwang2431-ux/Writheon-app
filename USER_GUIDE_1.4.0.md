# Writheon 1.4.0 — User Guide Addendum

## Dashboard workflow tracker
The tracker reads saved project outputs and identifies the next incomplete stage. It does not mark a department complete merely because the user opened it. Select **Open next stage** to navigate to the next stage. The tracker is an aid; it is not a full production orchestration engine.

## WQAC baseline
Open **WQAC · Quality Assurance & Control** and run the baseline inspection. It records structural findings in the shared project core. Critical findings are marked blocked; major findings require review; informational findings identify checks that remain outside the current engine. The export handover button is held when critical or major baseline findings remain.

A baseline-passed result is not a claim that a manuscript is error-free, fact-checked, original, legally compliant, mathematically validated, accessible, or accepted by KDP/a printer. Those checks are not fully implemented in this release.

## Secure Groq gateway
1. Create a Groq API key in GroqCloud.
2. Deploy `cloudflare-groq-gateway/worker.js` as a Cloudflare Worker.
3. Add encrypted secrets `GROQ_API_KEY` and `WRITHEON_GATEWAY_TOKEN`.
4. Set `ALLOWED_ORIGINS` to the exact HTTPS origin where Writheon is hosted.
5. In Writheon Settings & AI, select **Secure gateway**, paste the Worker base URL and the same gateway token, save, then run the connection test.
6. Keep the Groq key field empty in secure mode.

The access token is a personal-use safeguard. It is stored in this browser and is not a public user-login system. Do not distribute a shared personal gateway to public users.

## Direct Groq mode
Direct mode is retained for personal testing only. It stores the Groq key in local browser storage and exposes it to browser inspection. Secure gateway mode is recommended.

## Project storage and backups
Projects remain in the browser's local storage on this device. Hosting the site does not add cloud sync. Export a backup regularly. Writheon removes both the direct Groq key and personal gateway token from project backup exports.

## Third-party status
- Groq: secure gateway source included; account setup, deployment and live tests are user steps.
- Cloudflare Workers: gateway hosting target; free-tier quotas apply.
- GitHub Pages: optional static HTTPS hosting.
- Device speech: browser/operating-system voice support.
- ChatGPT artwork: save the generated image and import it manually in Cover Studio.
- Email and local printers: manual handover only in this release.
- KDP: no automatic submission and no certified production package in this release.

For full deployment and troubleshooting steps, read `THIRD_PARTY_SETUP.md`.

## User Guide voice controls
The Guide panel now has its own voice selector, automatic department announcements toggle, mute toggle, volume control (when the browser speech engine supports volume), pause/resume and stop controls. Use **Save guide settings** to persist voice, volume and announcement preferences on this device. These preferences are separate from the Book Narration voice preference. Device/browser support can vary; written guidance remains available if speech is unavailable.

## Publishing destination profile
At the start of Prompt-to-Publishing, select a destination (Amazon KDP, another platform, independent/local print shop, or undecided), the intended output format, trim, paper/colour, bleed and binding. These values are saved in the project profile. For an independent/local printer, enter the printer/shop name, email and the shop's actual specifications at Export & Publish. The profile is saved but does not yet drive a certified print-PDF/full-wrap generator in this release.
