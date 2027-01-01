"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getQuestGuide } from "@/lib/learning-guides";

type Quest = { id?: string; task_key: string; day_number: number; title: string; detail: string; track: string; completed: boolean; completed_at?: string | null; resource_url?: string | null };
type Review = { wins: string; blockers: string; next_focus: string };

const cyberDays = [
  "How the internet and networks fit together","OSI and TCP/IP models","IPv4, private ranges and subnet concepts","MAC addresses, switches and routers","DNS and DHCP workflows","HTTP, HTTPS and TLS concepts","Weekly recap: map a simple network",
  "Confidentiality, integrity and availability","Threats, vulnerabilities and risk","Authentication and multi-factor authentication","Authorization and least privilege","Encryption, hashing and certificates","Backups, recovery and security policies","Weekly recap: explain a basic security plan",
  "Linux distributions and terminal orientation","Filesystem navigation and paths","Files, directories and safe file operations","Users, groups and permissions","Processes and services","Package managers and updates","Environment variables and shell basics","Read system logs and timestamps","SSH concepts and secure remote administration","Linux networking commands in a local lab","Shell scripts: variables and loops","System hardening concepts","Review permissions and log examples","Weekly recap: Linux notes and quiz",
  "Python syntax, variables and data types","Conditions and loops","Functions and reusable code","Lists, tuples and dictionaries","Strings and text processing","Read and write local files","CSV and JSON data formats","Exceptions and input validation","Modules, packages and virtual environments","Use Python to summarize sample log files","Regular expressions for simple text matching","Write clear functions and basic tests","Review debugging and documentation","Weekly recap: build a small log-summary script",
  "What packet captures contain","Ethernet, IP and TCP/UDP overview","DNS request and response fields","HTTP request metadata and TLS basics","Use a provided sample capture to identify protocols","Understand ports and service names","TCP connection lifecycle concepts","Recognize common network baselines","Read timestamps and conversation summaries","Compare normal and unusual sample traffic","Understand IDS/IPS alert context","Suricata concepts and rule purpose (high level)","Document a traffic observation","Weekly recap: explain a sample capture",
  "Why version control matters","Git repositories and working trees","Stage and commit changes","Branches and merge concepts","Resolve a simple practice conflict","Write a useful README and lab notes","Weekly recap: publish a learning portfolio",
  "What logs are and why they matter","Windows and Linux event categories","Timestamps, severity and event context","SIEM concepts and data pipelines","Search and filter sample events","Alert triage: validate before escalating","Weekly recap: write a sample alert triage note",
  "Cloud shared responsibility model","Identity and access management basics","Storage permissions and data protection","Network security groups and firewalls (concepts)","Cloud audit logs and monitoring","Secure configuration and change review","Weekly recap: cloud security checklist",
  "Review networking concepts","Review security principles","Review Linux commands and permissions","Review Python foundations","Review packet and log analysis","Review Git workflow and documentation","Review cloud and SIEM concepts",
  "Build a defensive asset inventory for a sample environment","Write a simple risk register for a fictional small organization","Review a sample authentication log and summarize patterns","Create a security awareness checklist","Write an incident timeline from a provided fictional case","Final review: record strengths, gaps and next learning goals"
];

const sdeDays = [
  "C++ setup, compiler and first program","Variables, types and input/output","Operators, conditions and loops","Functions, parameters and return values","Arrays and strings","Debugging and reading compiler errors","Weekly recap: solve five beginner problems",
  "Pointers and references","Structs, classes and objects","Encapsulation and constructors","Inheritance and polymorphism","Composition and clean interfaces","STL vectors, maps and sets","Weekly recap: small C++ console project",
  "Big-O time complexity","Space complexity and trade-offs","Arrays and two-pointer patterns","Hash maps and frequency counting","Stacks and queues","Linked lists","Weekly recap: explain complexity out loud",
  "Binary search and sorting","Recursion and backtracking concepts","Trees and traversals","Heaps and priority queues","Graphs and BFS/DFS concepts","Dynamic programming foundations","Weekly recap: solve and review practice problems",
  "Solve: Two Sum and explain the hash-map approach","Solve: Contains Duplicate and compare set versus sorting","Solve: Valid Anagram with character frequencies","Solve: Group Anagrams using canonical keys","Solve: Top K Frequent Elements with a heap or buckets","Solve: Product of Array Except Self without division","Solve: Longest Consecutive Sequence in linear time","Solve: Valid Sudoku with row and column sets","Solve: Encode and Decode Strings","Solve: Best Time to Buy and Sell Stock","Solve: Maximum Subarray with Kadane’s algorithm","Solve: Majority Element and voting intuition","Solve: Valid Palindrome with two pointers","Solve: Two Sum II on a sorted array","Solve: 3Sum with sorting and two pointers","Solve: Container With Most Water","Solve: Trapping Rain Water","Solve: Remove Duplicates from Sorted Array","Solve: Move Zeroes in place","Solve: Longest Substring Without Repeating Characters","Solve: Longest Repeating Character Replacement","Solve: Permutation in String","Solve: Minimum Window Substring","Solve: Sliding Window Maximum","Solve: Valid Parentheses","Solve: Min Stack","Solve: Evaluate Reverse Polish Notation","Solve: Daily Temperatures with a monotonic stack","Solve: Car Fleet","Solve: Largest Rectangle in Histogram","Solve: Binary Search and define loop invariants","Solve: Search a 2D Matrix","Solve: Koko Eating Bananas","Solve: Find Minimum in Rotated Sorted Array","Solve: Search in Rotated Sorted Array","Solve: Time Based Key Value Store","Solve: Reverse Linked List iteratively and recursively","Solve: Merge Two Sorted Lists","Solve: Linked List Cycle","Solve: Reorder List","Solve: Remove Nth Node From End of List","Solve: Add Two Numbers","Solve: Copy List With Random Pointer","Solve: LRU Cache","Solve: Invert Binary Tree","Solve: Maximum Depth of Binary Tree","Solve: Diameter of Binary Tree","Solve: Balanced Binary Tree","Solve: Same Tree and Subtree of Another Tree","Solve: Lowest Common Ancestor in a BST","Solve: Binary Tree Level Order Traversal","Solve: Binary Tree Right Side View","Solve: Validate Binary Search Tree","Solve: Kth Smallest Element in a BST","Solve: Implement Trie and prefix search","Solve: Design Add and Search Words Data Structure","Solve: Kth Largest Element in a Stream","Solve: Find Median from Data Stream","Solve: Subsets and backtracking","Solve: Combination Sum","Solve: Permutations","Solve: Word Search","Solve: Number of Islands using BFS/DFS",
  "SQL basics and relational models","Keys, joins and normalization","Transactions and indexes","Operating system processes and threads","Memory and virtual memory concepts","Networking for software engineers","Weekly recap: connect core CS concepts",
  "Git branches and pull requests","Unit testing and test cases","HTTP, APIs and JSON","Debugging and code review","Project planning and README writing","Build a small portfolio project","Final review: document what you built",
  "DBMS: relational model, tables and constraints","Primary keys, foreign keys and candidate keys","SQL SELECT, filtering, sorting and grouping","SQL joins: inner, left, right and self joins","Subqueries, CTEs and window functions","Database normalization: 1NF, 2NF and 3NF","Transactions and ACID properties","Indexes, query plans and performance basics","Concurrency control and isolation levels","Operating systems: kernel and user mode","Process lifecycle and process scheduling","Threads, concurrency and context switching","CPU scheduling algorithms and trade-offs","Critical sections, mutexes and semaphores","Deadlocks: conditions, prevention and recovery","Memory allocation and address spaces","Paging, segmentation and virtual memory","File systems, directories and permissions","Computer networks: OSI and TCP/IP models","IPv4 addressing, subnetting and routing","TCP versus UDP and connection lifecycle","DNS, DHCP and common network services","HTTP methods, status codes and headers","HTTPS, TLS and certificate basics","REST APIs, JSON and client-server design","Git collaboration, branching and code review","Testing strategy, debugging and CI fundamentals",
  "Object-oriented design: SOLID principles and trade-offs","C++ object lifetime, RAII and smart pointers","Copy constructors, move semantics and value categories","Templates, generic programming and type safety","STL iterators, algorithms and complexity guarantees","Exception safety and resource management","SQL aggregate functions, GROUP BY and HAVING","SQL constraints, defaults and data integrity","Views, stored procedures and triggers: use cases","Database isolation levels and anomaly examples","Optimistic versus pessimistic concurrency","B-tree indexes and composite index design","Query optimization and reading an execution plan","Database replication, backups and recovery concepts","Process versus thread: practical trade-offs","User threads, kernel threads and scheduling","Context switching and CPU utilization","Synchronization: race conditions and atomicity","Semaphores, monitors and condition variables","Deadlock detection and avoidance examples","Virtual memory, page tables and TLB","Page replacement algorithms and working sets","Stack, heap and memory allocation","File descriptors, system calls and I/O","Linux process tools and basic shell workflows","OSI layers with a real request walkthrough","Ethernet, MAC addressing and ARP","Subnet masks, CIDR and subnet calculations","Routing tables and default gateways","TCP handshake, teardown and retransmission concepts","UDP use cases and reliability trade-offs","DNS resolution and caching","DHCP lease process and address assignment","HTTP request/response lifecycle","HTTP cookies, sessions and caching headers","TLS handshake and certificate validation","Proxy, reverse proxy and load balancer concepts","REST API design, status codes and pagination","Web sockets and real-time communication concepts","Git merge versus rebase and conflict resolution","Unit, integration and end-to-end testing","Test doubles, mocks and boundary cases","Debugging with logs, breakpoints and minimal reproductions","Code review: readability, correctness and security","CI pipelines, build checks and release basics","System design: requirements, constraints and bottlenecks","Caching, queues and asynchronous processing","Project documentation and technical communication"
];

