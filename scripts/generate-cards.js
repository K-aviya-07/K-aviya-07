import fs from "node:fs/promises";
import path from "node:path";

const username = process.env.GITHUB_USERNAME || "K-aviya-07";
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is required");
const headers = {
  Authorization: "Bearer " + token,
  Accept: "application/vnd.github+json",
  "Content-Type": "application/json",
  "X-GitHub-Api-Version": "2022-11-28"
};

async function graphql(query, variables = {}) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST", headers, body: JSON.stringify({ query, variables })
  });
  const json = await res.json();
  if (!res.ok || json.errors?.length) throw new Error(JSON.stringify(json.errors || json));
  return json.data;
}

async function getIcon(repo, file) {
  const res = await fetch(`https://api.github.com/repos/${username}/${repo}/contents/${file}`, { headers });
  if (!res.ok) throw new Error(`Could not fetch icon ${repo}/${file}: ${res.status}`);
  const data = await res.json();
  const clean = data.content.replace(/\s/g, "");
  if (repo === "Virtual-AI-Concert-Room") {
    return '<g transform="translate(53 57) scale(1.09375)"><defs><linearGradient id="concertIcon" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#581c87"/><stop offset="1" stop-color="#0369a1"/></linearGradient></defs><rect width="128" height="128" rx="30" fill="url(#concertIcon)"/><path d="M20 87h88" stroke="#67e8f9" stroke-width="5" stroke-linecap="round"/><path d="M28 83V50l15-17 15 17v33M70 83V42l15-16 15 16v41" fill="#312e81" stroke="#e879f9" stroke-width="4" stroke-linejoin="round"/><path d="M16 23l8 8m80-8-8 8M64 12v13" stroke="#67e8f9" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="64" r="5" fill="#67e8f9"/><circle cx="85" cy="58" r="5" fill="#f0abfc"/><path d="M52 102q12-10 24 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>';
  }
  if (repo === "StudyFlow-App" && file.endsWith(".webp")) {
    return '<g transform="translate(53 57) scale(1.09375)"><rect width="128" height="128" rx="30" fill="#172554"/><path d="M20 52Q64 42 108 52V99Q64 89 20 99Z" fill="#fff1c2" stroke="#f5d77a" stroke-width="3"/><path d="M64 48V94M25 58Q46 51 60 58M68 58Q88 51 103 58" fill="none" stroke="#b88b35" stroke-width="3"/><path d="M43 48V36L64 22 85 36V48" fill="#f5d77a" stroke="#fef3c7" stroke-width="3"/><path d="M43 36L35 29 45 17 55 29 64 12 73 29 83 17 93 29 85 36" fill="#d4a63c" stroke="#fff1b8" stroke-width="2"/><path d="M28 106Q64 115 100 106" fill="none" stroke="#eabf59" stroke-width="3"/></g>';
  }
  if (file.endsWith(".svg")) {
    const source = Buffer.from(clean, "base64").toString("utf8");
    const inner = source.match(/<svg[^>]*>([\s\S]*)<\/svg>/i)?.[1];
    if (!inner) throw new Error("Invalid SVG icon: " + repo + "/" + file);
    return '<g transform="translate(53 57) scale(1.09375)">' + inner + "</g>";
  }
  return '<image x="53" y="57" width="140" height="140" href="data:image/png;base64,' + clean + '" preserveAspectRatio="xMidYMid meet"/>';
}

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&apos;"
}[c]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9_-]+/g, "-");

const visual = {
  "Smart-Limit-Expense-Tracker": {
    icon: ["Smart-Limit-Expense-Tracker", "docs/images/app-icon.svg"],
    a: "#064e3b", b: "#10b981", glow: "#6ee7b7", soft: "#d1fae5", label: "MINT • FINANCE"
  },
  "Student-Database-Management-System": {
    icon: ["Student-Database-Management-System", "docs/images/app-icon.svg"],
    a: "#172554", b: "#0891b2", glow: "#38bdf8", soft: "#dbeafe", label: "OCEAN • DATABASE"
  },
  "StudyFlow-App": {
    icon: ["StudyFlow-App", "public/studyflow-brand.webp"],
    a: "#172554", b: "#6366f1", glow: "#93c5fd", soft: "#e0e7ff", label: "INDIGO • PRODUCTIVITY"
  },
  "Virtual-AI-Concert-Room": {
    icon: ["Virtual-AI-Concert-Room", "docs/images/app-icon.svg"],
    a: "#312e81", b: "#0369a1", glow: "#67e8f9", soft: "#e0f2fe", label: "NEON • MUSIC & AI"
  }
};

