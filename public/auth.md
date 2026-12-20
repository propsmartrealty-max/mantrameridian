# Auth.md

# Agent Authentication & Access Guide — Mantra Meridian Riverside

> Official authentication and public API access guide for AI agents, crawlers, and integration clients interacting with `https://mantrameridianriverside.com`.

## Public Read-Only Endpoints (No Auth Required)
- `GET /.well-known/api-catalog` (`application/linkset+json`)
- `GET /api/openapi.json` (`application/openapi+json`)
- `GET /api/property-status` (`application/json`) — Live project availability, carpet areas, indicative pricing, and MahaRERA (`P52100045688`) status.
- `GET /api/oembed.json` (`application/json+oembed`)
- `GET /llms.txt` and `GET /llms-full.txt` (`text/plain`)
- Any HTML route with `Accept: text/markdown` returns clean Markdown (`text/markdown; charset=utf-8`).

## OAuth 2.0 / OIDC Discovery
- OIDC Metadata: `https://mantrameridianriverside.com/.well-known/openid-configuration`
- OAuth 2.0 Metadata: `https://mantrameridianriverside.com/.well-known/oauth-authorization-server`
- Protected Resource Metadata: `https://mantrameridianriverside.com/.well-known/oauth-protected-resource`

## Lead / Presentation Submission (`POST /api/enquiry`)
- Accepts `application/json` payloads (`name`, `phone`, `email`, `configuration`, `intent`).
- Protected by Cloudflare Edge WAF and rate limiting.