const normalizeTasks = (items: Quest[]): Quest[] => items.map(t => { const index=Number(t.task_key.replace(/^(sde-|cyber-)/,"")); return {...t,day_number:Number.isFinite(index)?index:t.day_number,track:t.task_key.startsWith("cyber-")?"SOC Analyst":index<=90?"DSA":"Core CS"}; });

const makeStarterTasks = (): Quest[] => [
  ...cyberDays.map((title, i) => ({ task_key: "cyber-" + (i + 1), day_number: i + 1, title, detail: "Learn the concept, practise with sample data or a safe local exercise, then write a short note.", track: "SOC Analyst", completed: false })),
  ...sdeDays.map((title, i) => ({ task_key: "sde-" + (i + 1), day_number: i + 1, title, detail: "Study the concept, write code, test edge cases and explain your reasoning.", track: i < 90 ? "DSA" : "Core CS", completed: false }))
];

const resources = [
  {title:"90 Days of Cybersecurity",provider:"Farhan Ashraf · GitHub",type:"Community roadmap",url:"https://github.com/farhanashrafdev/90DaysOfCyberSecurity",note:"A 90-day sequence spanning networking, security principles, Linux, Python, traffic analysis, Git, ELK/SIEM concepts, cloud and review. Used as a sequencing reference."},
  {title:"NIST NICE Framework",provider:"NIST",type:"Career framework",url:"https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center",note:"Maps cybersecurity work roles to tasks, knowledge and skills."},
  {title:"NIST free learning directory",provider:"NIST NICE",type:"Learning directory",url:"https://www.nist.gov/itl/applied-cybersecurity/nice/free-and-low-cost-online-cybersecurity-learning-content",note:"A maintained collection of free and low-cost cybersecurity learning options."},
  {title:"Introduction to Cybersecurity",provider:"Cisco Networking Academy",type:"Beginner course",url:"https://www.netacad.com/courses/introduction-to-cybersecurity?courseLang=en-US",note:"Beginner course on threats, privacy, organizational protection and career paths."},
  {title:"Web Security Academy",provider:"PortSwigger",type:"Guided learning",url:"https://portswigger.net/web-security",note:"Free web security lessons and purpose-built, authorized practice labs."},
  {title:"OWASP Web Security Testing Guide",provider:"OWASP",type:"Application security",url:"https://owasp.org/www-project-web-security-testing-guide/",note:"Structured guidance for understanding and verifying web application security."},
  {title:"MITRE ATT&CK",provider:"MITRE",type:"Defensive reference",url:"https://attack.mitre.org/",note:"A knowledge base used to understand adversary behaviors and support defensive analysis."},
  {title:"Learn C++",provider:"LearnCpp",type:"Programming",url:"https://www.learncpp.com/",note:"Detailed C++ lessons from fundamentals through advanced language features."},
  {title:"C++ reference",provider:"cppreference",type:"Documentation",url:"https://en.cppreference.com/w/",note:"Reference for the C++ language and standard library."},
  {title:"OpenDSA",provider:"Virginia Tech",type:"Data structures & algorithms",url:"https://opendsa-server.cs.vt.edu/",note:"Interactive open educational material for algorithms and data structures."},
  {title:"CS50x",provider:"Harvard",type:"Computer science",url:"https://cs50.harvard.edu/x/",note:"Introductory computer science course with problem sets and projects."},
  {title:"Operating Systems: Three Easy Pieces",provider:"OSTEP",type:"Operating systems",url:"https://pages.cs.wisc.edu/~remzi/OSTEP/",note:"Free online textbook covering virtualization, concurrency and persistence."},
  {title:"Computer networking course resources",provider:"Kurose & Ross",type:"Networking",url:"https://gaia.cs.umass.edu/kurose_ross/index.php",note:"Companion resources for learning computer networking fundamentals."},
  {title:"Pro Git book",provider:"Git SCM",type:"Developer tools",url:"https://git-scm.com/book/en/v2",note:"The official Pro Git book, available to read online."},
  {title:"Microsoft interview guidance",provider:"Microsoft Careers",type:"Interview preparation",url:"https://careers.microsoft.com/v2/global/en/hiring-tips.html",note:"Official interview preparation advice. Hiring stages vary by role, team and location."},
  {title:"GitHub Careers",provider:"GitHub",type:"Career research",url:"https://www.github.careers/",note:"Official careers site for researching current openings and hiring information."}
];


