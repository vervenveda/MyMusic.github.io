# My Music

**My Music** is the independent release and listening home connected to **Verve N Veda → The Refrain → Ditty**. It is also being designed to grow into a **community platform where independent artists can create their own accounts, publish original music and music videos, and share their work**. Sign-up and shared publishing are future milestones, not currently available.

## Entrances

- **`index.html`** — canonical public front door, inspired by The Refrain's midnight/cosmic-blue design.
- **`library/index.html`** — public, read-only browsing of a published catalog; currently intentionally empty. Publishing has **not** been commissioned.
- **`artists/index.html`** — public artist directory and profile detail view. Reads an intentionally empty published-only artist manifest until genuine profiles have been approved.
- **`owner/index.html`** — public explanation of the planned owner/artist publishing studio. **Not a login, not an administration endpoint**.
- **`my_music_v2.html`** — original preserved **local-first blueprint/prototype**, deliberately *not* the production landing. This legacy file still contains browser-local management controls and is **not authenticated**. Anyone with its public URL can open it and manage only their own browser's local data. Do not use it to manage production releases.

## Repository topology

```text
index.html                        # public music house front door
assets/my-music-front-door.css    # shared cosmic skin
assets/public-catalog.js         # read-only public collection rendering
assets/public-artists.js         # published-only artist profile renderer
catalog/public-releases.json     # published records only; empty until commissioned
catalog/public-artists.json      # published artist profiles only; currently empty
artists/index.html               # public artist discovery and biography view
library/index.html               # listener experience
owner/index.html                 # owner-studio commissioning status (no credentials)
my_music_v2.html                 # preserved original local-first blueprint
docs/architecture.md             # trust boundaries, future self-hosted service
docs/community-platform-roadmap.md # multi-artist accounts, ownership and moderation roadmap
tests/my-music-front-door.test.mjs # structural safety and regression test
```

## Public vs owner boundary

The public website is served by GitHub Pages and is not a security boundary. **Never place passwords, API keys, private masters, raw uploads, unpublished metadata or private owner endpoints in this repository.** Only approved **published** metadata and publicly deliverable media links may be included in `catalog/public-releases.json`. The front end checks `status: "published"`, but this check is for *presentation*, not authorization: a future server must filter unpublished records before returning any response.

Owner and future independent-artist publishing, upload storage, moderation and analytics need a self-hosted, server-authenticated service. Each artist must control only their own catalog. The project must not claim to support live owner sign-in, shared engagement or server uploads until those services are deployed and verified.

## Current milestones

1. MM-01: canonical Refrain-family front door; separate public browsing and owner-studio status; preserve local blueprint.
2. MM-02: public album/track/playlist/video experience and accessible media player; server-published metadata.
3. MM-03: private catalog API and owner roles, draft/published/archived workflow.
4. MM-04: self-hosted media storage, signed or authorized uploads, backups and recovery.
5. MM-05+: multi-artist signup/permissions, media processing, independent artist pages, moderated shared comments/likes, abuse prevention and privacy-aware analytics. See [the community roadmap](docs/community-platform-roadmap.md) for the staged plan.

## Run local checks

```sh
node tests/my-music-front-door.test.mjs
```

The public library uses `fetch()` to load its JSON; test it through a local static HTTP server or deployed GitHub Pages rather than opening HTML with `file://`.

## Creative pipeline

The Refrain is the music house; Ditty is the studio where music is created and edited; My Music is the release/publishing destination. Original projects stay separate from public masters and downloadable publication assets. Local prototype backups should be retained independently during later migration.

The shared Verve N Veda tickers, header, translator, toolbars and support card remain supplied by canonical shared scripts. Do not create competing UI engines in this repository.
