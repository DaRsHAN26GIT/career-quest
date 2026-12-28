"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Quest = { id: string; title: string; detail: string; area: string; xp: number; done: boolean };
const initialQuests: Quest[] = [
  { id:"cpp", title:"C++ foundations", detail:"Variables, types, conditions and loops", area:"SDE", xp:40, done:false },
  { id:"dsa", title:"Big-O thinking", detail:"Explain time and space complexity with examples", area:"SDE", xp:50, done:false },
  { id:"net", title:"Networking basics", detail:"OSI, TCP/IP, DNS and HTTP concepts", area:"Cyber", xp:45, done:false },
  { id:"linux", title:"Linux command line", detail:"Navigate files and understand permissions", area:"Cyber", xp:45, done:false }
];
const paths = [
  { name:"Software Engineering", tag:"SDE", description:"Programming, computer science, DSA, databases, operating systems, projects and interviews.", stages:["C++ & programming","Data structures","Algorithms & complexity","OOP, DBMS & SQL","Operating systems & networks","Git, testing & projects","System design foundations","Interview practice"] },
  { name:"Cybersecurity Foundations", tag:"Cyber", description:"A beginner-friendly sequence informed by 90 Days of Cyber Security and primary references.", stages:["Networking foundations","Security principles","Linux & command line","Python fundamentals","Traffic & packet analysis","Git and scripting workflow","Logs, SIEM & detection","Cloud fundamentals","Review and safe practical labs"] }
];
const resources = [
  { title:"90 Days of Cyber Security", kind:"Community roadmap", url:"https://github.com/farhanashrafdev/90DaysOfCyberSecurity", note:"90-day sequence spanning networking, security, Linux, Python, traffic analysis, Git, ELK and cloud." },
  { title:"NIST NICE Framework", kind:"Official framework", url:"https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center", note:"Maps cybersecurity work to tasks, knowledge and skills." },
  { title:"OWASP Top 10", kind:"Developer security", url:"https://owasp.org/projects/Top-ten", note:"A widely used awareness reference for web application security risks." },
  { title:"PortSwigger Web Security Academy", kind:"Guided learning", url:"https://portswigger.net/web-security", note:"Free structured web-security lessons and authorized practice labs." },
  { title:"GitHub Skills", kind:"Interactive practice", url:"https://skills.github.com/", note:"Hands-on GitHub exercises using real repository workflows." },
  { title:"CS50x", kind:"Computer science", url:"https://cs50.harvard.edu/x/", note:"A rigorous introduction to computer science and programming." },
  { title:"C++ reference", kind:"Documentation", url:"https://en.cppreference.com/w/", note:"Language and standard-library reference for C++." },
  { title:"roadmap.sh", kind:"Community roadmaps", url:"https://roadmap.sh/", note:"Explore role-based and foundational learning maps." }
];