const cyberWeeks = [
  ["Networking foundations","Explain the internet, OSI/TCP-IP, IP addressing, switching, DNS, DHCP and HTTPS.","Draw a labelled home-network diagram and explain one DNS-to-HTTPS request."],
  ["Security foundations","Explain CIA, risk, threats, authentication, least privilege, encryption and backups.","Write a one-page security plan for a fictional student club."],
  ["Linux foundations","Navigate files, understand permissions, processes, services, packages, shell and SSH.","Create a Linux command notebook with safe examples and permission explanations."],
  ["Python foundations","Use variables, conditions, loops, functions, collections, files, CSV/JSON, exceptions and tests.","Build a Python script that summarises a supplied sample log file."],
  ["Network traffic analysis","Understand packets, DNS/HTTP fields, TCP/UDP, ports, baselines and alert context.","Annotate a provided sample packet capture and write an evidence-based observation."],
  ["Git and documentation","Use repositories, commits, branches, merges and clear READMEs.","Publish a learning portfolio repository with notes and project instructions."],
  ["Logs and SIEM","Understand event categories, timestamps, severity, search, alert triage and SIEM pipelines.","Write a fictional SOC alert triage note separating facts from assumptions."],
  ["Cloud security basics","Understand shared responsibility, IAM, storage permissions, firewalls and audit logs.","Create a cloud security configuration checklist for a fictional app."],
  ["Consolidation week","Revisit networking, security, Linux, Python, traffic analysis, Git and SIEM.","Complete a self-test and record three strengths and three topics to revisit."],
  ["Defensive portfolio projects","Apply asset inventory, risk assessment, authentication log review and security awareness.","Create a small defensive portfolio with an asset list, risk register and awareness checklist."],
  ["Incident documentation","Practise building a clear timeline from a supplied fictional incident.","Write an incident timeline with evidence, unknowns and recommended next checks."],
  ["Final consolidation","Review your notes, explain key concepts aloud and close knowledge gaps.","Record a short portfolio walkthrough and next learning goals."]
];
const sdeWeeks = [
  ["C++ foundations","Set up C++, practise variables, input/output, conditions, loops, functions, arrays and debugging.","Build a menu-driven C++ utility and solve five beginner problems independently."],
  ["C++ object-oriented programming","Understand pointers, references, structs, classes, constructors, encapsulation, inheritance and STL.","Build a small console-based library or task manager using classes and STL containers."],
  ["DSA patterns I","Learn Big-O, arrays, two pointers, hash maps, stacks, queues and linked lists.","Solve a small set of array/hash/stack problems; record approach and complexity."],
  ["DSA patterns II","Practise binary search, sorting, recursion, trees, heaps, graphs and DP foundations.","Implement binary search and tree traversals; solve selected problems without hints."],
  ["Core CS foundations","Learn SQL, relational models, joins, normalization, transactions, OS processes, memory and networking.","Build the placement-tracker SQL schema and explain OS/networking fundamentals."],
  ["Developer workflow and portfolio","Use Git branches, testing, HTTP/JSON APIs, debugging, code review and project documentation.","Finish and publish a small portfolio project with tests, README and demo screenshots."]
];
const weeklyVideoLinks = {
  networking: "https://www.professormesser.com/get-n10-009-network-plus-certified/",
  linux: "https://www.youtube.com/playlist?list=PLLKT__MCUeiwfK18Io6kvwrrhqQyQnV5W",
  python: "https://www.youtube.com/watch?v=rfscVS0vtbw",
  wireshark: "https://unit42.paloaltonetworks.com/wireshark-workshop-videos/",
  cpp: "https://www.youtube.com/watch?v=8jLOx1hD3_o",
  sql: "https://www.youtube.com/watch?v=HXV3zeQKqGY"
};

const tabs = ["Today","Plan","Progress","Settings"];

type PlanSettings = { startDate: string; studyDays: number[]; dailyMinutes: number; status: "active" | "paused" };
const localDate = (d: Date) => [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const defaultSettings: PlanSettings = { startDate: localDate(new Date()), studyDays: [1,2,3,4,5], dailyMinutes: 120, status: "active" };
const dateFromKey = (key: string) => { const [y,m,d]=key.split("-").map(Number); return new Date(y,m-1,d); };
const addDays = (key: string, n: number) => { const d=dateFromKey(key); d.setDate(d.getDate()+n); return localDate(d); };
const prettyDate = (key: string) => dateFromKey(key).toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"short",year:"numeric"});
const studyIndexOnDate = (start: string, target: string, days: number[]) => { let count=0; for(let d=start;d<target;d=addDays(d,1)) if(days.includes(dateFromKey(d).getDay())) count++; return count; };


