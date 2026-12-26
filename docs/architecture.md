# My Music — architecture blueprint and commissioning boundaries

## User experiences

**Public visitor (GitHub Pages):** artist profile, biography, albums, singles, playlists, music videos, search, playback, shareable links, and eventually shared likes/comments/counts. A public visitor cannot write the catalog or alter owner settings. GitHub Pages itself has no access-control capability.

**Owner (private self-hosted service, future):** authenticated studio for media uploads, metadata edits, release order, playlist organization, artwork/watermarks, genre/year/mood/tags, draft/published/archived states, comments moderation and analytics. Authorization **must** be enforced on every server endpoint. Owner navigation must never be treated as security.

**Publishing/catalog layer (future):** service validates and writes metadata; stores private originals separately from public delivery renditions; publishes only vetted, marked-public manifests to the public site or read-only API.

## Current code status

- `my_music_v2.html` is the original, unmodified **local-first prototype**. It stores full media Data URLs, profiles and engagement in per-browser IndexedDB and opens the so-called owner view using a client-side Boolean. This is a development reference, **not authenticated or synchronized**.
- `index.html` is a distinct Refrain-family landing page. It does not incorporate the prototype's client-side owner studio.
- `library/index.html` plus `assets/public-catalog.js` browse `catalog/public-releases.json`. The manifest currently contains no records. The adapter accepts only `status=published` and sanitized HTTPS media/artwork URLs; it writes no catalog data. A release hash supports linking to a public item on the same page. Native browser playback is offered when publicly published media links exist.
- `owner/index.html` is a non-authenticated *status/plan* page with no edit form, API credentials or upload tools.

## Publication record contract (preview)

Example record for future **published-only** export (not added to live catalog):

```json
{
  "id": "song-example-stable-id",
  "kind": "track",
  "status": "published",
  "title": "Example release",
  "artist": "Artist",
  "year": "2026",
  "genre": "Original music",
  "tags": ["acoustic"],
  "description": "Optional public description",
  "artwork": "https://example.invalid/media/example-cover.jpg",
  "media": "https://example.invalid/media/example.mp3",
  "tracks": []
}
```

These are illustrative fields only. The future authenticated API needs a complete schema (versioning, album ordering, playlist memberships, media renditions, moderation states and audit trails). Do not treat demo domain names as real sources.

## Trust boundaries

1. **Public site:** contains only intentionally published, public-facing metadata and media endpoints. Never ship unpublished source metadata or private signed service credentials in static HTML/JSON.
2. **Authenticated service:** validates authorization server-side on every write and private read. Separate owner identity from visitors. Require secure sessions, CSRF controls when applicable, upload validation, least-privilege storage credentials, access logs and rate limits.
3. **Media storage:** segregate editable originals and finished public copies. Protect original loss with verified backup/restore, checksum and retention processes. Streaming does **not** stop copying of media already delivered to a visitor.
4. **Engagement:** no fake global play count, view count, like or comment claims; these require trusted server aggregation and anti-abuse design. Moderation and reporting must be in place before public comments are opened.
5. **Local-first development:** keep the original prototype file unchanged for design/data-contract research. Its local IndexedDB catalog is independent of the new public site; migration requires explicit validation and backups.
6. **Creative pipeline:** Ditty → export release-ready media and public metadata → private My Music publishing API → published public library. Never expose Ditty editable source project or original private takes through public media links.

## Design

The My Music main front door mirrors The Refrain in cosmic navy, blue accents, full-height centered hero, clean 7px controls, and two prominent doors. The public catalog shares that visual identity. A future genuine owner studio may use VNV cream/charcoal like the light Ditty workspaces. Current owner status is intentionally a public-facing explainer, not an imitation authenticated dashboard.

Canonical site components (333 ticker, autopopulating ticker, header+translator, toolbars, optional support card) must come from VNV scripts. Do not copy them into new competing implementations.

## Acceptance criteria for future self-hosted cutover

- A visitor can view published content on an unrelated device without importing a local backup.
- A visitor cannot fetch drafts/archived metadata or use write endpoints even by calling APIs directly.
- Owner sessions are truly authenticated, and logout/revocation terminate access.
- Published records and media URLs are stable and follow a migration/versioning plan.
- Audio/video uploaded once are available publicly only after explicit publish, with integrity-checkable backups.
- Likes/comments/views are shared, rate-limited, privacy-preserving and moderated.
- 10-minute and long-form media restrictions are tested against actual media-storage and streaming budgets; no inflated client-only limits.
- Local IndexedDB prototype data stays intact unless an explicitly authorized migration has verified before/after recovery.


## MM-03: published artist profile snapshot

Public profiles are defined independently of identity provider users. The new **`catalog/public-artists.json`** is intentionally empty until the private publishing service can authorize and publish real profiles. It has schema `my-music-public-artists-v1`, version `1`, and `artists` array.

A public artist record should contain a stable opaque `id`, unique public `slug`, public `name`, bio, genre/location and optional **public HTTPS** image and website URLs. Only `status: "published"` records are rendered. Slugs should remain stable after artist renaming; service ownership IDs and private account credentials must never appear in the manifest.

A published release may include `artistId` and `artistSlug` in addition to the existing artist display-name field. The public library now renders a profile link only when the release has a valid public slug. The artist profile lists only explicitly published release records whose `artistId` matches the selected artist profile. **The server must enforce relationship integrity, eligibility and uniqueness before exporting a manifest**; presentation filters are not an authorization boundary.

The directory and detail page use safe DOM text insertion and URL protocol checks and never open `my_music_v2.html` IndexedDB. No fabricated profiles or private admin account creation forms were added.
