# Writheon 1.5.0 — Third-party setup and integration status

## Current connected provider foundation
The included Cloudflare Worker is the Groq gateway foundation inherited from 1.4.0. It is not a full multi-provider backend. Follow the Groq-specific deployment steps in `THIRD_PARTY_SETUP_1.4.0.md` only if you intend to test that existing personal gateway.

## OpenAI provider
OpenAI is a required future provider in the Writheon architecture, but an OpenAI API integration is not implemented in this 1.5.0 release. ChatGPT subscriptions and OpenAI API billing are separate. Do not assume a ChatGPT subscription provides API access or free API usage.

## Security
Never put provider API keys in public GitHub files, HTML, browser-visible JavaScript or project backups. The existing Groq Worker is a starting point only; before any public deployment, implement authentication, per-user authorisation, quotas, abuse protection, logging and a security review.

## Deployment
The existing GitHub Pages website and address should be preserved. Frontend files and the Cloudflare Worker are deployed separately. Do not overwrite the live site until the full package has been tested and a rollback copy is available. This package has not been deployed to the user's live repository or Worker.

## Current limitation
No provider has been live-tested in this build. The current release has no OpenAI connection, no complete provider registry, no durable cloud task queue and no cross-device cloud project storage.