function card(r, icon) {
  const theme = visual[r.name] || {
    a:"#10234b", b:"#2563eb", glow:"#67e8f9", soft:"#dbeafe", label:"BLUE • OPEN SOURCE"
  };
  const title = esc(r.name);
  const descriptions = {
    "Smart-Limit-Expense-Tracker": "Track spending, manage budgets, and stay within your financial limits.",
    "Student-Database-Management-System": "Organize student records and manage academic information in one place.",
    "StudyFlow-App": "Plan study sessions, build timetables, track syllabus progress, and prepare for exams.",
    "Virtual-AI-Concert-Room": "Create virtual concerts, customize avatars, and enjoy synchronized music with friends."
  };
  const desc = esc(descriptions[r.name] || r.description || "Explore this project and its features.");
  const lang = esc(r.primaryLanguage?.name || "Open source");
  const stars = r.stargazerCount.toLocaleString("en-US");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="270" viewBox="0 0 1200 270">
<defs>
 <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${theme.a}"/><stop offset="1" stop-color="${theme.b}"/></linearGradient>
 <linearGradient id="edge"><stop stop-color="${theme.glow}"/><stop offset="1" stop-color="#a5b4fc"/></linearGradient>
 <filter id="blur"><feGaussianBlur stdDeviation="24"/></filter>
</defs>
<rect width="1200" height="270" rx="28" fill="#07152f"/>
<rect x="2" y="2" width="1196" height="266" rx="26" fill="url(#bg)" stroke="url(#edge)" stroke-opacity=".7" stroke-width="2"/>
<circle cx="1090" cy="10" r="180" fill="${theme.glow}" opacity=".16" filter="url(#blur)"/>
<path d="M760 235 C850 185 930 290 1040 220 S1160 205 1220 160" fill="none" stroke="${theme.glow}" stroke-opacity=".25" stroke-width="3"/>
<g opacity=".22" fill="${theme.glow}"><rect x="850" y="42" width="7" height="30" rx="4"/><rect x="866" y="30" width="7" height="54" rx="4"/><rect x="882" y="48" width="7" height="24" rx="4"/><rect x="898" y="20" width="7" height="66" rx="4"/><rect x="914" y="39" width="7" height="39" rx="4"/></g>
<rect x="34" y="38" width="178" height="178" rx="34" fill="#06132b" fill-opacity=".64" stroke="${theme.glow}" stroke-opacity=".7" stroke-width="2"/>
${icon}
<text x="246" y="54" font-family="Arial,sans-serif" font-size="15" font-weight="700" letter-spacing="3" fill="${theme.glow}">${esc(theme.label)}</text>
<text x="246" y="105" font-family="Arial,sans-serif" font-size="38" font-weight="700" fill="#ffffff">${title.slice(0,42)}</text>
<text x="246" y="145" font-family="Arial,sans-serif" font-size="20" fill="#dbeafe">${desc.slice(0,100)}${desc.length>100?"…":""}</text>
<rect x="246" y="174" width="170" height="40" rx="20" fill="${theme.soft}" fill-opacity=".17" stroke="${theme.glow}" stroke-opacity=".65"/>
<text x="331" y="200" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="700" fill="#ffffff">${lang}</text>
<text x="1152" y="218" text-anchor="end" font-family="Arial,sans-serif" font-size="17" font-weight="700" letter-spacing="1" fill="#e0f2fe">★ ${stars}  •  OPEN PROJECT ↗</text>
</svg>`;
  return { file: slug(r.name)+".svg", svg, url:r.url, name:r.name };
}

const query = 'query($login:String!){user(login:$login){pinnedItems(first:6,types:[REPOSITORY]){nodes{... on Repository{name description url isPrivate stargazerCount primaryLanguage{name}}}}}}';
const data = await graphql(query, {login:username});
if (!data.user) throw new Error("GitHub user not found");
const repos = data.user.pinnedItems.nodes.filter(r => r && !r.isPrivate);
const out = path.join("assets","cards");
await fs.mkdir(out,{recursive:true});
const cards = [];
for (const r of repos) {
  const config = visual[r.name];
  const icon = config ? await getIcon(...config.icon) : "";
  const c = card(r, icon);
  cards.push(c);
  await fs.writeFile(path.join(out,c.file),c.svg);
}
const start = "<!-- PROJECTS_START -->", end = "<!-- PROJECTS_END -->";
let md = await fs.readFile("README.md","utf8");
const a=md.indexOf(start), b=md.indexOf(end);
if(a<0||b<a) throw new Error("README markers missing");
const block=[start,"",...cards.flatMap(c=>[
  '<a href="'+c.url+'"><img src="https://raw.githubusercontent.com/'+username+'/'+username+'/main/assets/cards/'+c.file+'" alt="'+esc(c.name)+' — original app icon and matching brand colours" width="100%"></a>',""
]),cards.length?"":"_Pin public repositories to display them here._",end].join("\n");
md=md.slice(0,a)+block+md.slice(b+end.length);
await fs.writeFile("README.md",md);
const keep=new Set(cards.map(c=>c.file));
for(const f of await fs.readdir(out)) if(f.endsWith(".svg")&&!keep.has(f)) await fs.rm(path.join(out,f));
console.log("Updated "+cards.length+" public pinned project cards with each app's original icon and matching colours.");
