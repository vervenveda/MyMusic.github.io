import assert from "node:assert/strict";
import fs from "node:fs";
const read=p=>fs.readFileSync(new URL("../"+p,import.meta.url),"utf8");
const landing=read("index.html"),owner=read("owner/index.html"),roadmap=read("docs/community-platform-roadmap.md"),readme=read("README.md");
const blueprint=read("my_music_v2.html"),manifest=JSON.parse(read("catalog/public-releases.json"));

assert.match(landing,/future community where independent artists can share their own work/);
assert.match(landing,/Artist registration, authentication and uploads are not yet available/);
assert.ok(landing.includes('href="library/"')&&landing.includes('href="owner/"'));
assert.match(owner,/Artist accounts are coming in a future phase/);
assert.match(owner,/not<\/strong> a login form or private dashboard/);
assert.match(roadmap,/artist_memberships/);
assert.match(roadmap,/artist-scoped roles/);
assert.match(roadmap,/server/);
assert.match(roadmap,/moderation/);
assert.match(roadmap,/originals/);
assert.match(readme,/community-platform-roadmap\.md/);
assert.match(blueprint,/const DB='myMusicSovereignV2'/);
assert.equal(manifest.releases.length,0);
for(const page of [landing,owner]) {
 assert.ok(!page.includes('type="password"'),"No live signup/login in GitHub Pages");
 assert.ok(!page.includes('id="saveItem"'),"No unauthenticated owner editing tools");
}
console.log("PASS future multi-artist roadmap, no fake accounts, blueprint retained");
