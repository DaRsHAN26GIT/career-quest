export type LearningLink = {
  label: string;
  url: string;
  kind: "video" | "lesson" | "practice" | "documentation";
};

export type QuestGuide = {
  objective: string;
  steps: string[];
  links: LearningLink[];
  build: string;
  completionRule: string;
  assignedWork?: string[];
  deliverable?: string;
};

const cppVideo = "https://www.youtube.com/watch?v=8jLOx1hD3_o";
const sqlVideo = "https://www.youtube.com/watch?v=HXV3zeQKqGY";
const dsaSheet = "https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet";
const leetcode = "https://leetcode.com/problemset/";
const sqlBolt = "https://sqlbolt.com/";
const sql50 = "https://leetcode.com/studyplan/top-sql-50/";
const thmPreSecurity = "https://tryhackme.com/path/outline/presecurity";
const thmCyber101 = "https://tryhackme.com/path/outline/cybersecurity101";
const thmSoc = "https://tryhackme.com/path/outline/blueteam";
const bandit = "https://overthewire.org/wargames/bandit/";
const portSwigger = "https://portswigger.net/web-security";
const wireshark = "https://www.wireshark.org/docs/";
const splunk = "https://www.splunk.com/en_us/training/free-courses/overview";


function specificAssignment(title: string, track: string): Pick<QuestGuide,"assignedWork"|"deliverable"> {
  const t=title.toLowerCase();
  if(track==="SDE" && /(array|string|two-pointer|hash|frequency|problem)/.test(t)) return {
    assignedWork:[
      "LeetCode 412 — Fizz Buzz: https://leetcode.com/problems/fizz-buzz/",
      "LeetCode 283 — Move Zeroes: https://leetcode.com/problems/move-zeroes/",
      "If both are comfortable, attempt LeetCode 1 — Two Sum: https://leetcode.com/problems/two-sum/ without hints."
    ],
    deliverable:"Save one .cpp file with your solutions, a brief approach comment, and tests for empty input, one item and repeated values."
  };
  if(track==="SDE" && /(big-o|complexity)/.test(t)) return {
    assignedWork:["Compare linear search and binary search on paper: estimate operations as input size grows.","Explain O(1), O(log n), O(n) and O(n log n) using one example each.","Practise: https://www.geeksforgeeks.org/analysis-of-algorithms-set-1-asymptotic-analysis/"],
    deliverable:"Create a one-page complexity table with best/average/worst-case notes and explain why binary search needs sorted input."
  };
  if(track==="SDE" && /(binary search)/.test(t)) return {
    assignedWork:["LeetCode 704 — Binary Search: https://leetcode.com/problems/binary-search/","LeetCode 35 — Search Insert Position: https://leetcode.com/problems/search-insert-position/"],
    deliverable:"Write iterative binary search in C++, then test found, missing, first, last and empty cases."
  };
  if(track==="SDE" && /(sql|database|dbms|join|query|normalization|transaction|index)/.test(t)) return {
    assignedWork:["Complete SQLBolt lessons 1–6: https://sqlbolt.com/","Solve LeetCode SQL 50: https://leetcode.com/studyplan/top-sql-50/ — start with Select and Basic Joins."],
    deliverable:"Build a small placement-tracker database with Learners, Skills, Applications and InterviewRounds tables. Add keys and write queries for pending applications and upcoming follow-ups."
  };
  if(track==="Cybersecurity" && /(linux|permission|terminal|file|shell)/.test(t)) return {
    assignedWork:["TryHackMe Cyber Security 101 — complete Linux Fundamentals Parts 1–3: https://tryhackme.com/path/outline/cybersecurity101","OverTheWire Bandit: start at Level 0 and progress through Level 5: https://overthewire.org/wargames/bandit/"],
    deliverable:"Write a command notebook: command, purpose, example output and one safety note. Practise only in your own environment or the training lab."
  };
  if(track==="Cybersecurity" && /(network|tcp|ip|dns|http|packet|osi|port)/.test(t)) return {
    assignedWork:["TryHackMe Pre Security — complete Intro to LAN, OSI Model and DNS in Detail: https://tryhackme.com/path/outline/presecurity","Review Wireshark's sample captures and documentation: https://www.wireshark.org/docs/"],
    deliverable:"Draw a DNS-to-HTTPS request flow and annotate client/server addresses, protocol and ports using a provided sample."
  };
  if(track==="Cybersecurity" && /(log|siem|alert|soc|incident|event|defensive)/.test(t)) return {
    assignedWork:["TryHackMe SOC Level 1 — start with Junior Security Analyst Intro, SOC L1 Alert Triage and Alert Reporting: https://tryhackme.com/path/outline/blueteam","Splunk free training: https://www.splunk.com/en_us/training/free-courses/overview"],
    deliverable:"Create a fictional SOC triage note with timestamp, observed event, evidence, possible explanations, false-positive checks and next action."
  };
  if(track==="Cybersecurity" && /(web|owasp|application)/.test(t)) return {
    assignedWork:["PortSwigger Web Security Academy learning paths: https://portswigger.net/web-security/learning-paths","OWASP Top 10 overview: https://owasp.org/www-project-top-ten/"],
    deliverable:"Create a secure-development checklist for your own toy app. Include input validation, authentication, access control and safe error handling."
  };
  return {assignedWork:["Use the topic-specific lesson linked above; complete one hands-on exercise rather than only watching.","Write down one concept you can explain and one question you still have."],deliverable:"Save a short note, diagram, code sample or lab report in your learning repository."};
}

