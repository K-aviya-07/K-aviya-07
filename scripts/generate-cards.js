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
  const lang = esc(r.primaryLanguage?.name || "Open source");
  const stars = r.stargazerCount.toLocaleString("en-US");
  const workflows = {
    "Smart-Limit-Expense-Tracker": [
      ["SET YOUR BUDGET","Choose a monthly spending limit and minimum balance."],
      ["ADD AN EXPENSE","Enter a category, amount and short description."],
      ["WATCH SPENDING","Review total spent, remaining budget and highest expense."],
      ["FIND OR REMOVE","Search for a record or delete it using its expense ID."],
      ["REPORT & ARCHIVE","Generate a monthly report and revisit saved archives."]
    ],
    "Student-Database-Management-System": [
      ["CONNECT DATABASE","Launch the app and connect to your Oracle database."],
      ["ENTER DETAILS","Fill in the student ID, name and department."],
      ["ADD A RECORD","Choose Add to save the student in the database."],
      ["SEARCH & UPDATE","Find a student by ID, edit details and choose Update."],
      ["DELETE OR CLEAR","Remove a record by ID or clear the form."]
    ],
    "StudyFlow-App": [
      ["ADD YOUR SYLLABUS","Create subjects and organize units and topics."],
      ["PLAN YOUR STUDY","Build a timetable with focused study sessions."],
      ["LOG LEARNING","Mark a topic complete and record notes and duration."],
      ["TRACK PROGRESS","Check pending work and follow syllabus completion."],
      ["PREPARE & REVIEW","Schedule exams and revisions, then explore Analytics."]
    ],
    "Virtual-AI-Concert-Room": [
      ["CREATE YOUR AVATAR","Choose a stage name and customize your identity."],
      ["OPEN A ROOM","Host a concert room or join friends with a room ID."],
      ["CHOOSE THE MUSIC","Search for a track or upload your own media."],
      ["SHARE THE SHOW","Enjoy the 3D stage with synchronized playback."],
      ["JOIN THE CROWD","Chat, react, wave light sticks and vote on requests."]
    ]
  };
  const steps = workflows[r.name] || [
    ["DISCOVER","Explore the project and its purpose."],
    ["GET STARTED","Open the repository and review setup instructions."],
    ["CONFIGURE","Prepare the tools and settings it needs."],
    ["USE FEATURES","Try the main capabilities of the project."],
    ["EXPLORE MORE","Review the code and keep building."]
  ];
  const tiles = steps.map((step,i) => {
    const x = 28 + i*230;
    const lines = [];
    let line = "";
    for (const word of step[1].split(" ")) {
      if ((line+" "+word).trim().length > 24) { lines.push(line); line = word; }
      else line = (line+" "+word).trim();
    }
    if (line) lines.push(line);
    return `<g>
<rect x="${x}" y="130" width="214" height="222" rx="18" fill="#071a36" stroke="${theme.glow}" stroke-width="2" stroke-opacity=".4">
<animate attributeName="stroke-opacity" values=".35;1;1;.35" keyTimes="0;.08;.24;1" dur="5s" begin="-${i}s" repeatCount="indefinite"/>
<animate attributeName="stroke-width" values="2;4;4;2" keyTimes="0;.08;.24;1" dur="5s" begin="-${i}s" repeatCount="indefinite"/>
</rect>
<circle cx="${x+28}" cy="160" r="17" fill="${theme.glow}"/>
<text x="${x+28}" y="166" font-family="Arial" font-size="17" font-weight="700" text-anchor="middle" fill="#07152f">${i+1}</text>
<text x="${x+14}" y="202" font-family="Arial" font-size="14" font-weight="700" fill="#fff">${esc(step[0])}</text>
${lines.slice(0,4).map((line,j)=>`<text x="${x+14}" y="${230+j*20}" font-family="Arial" font-size="13" fill="#dbeafe">${esc(line)}</text>`).join("")}
<rect x="${x+14}" y="326" width="186" height="6" rx="3" fill="#284668"/>
<rect x="${x+14}" y="326" width="0" height="6" rx="3" fill="${theme.glow}">
<animate attributeName="width" values="0;186;186;0" keyTimes="0;.08;.24;1" dur="5s" begin="-${i}s" repeatCount="indefinite"/>
</rect></g>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="390" viewBox="0 0 1200 390">
<title>${title} animated five-step guide</title>
<desc>Five workflow cards with a moving highlight that loops through each step.</desc>
<defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="${theme.a}"/><stop offset="1" stop-color="${theme.b}"/></linearGradient></defs>
<rect width="1200" height="390" rx="26" fill="#07152f"/>
<rect x="2" y="2" width="1196" height="386" rx="24" fill="url(#bg)" stroke="${theme.glow}" stroke-width="2"/>
<text x="32" y="48" font-family="Arial" font-size="27" font-weight="700" fill="#fff">${title}</text>
<text x="34" y="80" font-family="Arial" font-size="16" fill="${theme.glow}">${esc(theme.label)} • ${lang} • ★ ${stars}</text>
<text x="1160" y="48" text-anchor="end" font-family="Arial" font-size="14" font-weight="700" fill="#dbeafe">ANIMATED 5-STEP TOUR</text>
${tiles}
<text x="32" y="375" font-family="Arial" font-size="12" font-weight="700" letter-spacing="1" fill="#dbeafe">FOLLOW THE GLOW • EACH STEP HIGHLIGHTS IN ORDER</text>
<text x="1160" y="375" text-anchor="end" font-family="Arial" font-size="12" fill="${theme.glow}">LOOPING WALKTHROUGH ♫</text>
</svg>`;
  return { file: slug(r.name)+".svg", svg, url:r.url, name:r.name };
}

const descriptions = {
  "Smart-Limit-Expense-Tracker": "Set a monthly spending limit and minimum balance, record categorized expenses, review spending, search or delete by expense ID, and generate monthly reports with saved archives.",
  "Student-Database-Management-System": "Connect to an Oracle database to add student details, search records, update information, and delete entries.",
  "StudyFlow-App": "Organize your syllabus, build timetables, log completed learning, track pending topics, and manage exams, revisions, and progress analytics.",
  "Virtual-AI-Concert-Room": "Customize an avatar, create or join rooms, choose or upload music, enjoy shared playback, and interact with friends through chat and concert reactions."
};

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
  '### '+esc(c.name), "", '!['+esc(c.name)+'](./assets/cards/'+c.file+')', "", (descriptions[c.name] || "Explore this project and its main features.") , ""
]),cards.length?"":"_Pin public repositories to display them here._",end].join("\n");
md=md.slice(0,a)+block+md.slice(b+end.length);
await fs.writeFile("README.md",md);
const keep=new Set(cards.map(c=>c.file));
for(const f of await fs.readdir(out)) if(f.endsWith(".svg")&&!keep.has(f)) await fs.rm(path.join(out,f));
console.log("Updated "+cards.length+" public pinned project cards with each app's original icon and matching colours.");
