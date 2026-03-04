const SKILL_MAP = {
  coreCS: ["DSA", "OOP", "DBMS", "OS", "Networks"],
  languages: ["Java", "Python", "JavaScript", "TypeScript", "C", "C++", "C#", "Go"],
  web: ["React", "Next.js", "Node.js", "Express", "REST", "GraphQL"],
  data: ["SQL", "MongoDB", "PostgreSQL", "MySQL", "Redis"],
  cloud: ["AWS", "Azure", "GCP", "Docker", "Kubernetes", "CI/CD", "Linux"],
  testing: ["Selenium", "Cypress", "Playwright", "JUnit", "PyTest"]
};

const DEFAULT_OTHER_SKILLS = ["Communication", "Problem solving", "Basic coding", "Projects"];

const ENTERPRISE_COMPANIES = [
  "amazon",
  "infosys",
  "tcs",
  "tata consultancy services",
  "accenture",
  "wipro",
  "cognizant",
  "ibm",
  "google",
  "microsoft",
  "meta",
  "oracle",
  "salesforce",
  "hcl",
  "deloitte",
  "capgemini"
];

const MID_SIZE_COMPANIES = ["zoho", "freshworks", "razorpay", "postman", "swiggy", "zomato", "paytm"];

const MATCH_PATTERNS = {
  DSA: /\b(dsa|data structures?|algorithms?)\b/i,
  OOP: /\b(oop|object[- ]oriented)\b/i,
  DBMS: /\b(dbms|database management)\b/i,
  OS: /\b(os|operating system|operating systems)\b/i,
  Networks: /\b(networks?|networking)\b/i,
  Java: /\bjava\b/i,
  Python: /\bpython\b/i,
  JavaScript: /\bjavascript\b/i,
  TypeScript: /\btypescript\b/i,
  C: /(?:^|[^+#\w])c(?:$|[^+#\w])/i,
  "C++": /\bc\+\+\b/i,
  "C#": /\bc#\b/i,
  Go: /\bgo(lang)?\b/i,
  React: /\breact\b/i,
  "Next.js": /\bnext\.?js\b/i,
  "Node.js": /\bnode\.?js\b/i,
  Express: /\bexpress(\.js)?\b/i,
  REST: /\brest(ful)?\b/i,
  GraphQL: /\bgraphql\b/i,
  SQL: /\bsql\b/i,
  MongoDB: /\bmongodb\b/i,
  PostgreSQL: /\bpostgres(ql)?\b/i,
  MySQL: /\bmysql\b/i,
  Redis: /\bredis\b/i,
  AWS: /\b(aws|amazon web services)\b/i,
  Azure: /\bazure\b/i,
  GCP: /\b(gcp|google cloud)\b/i,
  Docker: /\bdocker\b/i,
  Kubernetes: /\b(kubernetes|k8s)\b/i,
  "CI/CD": /\b(ci\/cd|continuous integration|continuous delivery)\b/i,
  Linux: /\blinux\b/i,
  Selenium: /\bselenium\b/i,
  Cypress: /\bcypress\b/i,
  Playwright: /\bplaywright\b/i,
  JUnit: /\bjunit\b/i,
  PyTest: /\bpytest\b/i
};

function normalizeText(value) {
  return (value || "").toLowerCase().trim();
}

function makeEmptyExtractedSkills() {
  return {
    coreCS: [],
    languages: [],
    web: [],
    data: [],
    cloud: [],
    testing: [],
    other: []
  };
}

function hasSkill(text, skill) {
  const pattern = MATCH_PATTERNS[skill];
  return pattern ? pattern.test(text) : false;
}

function hasCategory(extracted, category) {
  return Array.isArray(extracted?.[category]) && extracted[category].length > 0;
}

function hasAnySkill(extracted, skills) {
  const all = [
    ...(extracted?.coreCS || []),
    ...(extracted?.languages || []),
    ...(extracted?.web || []),
    ...(extracted?.data || []),
    ...(extracted?.cloud || []),
    ...(extracted?.testing || []),
    ...(extracted?.other || [])
  ];
  return all.some((skill) => skills.includes(skill));
}

function hasSkillSet(extracted, category, skill) {
  return hasCategory(extracted, category) && extracted[category].includes(skill);
}

function noCoreTechSkills(extracted) {
  return !["coreCS", "languages", "web", "data", "cloud", "testing"].some((category) => hasCategory(extracted, category));
}

export function extractSkillsByCategory(jdText) {
  const input = jdText || "";
  const extracted = makeEmptyExtractedSkills();

  Object.entries(SKILL_MAP).forEach(([category, skills]) => {
    extracted[category] = skills.filter((skill) => hasSkill(input, skill));
  });

  if (noCoreTechSkills(extracted)) {
    extracted.other = [...DEFAULT_OTHER_SKILLS];
  }

  return extracted;
}

function inferIndustry(company, jdText) {
  const source = `${normalizeText(company)} ${normalizeText(jdText)}`;
  if (/\b(fintech|bank|banking|payment|insurance|nbfc)\b/.test(source)) return "Financial Technology";
  if (/\b(ecommerce|e-commerce|retail|marketplace)\b/.test(source)) return "E-commerce";
  if (/\b(healthcare|hospital|medtech|pharma)\b/.test(source)) return "Healthcare Technology";
  if (/\b(edtech|education|learning)\b/.test(source)) return "Education Technology";
  if (/\b(consulting|it services|services)\b/.test(source)) return "Technology Services";
  return "Technology Services";
}

function inferSizeCategory(company) {
  const normalizedCompany = normalizeText(company);
  if (!normalizedCompany) return "Startup (<200)";
  if (ENTERPRISE_COMPANIES.some((name) => normalizedCompany.includes(name))) return "Enterprise (2000+)";
  if (MID_SIZE_COMPANIES.some((name) => normalizedCompany.includes(name))) return "Mid-size (200-2000)";
  return "Startup (<200)";
}

function buildTypicalHiringFocus(sizeCategory) {
  if (sizeCategory === "Enterprise (2000+)") return "Structured DSA + core fundamentals with process-heavy assessments.";
  if (sizeCategory === "Mid-size (200-2000)") return "Balanced evaluation: coding fundamentals, practical stack work, and ownership mindset.";
  return "Practical problem solving + stack depth with project execution focus.";
}

export function buildCompanyIntel({ company, jdText }) {
  const companyName = (company || "").trim();
  if (!companyName || companyName.toLowerCase() === "unknown company") return null;

  const sizeCategory = inferSizeCategory(companyName);
  return {
    companyName,
    industry: inferIndustry(companyName, jdText),
    sizeCategory,
    typicalHiringFocus: buildTypicalHiringFocus(sizeCategory),
    modeNote: "Demo Mode: Company intel generated heuristically."
  };
}

export function buildRoundMapping(extracted, companyIntel) {
  const sizeCategory = companyIntel?.sizeCategory || "Startup (<200)";
  const hasDsa = hasSkillSet(extracted, "coreCS", "DSA");
  const hasCoreCs = hasCategory(extracted, "coreCS");
  const hasWebStack = hasAnySkill(extracted, ["React", "Next.js", "Node.js", "Express", "REST", "GraphQL"]);
  const hasData = hasCategory(extracted, "data");
  const hasCloud = hasCategory(extracted, "cloud");

  if (sizeCategory === "Enterprise (2000+)") {
    return [
      {
        roundTitle: hasDsa ? "Round 1: Online Test (DSA + Aptitude)" : "Round 1: Online Test (Aptitude + Basics)",
        focusAreas: hasDsa ? ["DSA", "Aptitude", "Coding speed"] : ["Aptitude", "Basic coding", "Reasoning"],
        whyItMatters: "Large-scale hiring needs objective filtering before interviews."
      },
      {
        roundTitle: hasCoreCs ? "Round 2: Technical (DSA + Core CS)" : "Round 2: Technical (Coding + Core Basics)",
        focusAreas: hasCoreCs ? ["DSA", "DBMS", "OS", "Networks"] : ["Coding fundamentals", "Problem solving"],
        whyItMatters: "Confirms fundamentals that map to standardized engineering roles."
      },
      {
        roundTitle: hasWebStack || hasData || hasCloud ? "Round 3: Tech + Projects (Stack Deep Dive)" : "Round 3: Tech + Projects",
        focusAreas: hasWebStack || hasData || hasCloud ? ["Projects", "Architecture", "Stack depth"] : ["Projects", "Debugging"],
        whyItMatters: "Checks real implementation depth beyond theoretical answers."
      },
      {
        roundTitle: "Round 4: HR / Managerial",
        focusAreas: ["Communication", "Role fit", "Ownership"],
        whyItMatters: "Validates communication, role alignment, and long-term fit."
      }
    ];
  }

  if (sizeCategory === "Mid-size (200-2000)") {
    return [
      {
        roundTitle: hasDsa ? "Round 1: Coding Screen (DSA + Practical)" : "Round 1: Coding Screen (Practical)",
        focusAreas: hasDsa ? ["DSA", "Code quality", "Edge cases"] : ["Practical coding", "Debugging"],
        whyItMatters: "Assesses delivery speed with workable code quality."
      },
      {
        roundTitle: hasWebStack || hasData || hasCloud ? "Round 2: Technical Interview (Stack + Design)" : "Round 2: Technical Interview",
        focusAreas: hasWebStack || hasData || hasCloud ? ["Stack depth", "System design", "Trade-offs"] : ["Coding", "Problem solving"],
        whyItMatters: "Evaluates system thinking and fit for current product problems."
      },
      {
        roundTitle: "Round 3: Managerial / Culture Fit",
        focusAreas: ["Communication", "Team fit", "Ownership"],
        whyItMatters: "Teams are lean, so ownership and collaboration are critical."
      }
    ];
  }

  return [
    {
      roundTitle: hasWebStack ? "Round 1: Practical Coding (Feature Build)" : "Round 1: Practical Coding",
      focusAreas: hasWebStack ? ["Feature implementation", "Code quality", "Delivery speed"] : ["Basic coding", "Problem solving"],
      whyItMatters: "Startups prioritize immediate execution over process-heavy rounds."
    },
    {
      roundTitle: hasCloud || hasData ? "Round 2: System Discussion (Architecture + Scale)" : "Round 2: System Discussion",
      focusAreas: hasCloud || hasData ? ["Architecture", "Scalability", "Data decisions"] : ["Design approach", "Trade-offs"],
      whyItMatters: "Measures product thinking and trade-off decisions in real scenarios."
    },
    {
      roundTitle: "Round 3: Culture Fit / Founder Round",
      focusAreas: ["Ownership", "Communication", "Execution mindset"],
      whyItMatters: "Small teams need strong alignment, ownership, and communication."
    }
  ];
}

export function buildChecklist(extracted) {
  const noSkills = noCoreTechSkills(extracted);

  const checklist = [
    {
      roundTitle: "Round 1: Aptitude / Basics",
      items: [
        "Revise percentages, ratios, and time-speed-distance.",
        "Practice 2 logical reasoning sets.",
        "Review 20 CS fundamentals MCQs.",
        "Prepare a 60-second self-introduction.",
        "Solve one timed aptitude section (30 mins)."
      ]
    },
    {
      roundTitle: "Round 2: DSA + Core CS",
      items: noSkills
        ? [
            "Practice 3 beginner coding problems.",
            "Revise one-page summaries of OOP, DBMS, OS, and networking basics.",
            "Practice 25 mixed MCQs on CS fundamentals.",
            "Attempt one timed mixed coding + concept test.",
            "Review solution explanation quality for clarity."
          ]
        : [
            "Solve 3 array/string DSA problems.",
            "Solve 2 recursion/dynamic programming problems.",
            "Review OOP principles with examples.",
            "Revise DBMS normalization and indexing concepts.",
            "Revise OS process/thread and scheduling basics.",
            "Revise networking basics: HTTP, TCP/IP, DNS."
          ]
    },
    {
      roundTitle: "Round 3: Tech interview (projects + stack)",
      items: [
        "Explain one project end-to-end with architecture and trade-offs.",
        "Prepare 5 STAR-format impact stories from internships/projects.",
        "Practice debugging and optimization walkthroughs.",
        "Align resume bullet points with JD keywords.",
        "Prepare stack-specific deep-dive Q&A."
      ]
    },
    {
      roundTitle: "Round 4: Managerial / HR",
      items: [
        "Prepare 'Why this company?' and role-fit answers.",
        "Prepare strengths, weaknesses, and growth-plan responses.",
        "Practice conflict-resolution and ownership scenarios.",
        "Prepare salary and relocation preference responses.",
        "Prepare 5 thoughtful questions for interviewer."
      ]
    }
  ];

  if (hasAnySkill(extracted, ["React", "Next.js"])) checklist[2].items.push("Revise component lifecycle, rendering, and performance patterns.");
  if (hasAnySkill(extracted, ["Node.js", "Express", "REST", "GraphQL"])) checklist[2].items.push("Practice backend API design and error handling discussion.");
  if (hasCategory(extracted, "data")) checklist[2].items.push("Prepare SQL query reasoning and schema discussion.");
  if (hasCategory(extracted, "cloud")) checklist[2].items.push("Discuss deployment pipeline, Dockerization, and monitoring basics.");
  if (hasCategory(extracted, "testing")) checklist[2].items.push("Prepare test strategy examples and automation framework choices.");

  checklist[2].items = checklist[2].items.slice(0, 8);
  return checklist;
}

export function buildSevenDayPlan(extracted) {
  const noSkills = noCoreTechSkills(extracted);
  const plan = [
    { day: "Day 1", focus: "Basics + Core CS", tasks: ["Revise aptitude basics and quick formulas.", "Review OOP + DBMS summaries."] },
    { day: "Day 2", focus: "Basics + Core CS", tasks: ["Review OS and networking fundamentals.", "Attempt one core-concepts quiz."] },
    {
      day: "Day 3",
      focus: "DSA + Coding Practice",
      tasks: noSkills
        ? ["Solve 3 basic coding problems and explain your approach.", "Practice dry-run debugging for 2 simple programs."]
        : ["Solve 4 DSA problems (easy/medium mix).", "Analyze time/space complexity for each solution."]
    },
    { day: "Day 4", focus: "DSA + Coding Practice", tasks: ["Practice one timed coding round.", "Review weak DSA patterns."] },
    { day: "Day 5", focus: "Project + Resume Alignment", tasks: ["Map JD keywords to resume points.", "Prepare project architecture explanation."] },
    { day: "Day 6", focus: "Mock Interview Questions", tasks: ["Run one mock technical interview.", "Run one mock HR round."] },
    { day: "Day 7", focus: "Revision + Weak Areas", tasks: ["Revise weak topics from prior days.", "Create final interview cheat sheet."] }
  ];

  if (hasAnySkill(extracted, ["React", "Next.js"])) plan[4].tasks.push("Frontend revision: state management, hooks, rendering flow.");
  if (hasAnySkill(extracted, ["Node.js", "Express"])) plan[4].tasks.push("Backend revision: API contracts, middleware, async flow.");
  if (hasCategory(extracted, "data")) plan[2].tasks.push("Practice SQL joins, indexing, and query optimization.");
  if (hasCategory(extracted, "cloud")) plan[5].tasks.push("Revise deployment workflow, CI/CD and Docker basics.");
  if (hasCategory(extracted, "testing")) plan[5].tasks.push("Practice test case design and automation examples.");

  return plan;
}

export function buildLikelyQuestions(extracted) {
  const questions = [];

  if (hasSkillSet(extracted, "coreCS", "DSA")) questions.push("How would you optimize search in sorted data and what is the time complexity trade-off?");
  if (hasSkillSet(extracted, "coreCS", "OOP")) questions.push("Explain abstraction vs encapsulation with one class design example from your project.");
  if (hasSkillSet(extracted, "coreCS", "DBMS")) questions.push("Explain normalization levels and when denormalization is acceptable.");
  if (hasSkillSet(extracted, "coreCS", "OS")) questions.push("What is the difference between a process and a thread, and when does context switching become expensive?");
  if (hasSkillSet(extracted, "coreCS", "Networks")) questions.push("Explain TCP vs UDP and which protocol you would pick for a live chat feature.");

  if (hasSkillSet(extracted, "languages", "Java")) questions.push("How does JVM memory management work and what causes a memory leak in Java applications?");
  if (hasSkillSet(extracted, "languages", "Python")) questions.push("What are Python generators and where would you use them in data processing workflows?");
  if (hasSkillSet(extracted, "languages", "JavaScript")) questions.push("Explain event loop, microtasks, and macrotasks in JavaScript with one async bug example.");
  if (hasSkillSet(extracted, "languages", "TypeScript")) questions.push("How would you model API response variants in TypeScript using unions and type guards?");

  if (hasSkillSet(extracted, "web", "React")) questions.push("Explain state management options in React and when to choose Context, Redux, or Zustand.");
  if (hasSkillSet(extracted, "web", "Next.js")) questions.push("When would you choose SSR vs SSG in Next.js for an e-commerce catalog page?");
  if (hasSkillSet(extracted, "web", "Node.js")) questions.push("How does Node.js handle concurrency in an I/O-heavy service and what blocks the event loop?");
  if (hasSkillSet(extracted, "web", "Express")) questions.push("How would you structure middleware in Express for auth, validation, and centralized error handling?");
  if (hasSkillSet(extracted, "web", "REST")) questions.push("How would you version a REST API without breaking existing clients?");
  if (hasSkillSet(extracted, "web", "GraphQL")) questions.push("What are the trade-offs between GraphQL and REST for mobile clients with limited bandwidth?");

  if (hasSkillSet(extracted, "data", "SQL")) questions.push("Explain indexing and when it helps in SQL queries.");
  if (hasSkillSet(extracted, "data", "MongoDB")) questions.push("When would you choose MongoDB over PostgreSQL for a feature and how would you model nested data?");
  if (hasSkillSet(extracted, "data", "PostgreSQL")) questions.push("What are common PostgreSQL query optimization techniques you have used?");
  if (hasSkillSet(extracted, "data", "MySQL")) questions.push("How do transaction isolation levels in MySQL affect consistency and concurrency?");
  if (hasSkillSet(extracted, "data", "Redis")) questions.push("Where would you use Redis caching and how would you handle cache invalidation?");

  if (hasSkillSet(extracted, "cloud", "AWS")) questions.push("How would you deploy a web app on AWS with high availability and basic cost control?");
  if (hasSkillSet(extracted, "cloud", "Azure")) questions.push("How would you organize environments and secrets management in Azure for dev/stage/prod?");
  if (hasSkillSet(extracted, "cloud", "GCP")) questions.push("What GCP services would you pick for container hosting, logging, and CI/CD?");
  if (hasSkillSet(extracted, "cloud", "Docker")) questions.push("What problems does Docker solve in development and deployment, and how would you shrink image size?");
  if (hasSkillSet(extracted, "cloud", "Kubernetes")) questions.push("What is the role of deployments and services in Kubernetes, and how do rolling updates work?");
  if (hasSkillSet(extracted, "cloud", "CI/CD")) questions.push("How would you design a CI/CD pipeline with quality gates and rollback strategy?");
  if (hasSkillSet(extracted, "cloud", "Linux")) questions.push("Which Linux commands and logs do you check first when a backend service fails to start?");

  if (hasSkillSet(extracted, "testing", "Selenium")) questions.push("How would you stabilize flaky Selenium tests in CI?");
  if (hasSkillSet(extracted, "testing", "Cypress")) questions.push("How do Cypress network stubs improve reliability for frontend E2E tests?");
  if (hasSkillSet(extracted, "testing", "Playwright")) questions.push("Why might you choose Playwright over Selenium for cross-browser regression testing?");
  if (hasSkillSet(extracted, "testing", "JUnit")) questions.push("How do you structure JUnit tests for service-layer logic and edge-case coverage?");
  if (hasSkillSet(extracted, "testing", "PyTest")) questions.push("How do fixtures and parametrization in PyTest reduce duplication in test suites?");

  if (questions.length < 10 || noCoreTechSkills(extracted)) {
    const fallback = [
      "How would you design and explain one end-to-end fresher project from UI to database?",
      "How do you debug a feature that works locally but fails after deployment?",
      "How do you choose between an array, hash map, and set for a coding task?",
      "What checks do you run before pushing code in a team repository?",
      "How would you improve API response time for a frequently used endpoint?",
      "What security basics would you implement in a login and registration flow?",
      "How do you prioritize bugs found during final pre-release testing?",
      "How would you explain your resume project architecture to an interviewer in 2 minutes?",
      "What strategy do you follow to learn an unfamiliar tech stack quickly?",
      "How do you identify and close weak areas one week before interviews?"
    ];
    fallback.forEach((q) => {
      if (questions.length < 10) questions.push(q);
    });
  }

  return questions.slice(0, 10);
}

function getAllSkills(extractedSkills) {
  const seen = new Set();
  return [
    ...(extractedSkills.coreCS || []),
    ...(extractedSkills.languages || []),
    ...(extractedSkills.web || []),
    ...(extractedSkills.data || []),
    ...(extractedSkills.cloud || []),
    ...(extractedSkills.testing || []),
    ...(extractedSkills.other || [])
  ].filter((skill) => {
    if (seen.has(skill)) return false;
    seen.add(skill);
    return true;
  });
}

export function buildInitialSkillConfidenceMap(extractedSkills) {
  return getAllSkills(extractedSkills).reduce((acc, skill) => {
    acc[skill] = "practice";
    return acc;
  }, {});
}

export function calculateReadinessScore({ company, role, jdText, extractedSkills }) {
  let score = 35;
  const categoryCount = ["coreCS", "languages", "web", "data", "cloud", "testing"].filter((category) =>
    hasCategory(extractedSkills, category)
  ).length;

  score += Math.min(categoryCount * 5, 30);
  if ((company || "").trim()) score += 10;
  if ((role || "").trim()) score += 10;
  if ((jdText || "").length > 800) score += 10;

  return Math.min(score, 100);
}

export function calculateFinalScore(baseScore, skillConfidenceMap) {
  const map = skillConfidenceMap || {};
  const delta = Object.values(map).reduce((acc, value) => acc + (value === "know" ? 2 : -2), 0);
  return Math.min(100, Math.max(0, baseScore + delta));
}

export function buildAnalysis({ company, role, jdText }) {
  const extractedSkills = extractSkillsByCategory(jdText);
  const companyIntel = buildCompanyIntel({ company, jdText });
  const roundMapping = buildRoundMapping(extractedSkills, companyIntel);
  const baseScore = calculateReadinessScore({ company, role, jdText, extractedSkills });
  const skillConfidenceMap = buildInitialSkillConfidenceMap(extractedSkills);
  const finalScore = calculateFinalScore(baseScore, skillConfidenceMap);

  return {
    extractedSkills,
    roundMapping,
    checklist: buildChecklist(extractedSkills),
    plan7Days: buildSevenDayPlan(extractedSkills),
    questions: buildLikelyQuestions(extractedSkills),
    baseScore,
    skillConfidenceMap,
    finalScore,
    companyIntel
  };
}