function guideFor(title: string, track: string): QuestGuide {
  const t = title.toLowerCase();
  const specific = specificAssignment(title,track);

  if (track === "SDE" && /(sql|database|dbms|join|query|normalization|transaction|index)/.test(t)) {
    return {
      ...specific,
      objective: "Learn relational data modelling and write queries yourself. Do not just watch the walkthrough.",
      steps: ["Watch the relevant SQL section and note the syntax in your own words.", "Create or inspect two related tables and predict the result before running a query.", "Practise the same concept with a fresh problem.", "Write down one mistake and how you corrected it."],
      links: [
        { label: "Watch: SQL full course (freeCodeCamp)", url: sqlVideo, kind: "video" },
        { label: "Practise: SQLBolt interactive lessons", url: sqlBolt, kind: "practice" },
        { label: "Practise: LeetCode SQL 50", url: sql50, kind: "practice" }
      ],
      build: "Create a small placement-tracker database with students, companies, applications and interview rounds. Add primary/foreign keys and write queries for pending applications and highest scores.",
      completionRule: "Complete the query exercise without copying a solution, then explain why each JOIN or filter is needed."
    };
  }

  if (track === "SDE" && /(big-o|complexity|array|two-pointer|hash|stack|queue|linked|binary search|sorting|recursion|tree|graph|dynamic programming|dsa|problem)/.test(t)) {
    return {
      objective: "Build problem-solving ability in C++. First understand the pattern, then solve independently.",
      steps: ["Read the topic explanation and write a short summary.", "Dry-run one example by hand, including edge cases.", "Solve the assigned problem in C++ without opening the editorial.", "If stuck, record the exact point where your reasoning stopped; review help only after your independent attempt."],
      links: [
        { label: "Watch: topic lessons inside Striver's A2Z DSA sheet", url: dsaSheet, kind: "lesson" },
        { label: "Practise: LeetCode problem set", url: leetcode, kind: "practice" },
        { label: "C++ reference", url: "https://en.cppreference.com/w/", kind: "documentation" }
      ],
      build: "Add a small C++ console program that demonstrates the pattern on custom input. Include normal, empty and boundary test cases.",
      completionRule: "Count a problem as solved only when your own C++ submission is accepted without viewing hints, editorial code or another person's solution. Re-solving after help is useful practice, but is not an independent solve."
    };
  }

  if (track === "SDE" && /(c\+\+|compiler|variable|function|pointer|reference|class|object|oop|inheritance|polymorphism|stl|programming)/.test(t)) {
    return {
      objective: "Understand the C++ concept well enough to write and explain a small working program.",
      steps: ["Watch the matching chapter; do not try to finish the entire long course in one sitting.", "Type each important example yourself instead of copying it.", "Change the inputs or requirements and predict the output before running it.", "Write down one common error and how the compiler or debugger helped you find it."],
      links: [
        { label: "Watch: C++ programming course (freeCodeCamp)", url: cppVideo, kind: "video" },
        { label: "Read: LearnCpp lessons", url: "https://www.learncpp.com/", kind: "lesson" },
        { label: "Practise: beginner coding problems", url: leetcode, kind: "practice" }
      ],
      build: "Create a small command-line program using today's concept. Keep the code in Git and add a README explaining inputs, outputs and how to run it.",
      completionRule: "Run your own program with at least three test cases and explain the important lines without reading the tutorial."
    };
  }

  if (track === "Cybersecurity" && /(linux|permission|terminal|bandit|process|shell|command|file)/.test(t)) {
    return {
      objective: "Become comfortable navigating Linux and interpreting command output in a controlled learning environment.",
      steps: ["Read the lesson on the command or operating-system concept.", "Use the guided beginner lab and keep a note of each command's purpose.", "Repeat the task from a clean starting point without copying your notes.", "Record what the output tells you and what it does not prove."],
      links: [
        { label: "Guided lesson: TryHackMe beginner path", url: thmPreSecurity, kind: "lesson" },
        { label: "Practise: OverTheWire Bandit", url: bandit, kind: "practice" },
        { label: "Read: Linux command documentation", url: "https://www.gnu.org/software/coreutils/manual/", kind: "documentation" }
      ],
      build: "Create a Linux command cheat sheet with examples for navigation, permissions, processes and safe file inspection. Use only your own machine or the authorised training lab.",
      completionRule: "Complete the assigned beginner-lab section and explain what each command did. Keep all practice inside the provided lab or systems you own."
    };
  }

  if (track === "Cybersecurity" && /(network|tcp|ip|dns|http|https|packet|wireshark|osi|port|traffic)/.test(t)) {
    return {
      objective: "Understand how ordinary network communication works before trying to interpret security alerts.",
      steps: ["Study the network concept and draw the communication flow.", "Identify the source, destination, protocol and relevant fields in a sample capture.", "Use a provided sample or capture only your own traffic.", "Write a short observation separating evidence from assumptions."],
      links: [
        { label: "Guided lesson: TryHackMe Pre Security", url: thmPreSecurity, kind: "lesson" },
        { label: "Read: Wireshark documentation", url: wireshark, kind: "documentation" },
        { label: "Practise: Cisco Packet Tracer", url: "https://www.netacad.com/courses/packet-tracer", kind: "practice" }
      ],
      build: "Produce an annotated sample network-flow diagram showing client, DNS, server, protocol and ports. Add a short explanation of a normal connection.",
      completionRule: "Correctly explain the flow and identify the key fields in a sample capture. Do not inspect networks without permission."
    };
  }

  if (track === "Cybersecurity" && /(log|siem|alert|soc|incident|windows|event|defensive|security|risk|threat|authentication)/.test(t)) {
    return {
      objective: "Practise defensive analysis: understand an event, validate context and document a careful conclusion.",
      steps: ["Learn the security concept and define unfamiliar terms.", "Work through a beginner defensive-security room or sample log exercise.", "Separate the observed facts, possible explanations and unanswered questions.", "Write a short triage note with a recommended next check."],
      links: [
        { label: "Guided lessons: TryHackMe Cyber Security 101", url: thmCyber101, kind: "lesson" },
        { label: "SOC learning path: TryHackMe SOC Level 1", url: thmSoc, kind: "lesson" },
        { label: "Practise: Splunk free training", url: splunk, kind: "practice" }
      ],
      build: "Create a mini SOC case notebook using fictional or supplied sample logs: event summary, timeline, evidence, false-positive checks and next steps.",
      completionRule: "Submit a concise investigation note that distinguishes confirmed evidence from hypotheses. Use only fictional, supplied or authorised logs."
    };
  }

  if (track === "Cybersecurity" && /(web|owasp|sql injection|xss|csrf|ssrf)/.test(t)) {
    return {
      objective: "Learn common web-application risks from a defensive perspective and understand how developers prevent them.",
      steps: ["Read the topic overview and identify the security impact.", "Use the purpose-built training explanation and lab in the authorised academy.", "Write the defensive coding control in your own words.", "Test the defensive idea only in the academy lab or your own toy application."],
      links: [
        { label: "Learn and practise: PortSwigger Web Security Academy", url: portSwigger, kind: "practice" },
        { label: "Read: OWASP Top 10", url: "https://owasp.org/www-project-top-ten/", kind: "documentation" },
        { label: "Read: OWASP Web Security Testing Guide", url: "https://owasp.org/www-project-web-security-testing-guide/", kind: "documentation" }
      ],
      build: "Add a secure-input or authentication checklist to your own project. Explain the risk and the mitigation; do not test third-party systems.",
      completionRule: "Complete the academy's authorised exercise and explain both the issue and its defensive fix."
    };
  }

  return {
    ...specific,
    objective: "Learn the topic, practise it actively and leave behind a small piece of evidence that you understood it.",
    steps: ["Read the topic description and list the three most important ideas.", "Use the linked official learning resource.", "Practise with a small example or exercise.", "Write a short note about what you learned and what remains confusing."],
    links: [
      { label: "Learn: structured beginner resources", url: track === "Cybersecurity" ? thmCyber101 : "https://www.learncpp.com/", kind: "lesson" },
      { label: "Practise: topic exercises", url: track === "Cybersecurity" ? thmPreSecurity : leetcode, kind: "practice" }
    ],
    build: "Create a small example, diagram, code snippet or written explanation that demonstrates the topic.",
    completionRule: "Mark complete only after doing the exercise yourself and recording a short explanation."
  };
}

export function getQuestGuide(title: string, track: string): QuestGuide {
  return guideFor(title, track);
}
