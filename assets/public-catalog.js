/* MM-01 read-only published catalog adapter.
 * Never opens the local blueprint IndexedDB or exposes owner controls.
 * A future authenticated service can replace the catalog publication step.
 */
(()=>{"use strict";
 const $=id=>document.getElementById(id);
 const grid=$("catalog-grid"),status=$("catalog-status"),search=$("catalog-search"),kind=$("catalog-kind");
 if(!grid||!status||!search||!kind)return;
 let releases=[];
 const kinds=new Set(["album","track","playlist","video"]);
 function safeUrl(raw){
   if(typeof raw!=="string"||!raw.trim())return null;
   try{
     const url=new URL(raw,location.href);
     if(url.protocol!=="https:"&&!(url.protocol==="http:"&&url.hostname==="localhost"))return null;
     return url.href;
   }catch{return null}
 }
 function normal(raw){
   if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
   if(typeof raw.id!=="string"||!/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(raw.id))return null;
   if(raw.status!=="published"||!kinds.has(raw.kind)||typeof raw.title!=="string"||!raw.title.trim())return null;
   return {id:raw.id,kind:raw.kind,title:raw.title.trim().slice(0,140),
    artist:String(raw.artist||"").slice(0,140),
    artistId:typeof raw.artistId==="string"&&/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(raw.artistId)?raw.artistId:null,
    artistSlug:typeof raw.artistSlug==="string"&&/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(raw.artistSlug)?raw.artistSlug:null,
    year:String(raw.year||"").slice(0,12),
    genre:String(raw.genre||"").slice(0,80),
    tags:Array.isArray(raw.tags)?raw.tags.filter(x=>typeof x==="string").slice(0,16):[],
    description:String(raw.description||"").slice(0,1200),
    artwork:safeUrl(raw.artwork),media:safeUrl(raw.media),
    tracks:Array.isArray(raw.tracks)?raw.tracks.filter(x=>typeof x==="string").slice(0,250):[]};
 }
 function make(tag,cls,text){
   const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;
 }
 function choose(x){
   history.replaceState(null,"","#release="+encodeURIComponent(x.id));
   const panel=$("public-player"),audio=$("catalog-audio"),video=$("catalog-video");
   audio.pause();video.pause();audio.hidden=true;video.hidden=true;audio.removeAttribute("src");video.removeAttribute("src");
   const player=x.kind==="video"?video:audio;
   if((x.kind==="track"||x.kind==="video")&&x.media){
     player.src=x.media;player.hidden=false;panel.hidden=false;
     $("player-title").textContent=x.title;panel.scrollIntoView({block:"nearest",behavior:"smooth"});
   }else if(x.kind==="album"||x.kind==="playlist"){
     panel.hidden=false;$("player-title").textContent=x.title+" · Collection";
     const linked=releases.filter(y=>x.tracks.includes(y.id)&&y.kind==="track");
     if(linked.length&&linked[0].media){audio.src=linked[0].media;audio.hidden=false}
     panel.scrollIntoView({block:"nearest",behavior:"smooth"});
   }else{
     panel.hidden=true;status.textContent="No playable media has been published for this release.";
   }
 }
 function share(id){
   const url=new URL(location.href);url.hash="release="+encodeURIComponent(id);
   if(navigator.clipboard?.writeText){navigator.clipboard.writeText(url.href).then(()=>{status.textContent="Release link copied."}).catch(()=>{status.textContent="Copy this release URL: "+url.href})}
   else status.textContent="Copy this release URL: "+url.href;
 }
 function render(){
   const q=search.value.trim().toLowerCase(),k=kind.value;
   const found=releases.filter(x=>(k==="all"||x.kind===k)&&[x.title,x.artist,x.genre,x.year,x.description,...x.tags].join(" ").toLowerCase().includes(q));
   grid.replaceChildren();
   if(!found.length){
     const wrap=make("div","empty");
     wrap.append(make("h2",null,releases.length?"No matching releases":"The public library is being prepared"),
       make("p",null,releases.length?"Try a different search or category.":"Albums, songs, playlists and music videos will appear here after secure publishing is commissioned."),
       make("a","btn","Return to My Music"));
     wrap.lastElementChild.href="../";
     grid.append(wrap);
   }
   for(const x of found){
     const item=make("article","release"),art=x.artwork?make("img"):make("div","empty","♫");
     if(x.artwork){art.src=x.artwork;art.alt=x.title+" cover artwork";art.loading="lazy"}
     item.append(art,make("h2",null,x.title),make("p",null,[x.artist,x.kind,x.year].filter(Boolean).join(" · ")));
     if(x.description)item.append(make("p",null,x.description));
     if(x.artistSlug){const a=make("a","artist-link","View artist profile");a.href="../artists/#artist="+encodeURIComponent(x.artistSlug);item.append(a)}
     const row=make("div","hero-actions");
     const open=make("button","btn primary",x.kind==="video"?"Watch":x.kind==="track"?"Listen":"View collection");
     open.type="button";open.addEventListener("click",()=>choose(x));
     const link=make("button","btn ghost","Share");link.type="button";link.addEventListener("click",()=>share(x.id));
     row.append(open,link);item.append(row);grid.append(item);
   }
   status.textContent=found.length+" published release"+(found.length===1?"":"s")+(q||k!=="all"?" match the filters.":".");
 }
 Promise.resolve().then(async()=>{
   try{
     const response=await fetch("../catalog/public-releases.json",{cache:"no-store"});
     if(!response.ok)throw Error("Catalog unavailable.");
     const document=await response.json();
     if(document?.schema!=="my-music-public-v1"||document.version!==1||!Array.isArray(document.releases))throw Error("Unsupported catalog.");
     const ids=new Set();
     releases=document.releases.map(normal).filter(x=>{if(!x||ids.has(x.id))return false;ids.add(x.id);return true});
     render();
     const id=new URLSearchParams(location.hash.slice(1)).get("release");
     if(id){const selected=releases.find(x=>x.id===id);if(selected)choose(selected)}
   }catch(e){
     grid.replaceChildren(make("div","empty","The public catalog is temporarily unavailable. Please return later."));
     status.textContent="Could not load the published catalog.";
   }
 });
 search.addEventListener("input",render);kind.addEventListener("change",render);
})();