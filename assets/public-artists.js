/* MM-03 Public artist directory. Read-only, no account access or upload surface.
   Published snapshot is not an authorization boundary: a future server must
   filter drafts before publishing the public manifest. */
(()=>{"use strict";
const $=id=>document.getElementById(id);
const grid=$("artist-grid"),status=$("artist-status"),query=$("artist-search"),detail=$("artist-detail"),inner=$("artist-detail-inner");
if(!grid||!query||!detail||!status||!inner)return;
const cleanId=id=>typeof id==="string"&&/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(id)?id:null;
const safeUrl=raw=>{if(typeof raw!=="string")return null;try{const u=new URL(raw,location.href);return u.protocol==="https:"||(u.protocol==="http:"&&u.hostname==="localhost")?u.href:null}catch{return null}};
const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el};
let artists=[],releases=[];
function normalize(a){
 if(!a||typeof a!=="object"||Array.isArray(a)||a.status!=="published")return null;
 const id=cleanId(a.id),slug=cleanId(a.slug);
 if(!id||!slug||typeof a.name!=="string"||!a.name.trim())return null;
 return {id,slug,name:a.name.trim().slice(0,140),
   bio:String(a.bio||"").slice(0,2800),
   genre:String(a.genre||"").slice(0,100),location:String(a.location||"").slice(0,100),
   image:safeUrl(a.image),website:safeUrl(a.website)};
}
function setHash(slug){history.replaceState(null,"","#artist="+encodeURIComponent(slug))}
function show(slug,writeHash=true){
 const artist=artists.find(x=>x.slug===slug);
 if(!artist){detail.hidden=true;inner.replaceChildren();return}
 inner.replaceChildren();
 const h=make("h2",null,artist.name),bio=make("p",null,artist.bio||"Biography coming soon.");
 h.id="artist-detail-name";
 inner.append(h,bio);
 if(artist.image){const img=make("img","artist-portrait");img.src=artist.image;img.alt=artist.name+" portrait";img.loading="lazy";inner.prepend(img)}
 const meta=make("p",null,[artist.genre,artist.location].filter(Boolean).join(" · "));inner.append(meta);
 if(artist.website){const a=make("a","btn ghost","Artist website");a.href=artist.website;a.rel="noopener noreferrer";a.target="_blank";inner.append(a)}
 const tracks=releases.filter(r=>r.status==="published"&&r.artistId===artist.id&&cleanId(r.id)&&["track","video","album","playlist"].includes(r.kind));
 inner.append(make("h3",null,"Published music & videos"));
 if(!tracks.length)inner.append(make("p",null,"No public releases are available for this artist yet."));
 for(const release of tracks){
  const row=make("div","artist-release");
  const title=make("span",null,String(release.title||"Untitled release").slice(0,140));
  const link=make("a","btn","View "+release.kind);
  link.href="../library/#release="+encodeURIComponent(release.id);
  row.append(title,link);inner.append(row);
 }
 detail.hidden=false;
 if(writeHash)setHash(artist.slug);
 detail.scrollIntoView({block:"nearest",behavior:"smooth"});
}
function render(){
 const q=query.value.toLocaleLowerCase().trim();
 const found=artists.filter(a=>[a.name,a.bio,a.genre,a.location].join(" ").toLocaleLowerCase().includes(q));
 grid.replaceChildren();
 if(!found.length){
  const empty=make("div","empty");
  empty.append(make("h2",null,artists.length?"No artists match your search":"Our artist community is growing"),
    make("p",null,artists.length?"Try another artist name or genre.":"Public artist profiles will appear here after secure registration and publishing are commissioned."));
  grid.append(empty);
 }
 for(const a of found){
  const card=make("article","release");
  if(a.image){const pic=make("img");pic.src=a.image;pic.alt=a.name+" artwork";pic.loading="lazy";card.append(pic)}
  card.append(make("h2",null,a.name),make("p",null,[a.genre,a.location].filter(Boolean).join(" · ")));
  const b=make("button","btn primary","View Artist");b.type="button";b.addEventListener("click",()=>show(a.slug));
  card.append(b);grid.append(card);
 }
 status.textContent=found.length+" published artist"+(found.length===1?"":"s")+(q?" match your search.":".");
}
function navigateHash(){const slug=new URLSearchParams(location.hash.slice(1)).get("artist");if(slug)show(slug,false);else{detail.hidden=true;inner.replaceChildren()}}
async function load(url,schema,key){
 const r=await fetch(url,{cache:"no-store"});if(!r.ok)throw Error("Public catalog not available.");
 const data=await r.json();if(data?.schema!==schema||data.version!==1||!Array.isArray(data[key]))throw Error("Unexpected public data format.");
 return data[key];
}
Promise.all([load("../catalog/public-artists.json","my-music-public-artists-v1","artists"),load("../catalog/public-releases.json","my-music-public-v1","releases")])
.then(([list,tracks])=>{
 const ids=new Set(),slugs=new Set();
 artists=list.map(normalize).filter(a=>{if(!a||ids.has(a.id)||slugs.has(a.slug))return false;ids.add(a.id);slugs.add(a.slug);return true});
 releases=tracks.filter(r=>r&&typeof r==="object"&&r.status==="published");
 render();navigateHash();
}).catch(()=>{grid.replaceChildren(make("div","empty","The public artist directory is temporarily unavailable."));status.textContent="Could not load artists."});
query.addEventListener("input",render);
window.addEventListener("hashchange",navigateHash);
})();