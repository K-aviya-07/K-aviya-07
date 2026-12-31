import fs from "node:fs/promises";
import path from "node:path";
const username = process.env.GITHUB_USERNAME || "K-aviya-07";
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is required");
const headers = { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json", "X-GitHub-Api-Version": "2022-11-28" };
async function graphql(query, variables = {}) {
 const res=await fetch("https://api.github.com/graphql",{method:"POST",headers,body:JSON.stringify({query,variables})});
 const json=await res.json(); if(!res.ok||json.errors?.length) throw new Error(JSON.stringify(json.errors||json)); return json.data;
}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
const slug=s=>s.toLowerCase().replace(/[^a-z0-9_-]+/g,"-");
function card(r){
 const title=esc(r.name),desc=esc(r.description||"A project built with creativity and code."),lang=esc(r.primaryLanguage?.name||"Open source"),stars=r.stargazerCount.toLocaleString("en-US"),initial=esc(r.name.slice(0,1).toUpperCase());
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="236" viewBox="0 0 1200 236"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#111827"/><stop offset="1" stop-color="#243b53"/></linearGradient><linearGradient id="glow"><stop stop-color="#67e8c5"/><stop offset="1" stop-color="#60a5fa"/></linearGradient></defs><rect width="1200" height="236" rx="24" fill="url(#bg)"/><circle cx="1080" cy="20" r="190" fill="#67e8c5" opacity=".08"/><circle cx="1100" cy="230" r="130" fill="#60a5fa" opacity=".09"/><rect x="38" y="42" width="148" height="148" rx="28" fill="#182b40" stroke="#67e8c5" stroke-opacity=".55" stroke-width="2"/><text x="112" y="137" text-anchor="middle" font-family="Arial,sans-serif" font-size="76" font-weight="700" fill="url(#glow)">'+initial+'</text><text x="224" y="82" font-family="Arial,sans-serif" font-size="38" font-weight="700" fill="#f8fafc">'+title+'</text><text x="224" y="126" font-family="Arial,sans-serif" font-size="21" fill="#cbd5e1">'+desc.slice(0,105)+(desc.length>105?"…":"")+'</text><rect x="224" y="154" width="170" height="38" rx="19" fill="#67e8c5" fill-opacity=".14" stroke="#67e8c5" stroke-opacity=".5"/><text x="309" y="179" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="600" fill="#9ff5df">'+lang+'</text><text x="1138" y="178" text-anchor="end" font-family="Arial,sans-serif" font-size="18" fill="#cbd5e1">★ '+stars+' · VIEW PROJECT ↗</text></svg>';
 return {file:slug(r.name)+".svg",svg,url:r.url,name:r.name};
}
const query='query($login:String!){user(login:$login){pinnedItems(first:6,types:[REPOSITORY]){nodes{... on Repository{name description url isPrivate stargazerCount primaryLanguage{name}}}}}}';
const data=await graphql(query,{login:username}); if(!data.user) throw new Error("GitHub user not found");
const repos=data.user.pinnedItems.nodes.filter(r=>r&&!r.isPrivate),out=path.join("assets","cards"); await fs.mkdir(out,{recursive:true});
const cards=repos.map(card); for(const c of cards) await fs.writeFile(path.join(out,c.file),c.svg);
const start="<!-- PROJECTS_START -->",end="<!-- PROJECTS_END -->"; let md=await fs.readFile("README.md","utf8"); const a=md.indexOf(start),b=md.indexOf(end);
if(a<0||b<a) throw new Error("README markers missing");
const block=[start,"",...cards.flatMap(c=>['<a href="'+c.url+'"><img src="assets/cards/'+c.file+'" alt="'+esc(c.name)+' project card" width="100%"></a>',""]),cards.length?"":"_No public repositories are pinned yet._",end].join("\n");
md=md.slice(0,a)+block+md.slice(b+end.length); await fs.writeFile("README.md",md);
const keep=new Set(cards.map(c=>c.file)); for(const f of await fs.readdir(out)) if(f.endsWith(".svg")&&!keep.has(f)) await fs.rm(path.join(out,f));
console.log("Updated "+cards.length+" public pinned repository card(s).");