export default function Home() {
  const [tab, setTab] = useState("Overview");
  const [quests, setQuests] = useState(initialQuests);
  const [goal, setGoal] = useState("Software Engineering + Cybersecurity foundations");
  const [role, setRole] = useState("Software Engineer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [newQuest, setNewQuest] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("cq-quests");
    if (saved) try { setQuests(JSON.parse(saved)); } catch {}
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user?.email ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user?.email ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);

  const completed = quests.filter(q => q.done).length;
  const xp = quests.filter(q => q.done).reduce((sum,q) => sum + q.xp, 0);
  const progress = Math.round(completed / Math.max(quests.length,1) * 100);
  const today = useMemo(() => new Intl.DateTimeFormat("en", { weekday:"long", month:"short", day:"numeric" }).format(new Date()), []);

  function toggleQuest(id: string) {
    const next = quests.map(q => q.id === id ? {...q, done:!q.done} : q);
    setQuests(next); localStorage.setItem("cq-quests", JSON.stringify(next));
  }
  function addQuest() {
    if (!newQuest.trim()) return;
    const next = [...quests, { id: crypto.randomUUID(), title:newQuest.trim(), detail:"Personal quest", area:"Custom", xp:25, done:false }];
    setQuests(next); localStorage.setItem("cq-quests", JSON.stringify(next)); setNewQuest("");
  }
  async function auth(mode: "signin" | "signup") {
    if (!supabase) { setNotice("Connect Supabase by adding the environment variables to enable accounts and cloud sync."); return; }
    setBusy(true); setNotice("");
    const result = mode === "signup"
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    setNotice(result.error?.message ?? (mode === "signup" ? "Check your email to confirm your account." : "Signed in."));
    setBusy(false);
  }

  return <main className="shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brand-mark">CQ</span><span>CAREER<span className="muted"> QUEST</span></span></a>
      <div className="world-label">YOUR WORLD</div>
      {["Overview","Roadmaps","Daily quests","Resources","Progress"].map(item => <button key={item} className={tab===item?"nav active":"nav"} onClick={()=>setTab(item)}><span>{({Overview:"▦",Roadmaps:"⌘","Daily quests":"⚔",Resources:"▤",Progress:"◈"} as Record<string,string>)[item]}</span>{item}</button>)}
      <div className="sidebar-bottom"><div className="avatar">✦</div><div><b>Explorer</b><small>{user ?? "Guest profile"}</small></div></div>
    </aside>

    <section className="main">
      <header className="topbar"><div><span className="crumb">WORLD / </span><b>{tab.toUpperCase()}</b></div><div className="top-right"><span className="date">{today}</span><span className="level">LEVEL {Math.floor(xp/100)+1}</span></div></header>
      {tab === "Overview" && <>
        <section className="hero">
          <div className="hero-copy"><div className="eyebrow"><span className="dot"/> YOUR NEXT CHAPTER STARTS HERE</div><h1>Build skills.<br/><em>Unlock your future.</em></h1><p>A flexible learning world for every role, every goal, and every next step.</p><button className="primary" onClick={()=>setTab("Daily quests")}>Continue your quest <span>→</span></button></div>
          <div className="hero-art"><div className="sun"/><div className="mountain m1"/><div className="mountain m2"/><div className="pixel-tree">♣</div><div className="chest">▣</div><div className="art-caption">LEARN • BUILD • LEVEL UP</div></div>
        </section>
        <div className="stats">
          <div className="stat"><span className="stat-icon">✧</span><div><small>TOTAL XP</small><b>{xp}</b><span>Keep earning</span></div></div>
          <div className="stat"><span className="stat-icon">⚑</span><div><small>QUESTS DONE</small><b>{completed}/{quests.length}</b><span>One step at a time</span></div></div>
          <div className="stat"><span className="stat-icon">◈</span><div><small>ROADMAP PROGRESS</small><b>{progress}%</b><span>Across your quests</span></div></div>
        </div>
        <div className="section-heading"><div><div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>Your active worlds</h2></div><button className="text-button" onClick={()=>setTab("Roadmaps")}>View all roadmaps →</button></div>
        <div className="path-grid">{paths.map((p,i)=><article className="path-card" key={p.tag}><div className={"path-symbol "+(i?"purple":"green")}>{i?"⌘":"⌬"}</div><span className="tag">{p.tag} PATH</span><h3>{p.name}</h3><p>{p.description}</p><div className="stage-line"><span style={{width:i?"8%":"12%"}}/></div><small>{p.stages.length} learning stages · Self-paced</small><button className="card-link" onClick={()=>setTab("Roadmaps")}>Explore path <span>↗</span></button></article>)}</div>
        <div className="section-heading"><div><div className="eyebrow">TODAY'S CHECKLIST</div><h2>Daily quests</h2></div><button className="text-button" onClick={()=>setTab("Daily quests")}>Open quest board →</button></div>
        <QuestList quests={quests.slice(0,3)} onToggle={toggleQuest}/>
      </>}
      {tab === "Roadmaps" && <><div className="page-intro"><div className="eyebrow">CHOOSE YOUR ADVENTURE</div><h1>Your learning roadmaps</h1><p>Start with a template, then adapt it to the role you want. Add more paths at any time.</p></div><div className="path-grid">{paths.map((p,i)=><article className="path-card" key={p.tag}><div className={"path-symbol "+(i?"purple":"green")}>{i?"⌘":"⌬"}</div><span className="tag">{p.tag} PATH</span><h3>{p.name}</h3><p>{p.description}</p><ol className="stages">{p.stages.map((s,n)=><li key={s}><span>{String(n+1).padStart(2,"0")}</span>{s}</li>)}</ol></article>)}</div><section className="panel customize"><div><div className="eyebrow">MAKE IT YOURS</div><h2>Set your career target</h2><p>These are personal settings for this browser for now; cloud profile sync will be enabled after Supabase setup.</p></div><label>Target role<input value={role} onChange={e=>setRole(e.target.value)} placeholder="e.g. Backend Developer"/></label><label>Learning goal<input value={goal} onChange={e=>setGoal(e.target.value)}/></label></section></>}
      {tab === "Daily quests" && <><div className="page-intro"><div className="eyebrow">SMALL STEPS, REAL PROGRESS</div><h1>Quest board</h1><p>Finish a task to earn XP. Create your own quests and make the plan fit your week.</p></div><div className="quest-summary"><b>{completed} / {quests.length} completed</b><div className="progress"><span style={{width:progress+"%"}}/></div><span>{progress}%</span></div><QuestList quests={quests} onToggle={toggleQuest}/><div className="add-row"><input value={newQuest} onChange={e=>setNewQuest(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addQuest()} placeholder="Add a custom learning quest…"/><button className="primary" onClick={addQuest}>Add quest +</button></div></>}
      {tab === "Resources" && <><div className="page-intro"><div className="eyebrow">CURATED KNOWLEDGE CHESTS</div><h1>Learning resources</h1><p>Hand-picked starting points. Follow source guidance and practice only in authorized environments.</p></div><div className="resource-grid">{resources.map((r,i)=><a className="resource" href={r.url} target="_blank" rel="noreferrer" key={r.title}><div className="resource-top"><span className="tag">{r.kind}</span><span>↗</span></div><h3>{r.title}</h3><p>{r.note}</p><small>OPEN RESOURCE</small></a>)}</div></>}
      {tab === "Progress" && <><div className="page-intro"><div className="eyebrow">YOUR JOURNEY SO FAR</div><h1>Progress & profile</h1><p>Review completed quests and shape the next milestone.</p></div><div className="stats"><div className="stat"><span className="stat-icon">✧</span><div><small>TOTAL XP</small><b>{xp}</b></div></div><div className="stat"><span className="stat-icon">⚑</span><div><small>COMPLETED</small><b>{completed}</b></div></div><div className="stat"><span className="stat-icon">◈</span><div><small>COMPLETION</small><b>{progress}%</b></div></div></div><section className="panel"><div className="eyebrow">ACCOUNT & CLOUD SYNC</div><h2>{user ? "You're signed in" : "Save your world across devices"}</h2><p>{user ?? "Create an account or sign in once Supabase is connected. Guest progress currently stays in this browser."}</p>{!user&&<div className="auth-form"><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address"/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (at least 6 characters)"/><div className="auth-actions"><button className="primary" disabled={busy} onClick={()=>auth("signup")}>Create account</button><button className="secondary" disabled={busy} onClick={()=>auth("signin")}>Sign in</button></div></div>}{user&&<button className="secondary" onClick={()=>supabase?.auth.signOut()}>Sign out</button>}{notice&&<p className="notice">{notice}</p>}</section><WeeklyReview/></>}
      <footer>CAREER QUEST <span>•</span> A WORLD BUILT ONE SKILL AT A TIME</footer>
    </section>
  </main>;
}

function QuestList({quests,onToggle}:{quests:Quest[];onToggle:(id:string)=>void}) {
  return <div className="quest-list">{quests.map(q=><div className={"quest "+(q.done?"done":"")} key={q.id}><button className="check" onClick={()=>onToggle(q.id)} aria-label={q.done?"Mark incomplete":"Complete quest"}>{q.done?"✓":""}</button><div className="quest-copy"><b>{q.title}</b><small>{q.detail}</small></div><span className="tag">{q.area}</span><strong>+{q.xp} XP</strong></div>)}</div>;
}
function WeeklyReview() {
  const [reflection,setReflection] = useState("");
  return <section className="panel review"><div className="eyebrow">WEEKLY CAMPFIRE</div><h2>Reflect and reset</h2><p>What did you learn this week? What will you try next?</p><textarea value={reflection} onChange={e=>setReflection(e.target.value)} placeholder="Write a short reflection…"/><small>Reflection stays in this browser until cloud sync is connected.</small></section>;
}