export default function Home() {
  const [tab,setTab] = useState("Today");
  const [planSettings,setPlanSettings] = useState<PlanSettings>(defaultSettings);
  const [tasks,setTasks] = useState<Quest[]>(makeStarterTasks());
  const [sessionEmail,setSessionEmail] = useState<string|null>(null);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [authMode,setAuthMode] = useState<"signup"|"signin">("signup");
  const [goal,setGoal] = useState("");
  const [goalTrack,setGoalTrack] = useState("Software Engineering");
  const [goals,setGoals] = useState<{id:string;title:string;track:string}[]>([]);
  const [review,setReview] = useState<Review>({wins:"",blockers:"",next_focus:""});
  const [search,setSearch] = useState("");
  const [filter,setFilter] = useState("All");
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState(false);
  const [applications,setApplications] = useState<{id:string;company:string;role:string;status:string;followUp:string;notes:string}[]>([]);
  const [applicationDraft,setApplicationDraft] = useState({company:"",role:"",status:"Wishlist",followUp:"",notes:""});
  const [testRecords,setTestRecords] = useState<{id:string;name:string;score:number;total:number;weak:string;date:string}[]>([]);
  const [testDraft,setTestDraft] = useState({name:"",score:"",total:"10",weak:""});
  const [focusSeconds,setFocusSeconds] = useState(1500);
  const [focusActive,setFocusActive] = useState(false);
  const [focusSessions,setFocusSessions] = useState<{date:string;minutes:number}[]>([]);
  const [revisionMarks,setRevisionMarks] = useState<Record<string,number[]>>({});
  const [independentSolves,setIndependentSolves] = useState<Record<string,boolean>>({});
  const [backup,setBackup] = useState("");
  const [projectNotes,setProjectNotes] = useState<Record<string,string>>({});
  const [theme,setTheme] = useState<"light"|"dark">("light");

  useEffect(() => { try {
    const raw=localStorage.getItem("career-quest-settings"); if(raw) setPlanSettings({...defaultSettings,...JSON.parse(raw)});
    const extra=JSON.parse(localStorage.getItem("career-quest-extras")||"{}");
    setApplications(extra.applications||[]);setTestRecords(extra.testRecords||[]);setFocusSessions(extra.focusSessions||[]);setRevisionMarks(extra.revisionMarks||{});setIndependentSolves(extra.independentSolves||{});setTheme(extra.theme==="dark"?"dark":"light");setProjectNotes(extra.projectNotes||{});
  } catch { setNotice("Saved settings could not be read; defaults are being used."); } },[]);
  useEffect(()=>{try{localStorage.setItem("career-quest-extras",JSON.stringify({applications,testRecords,focusSessions,revisionMarks,independentSolves,theme,projectNotes}));}catch{setNotice("Could not save additional data. Export a backup.");}},[applications,testRecords,focusSessions,revisionMarks,independentSolves,theme,projectNotes]);
  useEffect(()=>{document.body.dataset.theme=theme;},[theme]);
  useEffect(()=>{if(!focusActive)return;const id=window.setInterval(()=>setFocusSeconds(s=>{if(s<=1){window.clearInterval(id);setFocusActive(false);setFocusSessions(old=>[...old,{date:localDate(new Date()),minutes:25}]);setNotice("25-minute focus session saved.");return 0;}return s-1}),1000);return()=>window.clearInterval(id)},[focusActive]);

  useEffect(() => {
    try { const saved = localStorage.getItem("career-quest-tasks"); if (saved) { const parsed=JSON.parse(saved); if(Array.isArray(parsed)){const savedTasks=normalizeTasks(parsed);const byKey=new Map(savedTasks.map(t=>[t.task_key,t]));setTasks(normalizeTasks(makeStarterTasks().map(t=>byKey.get(t.task_key)||t)));} } } catch { setNotice("Saved task progress could not be read. The starter plan is loaded."); }
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => setSessionEmail(data.session?.user.email ?? null));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,session) => setSessionEmail(session?.user.email ?? null));
    return () => subscription.unsubscribe();
  },[]);

  useEffect(() => {
    if (!supabase || !sessionEmail) return;
    let active = true;
    (async () => {
      const {data:{user}} = await supabase.auth.getUser();
      if (!user) return;
      await supabase.from("profiles").upsert({id:user.id,display_name:user.email?.split("@")[0] ?? "Learner"});
      const {data:stored,error} = await supabase.from("tasks").select("*").order("day_number");
      if (error) { setNotice("Could not load saved progress. Please check the database setup."); return; }
      if (!active) return;
      const starter=makeStarterTasks();
      const existing=(stored||[]) as Quest[];
      const existingKeys=new Set(existing.map(t=>t.task_key));
      const missing=starter.filter(t=>!existingKeys.has(t.task_key)).map(t=>({...t,user_id:user.id}));
      let added:Quest[]=[];
      if(missing.length){const {data:inserted,error:insertError}=await supabase.from("tasks").insert(missing).select("*");if(insertError){setNotice("New curriculum topics could not be added to your account. Existing progress is still available.");}else added=(inserted||[]) as Quest[];}
      if(active){const byKey=new Map([...existing,...added].map(t=>[t.task_key,t]));setTasks(normalizeTasks(starter.map(t=>byKey.get(t.task_key)||t)));}
      const {data:goalRows} = await supabase.from("goals").select("id,title,track").order("created_at");
      if (goalRows && active) setGoals(goalRows);
    })();
    return () => { active = false; };
  },[sessionEmail]);

  const completed = tasks.filter(t=>t.completed).length;
  const totalXp = completed * 25;
  const progress = Math.round(completed / Math.max(tasks.length,1) * 100);
  const nextTask = tasks.find(t=>!t.completed);
  const filteredTasks = tasks.filter(t=>filter==="All" || t.track===filter);
  const shownResources = resources.filter(r=>(r.title+" "+r.provider+" "+r.type).toLowerCase().includes(search.toLowerCase()));
  const todayKey=localDate(new Date());
  const weekStart=addDays(todayKey,-((dateFromKey(todayKey).getDay()+6)%7));
  const todayIndex=studyIndexOnDate(planSettings.startDate,todayKey,planSettings.studyDays);
  const tasksForDate=(date:string):Quest[]=>{if(planSettings.status!=="active"||date<planSettings.startDate||!planSettings.studyDays.includes(dateFromKey(date).getDay()))return [];const n=studyIndexOnDate(planSettings.startDate,date,planSettings.studyDays)+1;const pick=(prefix:string,first:number,last:number)=>tasks.filter(t=>t.task_key.startsWith(prefix)).map(t=>({task:t,index:Number(t.task_key.slice(prefix.length))})).filter(x=>Number.isFinite(x.index)&&x.index>=first&&x.index<=last).sort((a,b)=>a.index-b.index).find(x=>!x.task.completed)?.task;return [pick("sde-",1,Math.min(n,90)),pick("sde-",91,Math.min(n+90,180)),pick("cyber-",1,Math.min(n,90))].filter(Boolean) as Quest[];};
  const isStudyDay=planSettings.studyDays.includes(new Date().getDay()) && todayKey>=planSettings.startDate;
  const todayTasks=isStudyDay?tasksForDate(todayKey):[];
  const weekDays=Array.from({length:7},(_,i)=>addDays(weekStart,i));
  const weekStudyIndex=studyIndexOnDate(planSettings.startDate,weekStart,planSettings.studyDays);
  const curriculumWeek=Math.floor(weekStudyIndex/7)+1;
  const cyberWeek=cyberWeeks[Math.min(curriculumWeek-1,cyberWeeks.length-1)];
  const sdeWeek=sdeWeeks[Math.min(curriculumWeek-1,sdeWeeks.length-1)];
  const weekPlan=weekDays.map(date=>({date,items:tasksForDate(date)}));

  async function toggleTask(task:Quest) {
    const done = !task.completed;
    const updated = tasks.map(t=>t.task_key===task.task_key?{...t,completed:done,completed_at:done?new Date().toISOString():null}:t);
    if(!done&&task.track==="DSA")setIndependentSolves(old=>({...old,[task.task_key]:false}));
    setTasks(updated);
    if (supabase && sessionEmail && task.id) {
      const {error} = await supabase.from("tasks").update({completed:done,completed_at:done?new Date().toISOString():null}).eq("id",task.id);
      if (error) { setTasks(tasks); setNotice("Progress could not be synced. Your previous task status was restored."); }
    } else if (!sessionEmail) {
      try { localStorage.setItem("career-quest-tasks",JSON.stringify(updated)); }
      catch { setTasks(tasks); setNotice("Browser storage failed. Your previous task status was restored."); }
    }
  }

  async function updateTask(taskKey:string,patch:Partial<Pick<Quest,"title"|"detail"|"resource_url">>) { const previous=tasks;const updated=tasks.map(t=>t.task_key===taskKey?{...t,...patch}:t);setTasks(updated);try{const target=tasks.find(t=>t.task_key===taskKey);if(supabase&&sessionEmail&&target?.id){const {error}=await supabase.from("tasks").update(patch).eq("id",target.id);if(error)throw error;}else localStorage.setItem("career-quest-tasks",JSON.stringify(updated));setNotice("Task updated.");}catch{setTasks(previous);setNotice("Task could not be saved. The previous version was restored.");} }

  function toggleIndependent(task:Quest) { setIndependentSolves(old=>({...old,[task.task_key]:!old[task.task_key]})); }

  const revisionDue=tasks.flatMap(task=>{if(!task.completed||!task.completed_at)return [];const completedDate=localDate(new Date(task.completed_at));return [1,3,7,21].filter(day=>addDays(completedDate,day)<=todayKey&&!(revisionMarks[task.task_key]||[]).includes(day)).map(day=>({task,day,dueDate:addDays(completedDate,day)}));});

  function markRevision(taskKey:string,day:number) { setRevisionMarks(old=>({...old,[taskKey]:[...(old[taskKey]||[]),day]})); }

  async function authenticate(e:React.FormEvent) {
    e.preventDefault(); if (!supabase) {setNotice("Cloud sign-in is not configured yet. Demo progress is saved in this browser.");return;}
    setBusy(true);setNotice("");
    const result = authMode==="signup" ? await supabase.auth.signUp({email,password}) : await supabase.auth.signInWithPassword({email,password});
    setBusy(false);setNotice(result.error?.message ?? (authMode==="signup"?"Account created. Check your email if confirmation is enabled.":"Signed in successfully."));
  }

  async function addGoal(e:React.FormEvent) {
    e.preventDefault(); if(!goal.trim()) return;
    if(supabase && sessionEmail) {
      const {data:{user}} = await supabase.auth.getUser();
      if(user) {
        const {data,error} = await supabase.from("goals").insert({user_id:user.id,title:goal.trim(),track:goalTrack}).select("id,title,track").single();
        if(error){setNotice("Could not save your goal.");return;}
        setGoals([...goals,data]);
      }
    } else setGoals([...goals,{id:crypto.randomUUID(),title:goal.trim(),track:goalTrack}]);
    setGoal("");setNotice("Goal added. Your roadmap can grow as your interests change.");
  }

  async function saveReview(e:React.FormEvent) {
    e.preventDefault();
    if(supabase && sessionEmail) {
      const {data:{user}} = await supabase.auth.getUser();
      if(user) {
        const start=new Date();start.setDate(start.getDate()-start.getDay());
        const {error}=await supabase.from("weekly_reviews").upsert({user_id:user.id,week_start:start.toISOString().slice(0,10),...review},{onConflict:"user_id,week_start"});
        if(error){setNotice("Review could not be saved.");return;}
      }
    } else localStorage.setItem("career-quest-review",JSON.stringify(review));
    setNotice("Weekly review saved.");
  }

  async function signOut(){await supabase?.auth.signOut();setSessionEmail(null);}

  return <main className="shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brand-mark">CQ</span><span>CAREER<span className="muted"> QUEST</span></span></a>
      <div className="world-label">YOUR LEARNING WORLD</div>
      <nav>{tabs.map((item,i)=><button key={item} className={tab===item?"nav active":"nav"} onClick={()=>setTab(item)}><span>{["☀","▦","⌘","▤","⚔","◆","▣","✎","◈","▦","⌁","⚔","▤","◉","⚙"][i]}</span>{item}</button>)}</nav>
      <div className="side-quest"><b>Small quests. Real skills.</b><p>Build a learning habit at a pace that fits your life.</p><div className="mini-progress"><span style={{width:progress+"%"}}/></div><small>{progress}% journey complete</small></div>
      <div className="sidebar-bottom"><div className="avatar">✦</div><div><b>{sessionEmail?.split("@")[0]??"Explorer"}</b><small>{sessionEmail??"Local demo profile"}</small></div>{sessionEmail&&<button className="signout" onClick={signOut}>Sign out</button>}</div>
    </aside>
    <section className="main">
      <header className="topbar"><div><span className="crumb">WORLD / </span><b>{tab.toUpperCase()}</b></div><div className="top-right"><span className="date">{prettyDate(planSettings.startDate)} START</span><button className="theme-toggle" onClick={()=>setTheme(theme==="light"?"dark":"light")}>{theme==="light"?"☾ Dark":"☀ Light"}</button></div></header>
      {notice&&<div className="notice" role="status">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
      {tab==="Today"&&<><div className="panel focus-panel"><div><span className="eyebrow">FOCUS TIMER</span><h2>{String(Math.floor(focusSeconds/60)).padStart(2,"0")}:{String(focusSeconds%60).padStart(2,"0")}</h2><p>25-minute focus session · saved when complete</p></div><div className="focus-actions"><button className="primary" onClick={()=>{if(focusSeconds===0)setFocusSeconds(1500);setFocusActive(!focusActive)}}>{focusActive?"Pause":"Start focus"}</button><button className="secondary" onClick={()=>{setFocusActive(false);setFocusSeconds(1500)}}>Reset</button></div></div>
        <PageIntro eyebrow="YOUR DAILY WORKSPACE · DSA + CORE CS + SOC" title={prettyDate(todayKey)} desc="One page for all three tracks. Open a task for its learning steps, video, practice link and useful project work."/>
        <div className="stats"><Stat icon="◷" label="DAILY STUDY TARGET" value={(planSettings.dailyMinutes/60).toFixed(1)+" hrs"} note="Editable in Settings"/><Stat icon="✓" label="TODAY'S TASKS" value={todayTasks.filter(t=>t.completed).length+"/"+todayTasks.length} note="Tracked from your progress"/><Stat icon="⌁" label="OVERALL PROGRESS" value={progress+"%"} note="Across your plan"/></div>
        {planSettings.status==="paused"?<div className="panel"><h2>Your plan is paused</h2><p>Your progress is preserved. Resume whenever you are ready from Settings.</p><button className="primary" onClick={()=>{const next={...planSettings,status:"active" as const};setPlanSettings(next);localStorage.setItem("career-quest-settings",JSON.stringify(next));setNotice("Plan resumed.");}}>Resume plan</button></div>:todayTasks.length>0?todayTasks.map(q=><QuestRow key={q.task_key} quest={q} onToggle={toggleTask} independent={!!independentSolves[q.task_key]} onIndependent={toggleIndependent} onEdit={updateTask}/>):<div className="panel"><h2>No tasks scheduled today</h2><p>Choose your study days in Settings, or use today for rest and revision.</p></div>}
        <div className="panel"><div className="eyebrow">SPACED REVISION · 1 / 3 / 7 / 21 DAYS</div><h2>Due revisions</h2>{revisionDue.length?revisionDue.map(item=><div className="row-between" key={item.task.task_key+"-"+item.day}><span><b>{item.task.title}</b><small> · {item.day}-day revision · due {item.dueDate}</small></span><button className="secondary" onClick={()=>markRevision(item.task.task_key,item.day)}>Mark revised</button></div>):<p>No revisions due today. Completed tasks will appear here on their revision dates.</p>}</div>
        <div className="panel"><div className="eyebrow">SUGGESTED DAILY ROUTINE</div><h2>Study blocks</h2><div className="time-blocks"><div><b>45 min</b><span>DSA: learn and solve</span></div><div><b>35 min</b><span>Cybersecurity lesson</span></div><div><b>30 min</b><span>Hands-on practice or project</span></div><div><b>10 min</b><span>Notes and revision</span></div></div><p>These are suggested blocks, not recorded study hours.</p></div>
      </>}
      {tab==="Plan"&&<>
        <PageIntro eyebrow="PLAN THE NEXT SEVEN DAYS" title="Weekly work" desc="See the complete week's DSA, Core CS and SOC tasks. Expand a task to open its learning guide."/>
        <div className="panel"><div className="eyebrow">WEEK AT A GLANCE</div><h2>{prettyDate(weekStart)} – {prettyDate(weekDays[6])}</h2><p>{weekPlan.reduce((n,d)=>n+d.items.length,0)} tasks scheduled · {(planSettings.dailyMinutes*planSettings.studyDays.length/60).toFixed(1)} target hours per full week</p></div>
        <div className="weekly-curriculum">
          <div className="panel"><div className="eyebrow">DSA + CORE CS · WEEK {curriculumWeek}</div><h2>{sdeWeek[0]}</h2><p>{sdeWeek[1]}</p><b>Weekly deliverable</b><p>{sdeWeek[2]}</p><a href={curriculumWeek===5?weeklyVideoLinks.sql:weeklyVideoLinks.cpp} target="_blank" rel="noreferrer">Watch the relevant course ↗</a><a href="https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet" target="_blank" rel="noreferrer">DSA lesson and practice sheet ↗</a></div>
          <div className="panel"><div className="eyebrow">SOC ANALYST · WEEK {curriculumWeek}</div><h2>{cyberWeek[0]}</h2><p>{cyberWeek[1]}</p><b>Weekly deliverable</b><p>{cyberWeek[2]}</p><a href={curriculumWeek===1?weeklyVideoLinks.networking:curriculumWeek===3?weeklyVideoLinks.linux:curriculumWeek===4?weeklyVideoLinks.python:curriculumWeek===5?weeklyVideoLinks.wireshark:"https://tryhackme.com/path/outline/cybersecurity101"} target="_blank" rel="noreferrer">Watch this week's learning resource ↗</a><a href="https://tryhackme.com/path/outline/presecurity" target="_blank" rel="noreferrer">Guided hands-on practice ↗</a></div>
        </div>
        {weekPlan.map(day=><section className="week-day" key={day.date}><div className="week-day-head"><b>{prettyDate(day.date)}</b><span className="tag">{day.items.length?day.items.filter(t=>t.completed).length+"/"+day.items.length+" done":"Rest / buffer day"}</span></div>{day.items.length?day.items.map(q=><QuestRow key={q.task_key} quest={q} onToggle={toggleTask} independent={!!independentSolves[q.task_key]} onIndependent={toggleIndependent} onEdit={updateTask}/>):<p className="week-rest">No scheduled tasks. Keep this as a rest, catch-up or revision day.</p>}</section>)}
      </>}

      {tab==="DSA"&&<><PageIntro eyebrow="C++ · DATA STRUCTURES · ALGORITHMS" title="DSA practice" desc="Only count a problem as independently solved when you solve it without hints or an editorial."/><div className="panel"><h2>Practice resources</h2><div className="guide-links"><a href="https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet" target="_blank" rel="noreferrer">Striver A2Z DSA ↗</a><a href="https://leetcode.com/problemset/" target="_blank" rel="noreferrer">LeetCode ↗</a><a href="https://neetcode.io/roadmap" target="_blank" rel="noreferrer">NeetCode roadmap ↗</a></div></div>{tasks.filter(t=>t.track==="SDE").map(q=><QuestRow key={q.task_key} quest={q} onToggle={toggleTask}/>)}</>}
      {tab==="Core CS"&&<><PageIntro eyebrow="INTERVIEW FOUNDATIONS" title="Core CS" desc="Build the fundamentals behind software engineering interviews."/><div className="path-grid">{[["OOP","Classes, objects, encapsulation, inheritance and polymorphism.","https://www.learncpp.com/"],["DBMS and SQL","Keys, joins, normalization, indexes and transactions.","https://sqlbolt.com/"],["Operating systems","Processes, threads, memory and synchronization.","https://pages.cs.wisc.edu/~remzi/OSTEP/"],["Computer networks","TCP/IP, DNS, HTTP, TLS and routing.","https://gaia.cs.umass.edu/kurose_ross/index.php"]].map(x=><article className="path-card" key={x[0]}><h3>{x[0]}</h3><p>{x[1]}</p><a href={x[2]} target="_blank" rel="noreferrer">Study resource ↗</a></article>)}</div></>}
      {tab==="SOC"&&<><PageIntro eyebrow="CYBERSECURITY · BLUE TEAM" title="SOC analyst pathway" desc="Learn defensive analysis through authorised training labs and sample evidence."/><div className="guide-links"><a href="https://tryhackme.com/path/outline/presecurity" target="_blank" rel="noreferrer">TryHackMe Pre Security ↗</a><a href="https://tryhackme.com/path/outline/blueteam" target="_blank" rel="noreferrer">TryHackMe SOC Level 1 ↗</a><a href="https://www.splunk.com/en_us/training/free-courses/overview" target="_blank" rel="noreferrer">Splunk training ↗</a><a href="https://attack.mitre.org/" target="_blank" rel="noreferrer">MITRE ATT&CK ↗</a></div>{tasks.filter(t=>t.track==="Cybersecurity").map(q=><QuestRow key={q.task_key} quest={q} onToggle={toggleTask}/>)}</>}
      {tab==="Projects"&&<><PageIntro eyebrow="BUILD · DOCUMENT · DEMONSTRATE" title="Project workshop" desc="Build small practical projects you can explain and document. Your notes are saved in this browser."/><div className="path-grid">{[["Placement Tracker Database","SQL schema for learners, skills, applications and interview rounds.","https://sqlbolt.com/"],["Python Log Summary","Summarise a supplied sample log file with Python.","https://docs.python.org/3/tutorial/"],["C++ DSA Toolkit","Tested implementations of arrays, strings and data structures.","https://www.learncpp.com/"],["SOC Case Notebook","Document a fictional alert with evidence and next steps.","https://tryhackme.com/path/outline/blueteam"]].map(p=><article className="path-card" key={p[0]}><h3>{p[0]}</h3><p>{p[1]}</p><a href={p[2]} target="_blank" rel="noreferrer">Learning resource ↗</a><textarea value={projectNotes[p[0]]||""} onChange={e=>setProjectNotes(old=>({...old,[p[0]]:e.target.value}))} placeholder="Progress, next steps, GitHub link, what you learned..."/></article>)}</div></>}
      {tab==="Applications"&&<><PageIntro eyebrow="CAREER PIPELINE" title="Applications tracker" desc="Record your applications, current status and follow-up dates. Check employer career pages for current eligibility and requirements."/><form className="panel settings-form" onSubmit={e=>{e.preventDefault();if(!applicationDraft.company.trim()||!applicationDraft.role.trim())return;setApplications(old=>[...old,{...applicationDraft,id:crypto.randomUUID()}]);setApplicationDraft({company:"",role:"",status:"Wishlist",followUp:"",notes:""});setNotice("Application saved in this browser.");}}><label>Company<input required value={applicationDraft.company} onChange={e=>setApplicationDraft({...applicationDraft,company:e.target.value})}/></label><label>Role<input required value={applicationDraft.role} onChange={e=>setApplicationDraft({...applicationDraft,role:e.target.value})}/></label><label>Status<select value={applicationDraft.status} onChange={e=>setApplicationDraft({...applicationDraft,status:e.target.value})}>{["Wishlist","Preparing","Applied","Online assessment","Interview","Offer","Rejected","Withdrawn"].map(s=><option key={s}>{s}</option>)}</select></label><label>Follow-up date<input type="date" value={applicationDraft.followUp} onChange={e=>setApplicationDraft({...applicationDraft,followUp:e.target.value})}/></label><label>Notes<textarea value={applicationDraft.notes} onChange={e=>setApplicationDraft({...applicationDraft,notes:e.target.value})}/></label><button className="primary">Save application</button></form>{applications.map(a=><div className="panel" key={a.id}><div className="row-between"><h2>{a.company} · {a.role}</h2><button className="secondary" onClick={()=>setApplications(old=>old.filter(x=>x.id!==a.id))}>Delete</button></div><label>Status <select value={a.status} onChange={e=>setApplications(old=>old.map(x=>x.id===a.id?{...x,status:e.target.value}:x))}>{["Wishlist","Preparing","Applied","Online assessment","Interview","Offer","Rejected","Withdrawn"].map(s=><option key={s}>{s}</option>)}</select></label><p>Follow-up: {a.followUp||"Not set"}</p><p>{a.notes}</p></div>)}{!applications.length&&<div className="panel">No applications recorded yet. Add one when you are ready.</div>}</>}
      {tab==="Tests"&&<><PageIntro eyebrow="MEASURE UNDERSTANDING" title="Tests and mocks" desc="Enter real results after a test. Use weak topics to decide what to revise next."/><form className="panel settings-form" onSubmit={e=>{e.preventDefault();const score=Number(testDraft.score),total=Number(testDraft.total);if(!testDraft.name.trim()||!Number.isFinite(score)||!Number.isFinite(total)||total<=0||score<0||score>total){setNotice("Enter a valid test name and score.");return;}setTestRecords(old=>[...old,{id:crypto.randomUUID(),name:testDraft.name,score,total,weak:testDraft.weak,date:todayKey}]);setTestDraft({name:"",score:"",total:"10",weak:""});}}><label>Test name<input required value={testDraft.name} onChange={e=>setTestDraft({...testDraft,name:e.target.value})}/></label><label>Your score<input required type="number" min="0" value={testDraft.score} onChange={e=>setTestDraft({...testDraft,score:e.target.value})}/></label><label>Total marks<input required type="number" min="1" value={testDraft.total} onChange={e=>setTestDraft({...testDraft,total:e.target.value})}/></label><label>Weak topics<input value={testDraft.weak} onChange={e=>setTestDraft({...testDraft,weak:e.target.value})}/></label><button className="primary">Save test result</button></form>{testRecords.map(t=><div className="panel" key={t.id}><div className="row-between"><b>{t.name}</b><button className="secondary" onClick={()=>setTestRecords(old=>old.filter(x=>x.id!==t.id))}>Delete</button></div><p>{t.date} · Score {t.score}/{t.total} · {Math.round(t.score/t.total*100)}%</p><p>Weak topics: {t.weak||"Not recorded"}</p></div>)}{!testRecords.length&&<div className="panel">No test results yet. Your score chart will populate from real entries.</div>}</>}
      {tab==="Progress"&&<><PageIntro eyebrow="REAL ACTIVITY ONLY" title="Progress" desc="Completion is calculated from your saved task status. No sample scores or study hours are invented."/><div className="stats"><Stat icon="◷" label="FOCUS HOURS" value={(focusSessions.reduce((n,s)=>n+s.minutes,0)/60).toFixed(1)} note="Recorded focus sessions"/><Stat icon="✓" label="INDEPENDENT DSA" value={String(Object.values(independentSolves).filter(Boolean).length)} note="Marked without hints or editorial"/><Stat icon="✓" label="TASKS COMPLETE" value={completed+"/"+tasks.length} note="Saved task status"/><Stat icon="⌁" label="OVERALL PROGRESS" value={progress+"%"} note="Across your learning plan"/><Stat icon="◷" label="TASKS LEFT" value={String(tasks.length-completed)} note="Not yet completed"/></div>{["DSA","Core CS","SOC Analyst"].map(track=>{const all=tasks.filter(t=>t.track===track),done=all.filter(t=>t.completed).length;return <div className="panel" key={track}><h2>{track}</h2><p>{done} of {all.length} completed</p><div className="progress"><span style={{width:(done/Math.max(1,all.length)*100)+"%"}}/></div></div>})}</>}
      {tab==="Overview"&&<>
        <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="dot"/> YOUR NEXT CHAPTER STARTS HERE</div><h1>Build skills.<br/><em>Unlock your future.</em></h1><p>A flexible learning world for every role, every goal and every next step.</p><button className="primary" onClick={()=>setTab("Daily quests")}>Continue your quest <span>→</span></button></div><div className="hero-art"><div className="sun"/><div className="mountain m1"/><div className="mountain m2"/><div className="pixel-tree">♣</div><div className="chest">▣</div><div className="art-caption">LEARN · BUILD · LEVEL UP</div></div></section>
        <div className="stats"><Stat icon="✧" label="TOTAL XP" value={String(totalXp)} note="25 XP per quest"/><Stat icon="⚑" label="QUESTS DONE" value={completed+"/"+tasks.length} note="One step at a time"/><Stat icon="◈" label="ROADMAP PROGRESS" value={progress+"%"} note="Across your quests"/></div>
        <div className="section-heading"><div><div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>Next quest</h2></div><button className="text-button" onClick={()=>setTab("Daily quests")}>Open quest board →</button></div>
        {nextTask?<QuestRow quest={nextTask} onToggle={toggleTask}/>:<div className="panel">All starter quests complete. Add a new goal to keep learning.</div>}
        <div className="section-heading"><div><div className="eyebrow">YOUR STARTER PATHS</div><h2>Two worlds to explore</h2></div><button className="text-button" onClick={()=>setTab("Roadmap")}>View roadmap →</button></div>
        <div className="path-grid"><PathCard title="Software Engineering" count={sdeDays.length+" guided quests"} desc="C++ foundations, DSA, OOP, DBMS, operating systems, networking, Git, testing and projects."/><PathCard title="Cybersecurity Foundations" count="90-day reference track" desc="Networking, security basics, Linux, Python, traffic analysis, Git, SIEM concepts, cloud and defensive review."/></div>
        <div className="panel auth-panel"><div><div className="eyebrow">SAVE YOUR ADVENTURE</div><h2>{sessionEmail?"Cloud sync is enabled":"Create an account to sync progress"}</h2><p>{sessionEmail?"Your tasks, goals and weekly reflections can be saved to your account.":"Demo mode stores progress in this browser. Sign up to save your progress across devices."}</p></div>{!sessionEmail&&<AuthForm email={email} setEmail={setEmail} password={password} setPassword={setPassword} mode={authMode} setMode={setAuthMode} onSubmit={authenticate} busy={busy}/>}</div>
      </>}
      {tab==="Settings"&&<><PageIntro eyebrow="PLAN CONTROL" title="Settings" desc="Change your start date, pause or resume, choose study days and set your daily time target. Saved task progress is kept."/><form className="panel settings-form" onSubmit={e=>{e.preventDefault();try{localStorage.setItem("career-quest-settings",JSON.stringify(planSettings));setNotice("Schedule saved. Completed task history was preserved.");}catch{setNotice("Could not save settings in this browser.");}}}><label>Plan start date<input type="date" value={planSettings.startDate} onChange={e=>setPlanSettings({...planSettings,startDate:e.target.value})}/></label><label>Plan status<select value={planSettings.status} onChange={e=>setPlanSettings({...planSettings,status:e.target.value as "active"|"paused"})}><option value="active">Active · tasks scheduled</option><option value="paused">Paused · keep progress</option></select></label><label>Daily study target<select value={planSettings.dailyMinutes} onChange={e=>setPlanSettings({...planSettings,dailyMinutes:Number(e.target.value)})}><option value={60}>1 hour</option><option value={90}>1.5 hours</option><option value={120}>2 hours</option><option value={150}>2.5 hours</option><option value={180}>3 hours</option><option value={240}>4 hours</option></select></label><div className="weekday-picker"><b>Study days</b><div>{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((day,i)=><label key={day}><input type="checkbox" checked={planSettings.studyDays.includes(i)} onChange={e=>setPlanSettings({...planSettings,studyDays:e.target.checked?[...planSettings.studyDays,i].sort():planSettings.studyDays.filter(d=>d!==i)})}/>{day}</label>)}</div></div><button className="primary" disabled={!planSettings.startDate||planSettings.studyDays.length===0}>Save schedule</button></form><div className="panel"><p>Each active study day brings together DSA, Core CS and SOC tasks. Changing the start date or study days recalculates the schedule while preserving completion history. Pause stops new tasks from appearing; resume continues the plan.</p><h2>Backup and restore</h2><button className="secondary" onClick={()=>setBackup(JSON.stringify({tasks,planSettings,applications,testRecords,focusSessions,revisionMarks,independentSolves,review},null,2))}>Prepare backup</button><textarea value={backup} onChange={e=>setBackup(e.target.value)} placeholder="Exported backup appears here. Paste a previous backup to restore."/><div className="row-between"><button className="secondary" onClick={async()=>{try{await navigator.clipboard.writeText(backup);setNotice("Backup copied.");}catch{setNotice("Clipboard access failed. Select and copy the backup text manually.");}}}>Copy backup</button><button className="secondary" onClick={()=>{try{const d=JSON.parse(backup);if(d.tasks)setTasks(d.tasks);if(d.planSettings)setPlanSettings(d.planSettings);if(d.applications)setApplications(d.applications);if(d.testRecords)setTestRecords(d.testRecords);if(d.focusSessions)setFocusSessions(d.focusSessions);if(d.revisionMarks)setRevisionMarks(d.revisionMarks);if(d.independentSolves)setIndependentSolves(d.independentSolves);if(d.review)setReview(d.review);localStorage.setItem("career-quest-tasks",JSON.stringify(d.tasks||tasks));setNotice("Backup restored.");}catch{setNotice("Invalid backup JSON. No data was changed.");}}}>Restore backup</button></div></div></>}
      {tab==="Roadmap"&&<><PageIntro eyebrow="CHOOSE YOUR ADVENTURE" title="Your learning roadmaps" desc="Start with foundations, then add roles and specializations that match your interests."/><div className="path-grid"><PathCard title="Software Engineering" count={sdeDays.length+" starter quests"} desc="C++ → OOP → DSA → DBMS → OS → networking → Git → projects and interview preparation."/><PathCard title="Cybersecurity Foundations" count="90 days · self-paced" desc="Based on the topic sequence in 90 Days of Cybersecurity, cross-checked with NIST, Cisco, OWASP and official documentation."/></div><div className="panel"><div className="eyebrow">PERSONAL GOALS</div><h2>Add a career goal</h2><p>Each learner can create their own roles and learning goals. This starter profile includes SDE and cybersecurity foundations.</p><form className="goal-form" onSubmit={addGoal}><input value={goal} onChange={e=>setGoal(e.target.value)} placeholder="e.g. Backend developer, SOC analyst, data engineer"/><select value={goalTrack} onChange={e=>setGoalTrack(e.target.value)}><option>Software Engineering</option><option>Cybersecurity</option><option>Data & AI</option><option>Cloud & DevOps</option><option>Product & Design</option><option>Other</option></select><button className="primary">Add goal +</button></form>{goals.map(g=><div className="goal-chip" key={g.id}><b>{g.title}</b><span>{g.track}</span></div>)}</div><div className="panel"><div className="eyebrow">CYBERSECURITY 90-DAY PHASES</div><h2>From foundations to defensive practice</h2><div className="phase-grid">{[["Days 1–7","Networking"],["Days 8–14","Security principles"],["Days 15–28","Linux"],["Days 29–42","Python"],["Days 43–56","Traffic analysis"],["Days 57–63","Git and documentation"],["Days 64–70","Logs and SIEM"],["Days 71–77","Cloud fundamentals"],["Days 78–84","Review and practice"],["Days 85–90","Defensive case studies"]].map(p=><div className="phase" key={p[0]}><span>{p[0]}</span><b>{p[1]}</b></div>)}</div><p className="safety-note">Practice only with sample datasets, your own systems, or environments where you have explicit permission. The roadmap emphasizes defensive learning and responsible documentation.</p></div></>}
      {tab==="Daily quests"&&<><PageIntro eyebrow="SMALL STEPS, REAL PROGRESS" title="Quest board" desc="Complete a quest to earn XP. Filter by learning track and move at a steady pace."/><div className="quest-summary"><b>{completed} / {tasks.length} completed</b><div className="progress"><span style={{width:progress+"%"}}/></div><span>{progress}%</span></div><div className="filter-row">{["All","Cybersecurity","SDE"].map(f=><button className={filter===f?"selected":""} key={f} onClick={()=>setFilter(f)}>{f==="SDE"?"Software Engineering":f}</button>)}</div><div className="quest-list">{filteredTasks.map(q=><QuestRow key={q.task_key} quest={q} onToggle={toggleTask}/>)}</div></>}
      {tab==="Resource library"&&<><PageIntro eyebrow="CURATED KNOWLEDGE CHESTS" title="Learning resources" desc="Official documentation, structured courses, free references and career research links."/><input className="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by topic, provider or course..."/><div className="resource-grid">{shownResources.map(r=><a className="resource" href={r.url} target="_blank" rel="noreferrer" key={r.title}><div className="resource-top"><span className="tag">{r.type}</span><span>↗</span></div><h3>{r.title}</h3><small>{r.provider}</small><p>{r.note}</p><b>OPEN RESOURCE ↗</b></a>)}</div><p className="source-note">External resources can change. Check provider prerequisites, terms and availability. Company hiring stages vary by role, team and location; always use the employer's current careers page.</p></>}
      {tab==="Weekly review"&&<><PageIntro eyebrow="REFLECT · ADJUST · CONTINUE" title="Weekly checkpoint" desc="Notice what is working, identify gaps and choose a realistic next step."/><div className="review-layout"><form className="panel review-form" onSubmit={saveReview}><div className="eyebrow">WEEKLY REFLECTION</div><h2>How did this week go?</h2><label>Wins and concepts I learned<textarea value={review.wins} onChange={e=>setReview({...review,wins:e.target.value})} placeholder="What can you explain or do now?"/></label><label>Blockers and confusing topics<textarea value={review.blockers} onChange={e=>setReview({...review,blockers:e.target.value})} placeholder="What needs another explanation or more practice?"/></label><label>My focus for next week<textarea value={review.next_focus} onChange={e=>setReview({...review,next_focus:e.target.value})} placeholder="Choose one or two realistic priorities."/></label><button className="primary">Save weekly review</button></form><div className="panel"><div className="eyebrow">A GOOD REVIEW IS HONEST, NOT PERFECT</div><h2>Reflection prompts</h2><ul className="prompts"><li>Explain one concept without looking at notes.</li><li>Revisit mistakes and understand why they happened.</li><li>Build something small with what you learned.</li><li>Adjust the plan if school or life gets busy.</li></ul><div className="review-progress"><span>QUESTS COMPLETED</span><b>{completed}/{tasks.length}</b><div className="progress"><span style={{width:progress+"%"}}/></div></div></div></div></>}
      <footer>CAREER QUEST <span>·</span> YOUR PACE, YOUR PATH</footer>
    </section>
  </main>;
}

function Stat({icon,label,value,note}:{icon:string;label:string;value:string;note:string}){return <div className="stat"><span className="stat-icon">{icon}</span><div><small>{label}</small><b>{value}</b><span>{note}</span></div></div>}
function PageIntro({eyebrow,title,desc}:{eyebrow:string;title:string;desc:string}){return <div className="page-intro"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>}
function PathCard({title,count,desc}:{title:string;count:string;desc:string}){return <article className="path-card"><div className="path-symbol">⌘</div><span className="tag">STARTER PATH</span><h3>{title}</h3><p>{desc}</p><div className="stage-line"><span style={{width:"8%"}}/></div><small>{count} · Self-paced</small></article>}
function QuestRow({quest,onToggle,independent=false,onIndependent,onEdit}:{quest:Quest;onToggle:(quest:Quest)=>void;independent?:boolean;onIndependent?:(quest:Quest)=>void;onEdit?:(taskKey:string,patch:Partial<Pick<Quest,"title"|"detail"|"resource_url">>)=>void}){
  const [expanded,setExpanded] = useState(false);
  const [editing,setEditing] = useState(false);
  const [draft,setDraft] = useState({title:quest.title,detail:quest.detail,resource_url:quest.resource_url||""});
  const guide = getQuestGuide(quest.title,quest.track);
  return <div className="quest-card">
    <div className={"quest "+(quest.completed?"done":"")}>
      <button className="check" onClick={()=>onToggle(quest)} aria-label={quest.completed?"Mark incomplete":"Complete quest"}>{quest.completed?"✓":""}</button>
      <span className="day-number">DAY {quest.day_number}</span>
      <div className="quest-copy"><b>{quest.title}</b><small>{quest.detail}</small></div>
      <span className="tag">{quest.track}</span>
      <strong>{quest.completed?"DONE":"+25 XP"}</strong>
      <button type="button" className="guide-toggle" onClick={()=>setExpanded(!expanded)}>{expanded?"Close guide":"Study guide ↓"}</button><button type="button" className="guide-toggle" onClick={()=>setEditing(!editing)}>{editing?"Close edit":"Edit task"}</button>{quest.track==="DSA"&&quest.completed&&<button type="button" className="guide-toggle" onClick={()=>onIndependent?.(quest)}>{independent?"✓ Independent solve":"Mark independent solve"}</button>}
    </div>
    {editing&&<div className="quest-guide"><label>Task title<input value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label>Task details<textarea value={draft.detail} onChange={e=>setDraft({...draft,detail:e.target.value})}/></label><label>Resource URL<input type="url" value={draft.resource_url} onChange={e=>setDraft({...draft,resource_url:e.target.value})} placeholder="https://..."/></label><div className="row-between"><button className="secondary" onClick={()=>{setDraft({title:quest.title,detail:quest.detail,resource_url:quest.resource_url||""});setEditing(false);}}>Cancel</button><button className="primary" onClick={()=>{if(!draft.title.trim()){return;}onEdit?.(quest.task_key,{title:draft.title.trim(),detail:draft.detail,resource_url:draft.resource_url.trim()||null});setEditing(false);}}>Save task</button></div></div>}
    {expanded&&<div className="quest-guide">
      <div><span className="eyebrow">LEARNING OBJECTIVE</span><p>{guide.objective}</p></div>
      <div><span className="eyebrow">TODAY'S STEPS</span><ol>{guide.steps.map((step,i)=><li key={i}>{step}</li>)}</ol></div>
      <div><span className="eyebrow">WATCH · LEARN · PRACTISE</span>{quest.resource_url&&<p><a href={quest.resource_url} target="_blank" rel="noreferrer">Open your task resource ↗</a></p>}<div className="guide-links">{guide.links.map(link=><a key={link.label} href={link.url} target="_blank" rel="noreferrer"><span>{link.kind.toUpperCase()}</span>{link.label} ↗</a>)}</div></div>
      <div><span className="eyebrow">BUILD SOMETHING USEFUL</span><p>{guide.build}</p></div>{guide.assignedWork&&<div><span className="eyebrow">EXACT PRACTICE ASSIGNMENT</span><ol className="assigned-work">{guide.assignedWork.map((item,i)=><li key={i}>{item.includes("https://")?<><span>{item.split(": https://")[0]}</span> <a href={"https://"+item.split(": https://")[1]} target="_blank" rel="noreferrer">Open exercise ↗</a></>:item}</li>)}</ol></div>}{guide.deliverable&&<div><span className="eyebrow">SAVE THIS DELIVERABLE</span><p>{guide.deliverable}</p></div>}
      <div><span className="eyebrow">WHEN TO MARK COMPLETE</span><p>{guide.completionRule}</p></div>
    </div>}
  </div>
}
function AuthForm({email,setEmail,password,setPassword,mode,setMode,onSubmit,busy}:{email:string;setEmail:(v:string)=>void;password:string;setPassword:(v:string)=>void;mode:"signup"|"signin";setMode:(v:"signup"|"signin")=>void;onSubmit:(e:React.FormEvent)=>void;busy:boolean}){return <form className="auth-form" onSubmit={onSubmit}><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address"/><input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (8+ characters)"/><div className="auth-actions"><button className="primary" disabled={busy}>{busy?"Please wait…":mode==="signup"?"Create account":"Sign in"}</button><button type="button" className="secondary" onClick={()=>setMode(mode==="signup"?"signin":"signup")}>{mode==="signup"?"I have an account":"Create account"}</button></div></form>}
