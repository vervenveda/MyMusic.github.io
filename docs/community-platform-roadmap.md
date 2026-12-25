# My Music — Community Music Platform Blueprint

**Status: future roadmap, not an active account service.** Updated December 25, 2026.

## Vision

My Music begins as an independent artist release destination and can grow into a **multi-artist music and music-video community**. Each registered artist will eventually have their own profile, public releases and private studio. Listeners will be able to discover artists and interact with published music. The original founder's catalog is **one artist account**, not a privileged single-user schema embedded in public pages.

The existing `my_music_v2.html` remains an unmodified local-first prototype. The canonical front door is `index.html`; no live signup, upload, identity verification, shared engagement or streaming infrastructure exists yet.

## User journeys and permission boundaries

| User | Permitted public actions | Authenticated actions |
| --- | --- | --- |
| Anonymous listener | Browse approved published catalog, public artist profiles, and stream public releases | None required for browsing |
| Registered listener | Same public browsing | Manage their own profile, likes and comments, subject to moderation |
| Registered artist | Same public browsing | Manage **only their own** drafts, media uploads, releases, playlists, artwork, public bio and analytics |
| Moderator | Same public browsing | Review flagged content/comments and enforce published moderation policy; cannot assume artist ownership |
| Platform administrator | Same public browsing | Manage platform operations, policies, incident responses and scoped moderation with auditable access |

**Owner vs creator distinction:** the platform owner/admin is *not* automatically the owner of every artist's copyrights or uploaded files. Artists retain their own rights, subject to clear, limited permissions needed to store, transcode and distribute what they choose to publish.

All access checks must occur on the **server** for every private read and write. Hiding management UI in HTML or using localStorage flags does not grant security.

## Conceptual records (illustrative only)

- `users`: opaque user ID, validated authentication subject, account state and creation time. No passwords or private identity documents in the public repository.
- `artist_profiles`: artist ID, owning user ID, unique public slug, display name, bio, approved artwork, optional external links, moderation visibility.
- `artist_memberships`: explicit roles granting a user `owner` or `editor` for a particular artist profile. Permit collaborative bands without sharing account passwords.
- `releases`: immutable release ID, owner artist ID, album/track/video/playlist type, editable metadata, status `draft | in_review | published | archived`, created/updated/published timestamps.
- `release_tracks` and `playlist_entries`: ordered relationships with stable child IDs; only published child content may appear on public pages.
- `media_assets`: private original blob ID, public rendition ID/URL, checksum, size, type, upload/transcode state, ownership and retention policy. Keep originals inaccessible to public visitors.
- `engagement`: actor-limited likes, moderation-eligible comments, deduplicated play/view counters (with privacy and abuse safeguards), reporting and appeals.
- `audit_log`: authorization-relevant changes, moderation actions and publish/unpublish events.

A public artist profile URL should be stable and based on a validated unique slug, e.g. `/artists/<slug>/`. Public release URLs should use stable release identifiers and never expose internal storage keys or unpublished data.

## Separate experiences

**Public site (GitHub Pages)**: can serve a static shell and request an approved public API or published snapshot. It must expose only published profiles/releases, playable public renditions and moderated public engagement. Anonymous visitors should never receive drafts, raw masters, private data or owner tools. Client-side filters are not authorization.

**Artist dashboard (future authenticated service)**: signup/login, artist page creation, profile editing, media uploads, draft management, album/playlist order, publishing, moderation and own analytics. No live signup controls should appear before the server is ready to accept and protect accounts.

**Platform operations (future private service)**: identity/session management, rate and storage quotas, media scanning/transcoding, moderation, takedowns, abuse reporting, consent and privacy policies, rights claims and backup/recovery. These are not static-page functions.

## Publishing flow

1. Registered artist signs in to the authenticated service and confirms control of their own artist profile.
2. Artist uploads an original **to private storage**, with size, format and safety validation.
3. Service creates previews/renditions and stores integrity checksums. Failed processing must not delete the original.
4. Artist edits metadata, cover artwork, credits, genre, tags, album associations and playlist order.
5. Artist explicitly publishes; server validates ownership, rights and moderation state.
6. Only then does a public read API or generated snapshot expose the approved release and streamable media.
7. Artist can unpublish or archive; public lists update without exposing drafts. Shared links return an appropriate unavailable state.
8. Revisions, moderation decisions and deletion follow published policies, with backup and recovery evidence.

## Account, safety and legal prerequisites

- Email or passkey authentication backed by a maintained identity service; account confirmation, password-reset/passkey-recovery where applicable, session revocation and CSRF controls for cookie sessions.
- Enforced artist-scoped roles, privilege separation, ID enumeration safeguards, upload content validation, malware/abuse response and rate limiting.
- Public copyright/rights terms, permission to serve submitted media, a copyright complaint/takedown process and appropriate moderation and appeals processes.
- Privacy policy, deletion/export controls, data retention, age and safety considerations, spam protection for comments and reporting.
- Limits informed by sustainable storage, transcoding, bandwidth and rate budgets, with transparent behavior for artists. No promise of unlimited free hosting without a resource plan.
- No credentials, private API endpoints, raw master media or unpublished records committed to this public repository.

## Staged implementation milestones

- **MM-02 (now):** document multi-artist data ownership, route and moderation boundaries; adjust public copy to speak about future creators without pretending accounts are live.
- **MM-03:** define versioned artist/release/public read API schema and create safe read-only sample fixtures/tests, preserving the current manifest format until migration.
- **MM-04:** implement actual self-hosted identity and artist-scoped authorization with automated security tests **before** enabling signup.
- **MM-05:** upload processing, private originals, rendition delivery and verifiable backup/restore.
- **MM-06:** artist dashboards and publishing workflow; one artist's edits must never change another artist's catalog.
- **MM-07:** community discovery, opt-in likes/comments, moderation queues, abuse tools and privacy-aware statistics.
- **MM-08:** reliable long-form streaming, resilient multi-artist scaling, operational monitoring and recovery exercises.

## Acceptance and non-regression gates

- Public landing retains The Refrain-family dark cosmic palette and separate listening/creator destinations.
- `my_music_v2.html` is byte-for-byte untouched.
- `catalog/public-releases.json` remains empty until real published media exists; never fabricate public artists, likes or views.
- Existing static public browsing remains usable anonymously.
- No management API, authentication secret or working fake signup UI is added to GitHub Pages.
- Future multi-artist API tests must prove artists cannot alter each other's records, even with handcrafted requests or guessed IDs.
- Future app updates must preserve audio originals, durable backups and stable URLs.
