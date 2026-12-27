export const AVAILABLE_TAGS = [
  "career",
  "finance",
  "academics",
  "creative",
  "social",
  "fitness",
  "mindset",
];

export const CORE_ATTRIBUTES = [
  "career",
  "learning",
  "creative",
  "social",
  "health",
  "personality",
];

export const TAG_TO_STAT = {
  career: "career",
  finance: "career",
  academics: "learning",
  creative: "creative",
  social: "social",
  fitness: "health",
  mindset: "personality",
};

export const EXTRA_TAG = "extra";

export const isExtraTag = (tag) => tag === "extra" || tag === "xtra";

export const hasExtraTag = (tags) =>
  Array.isArray(tags) && tags.some((t) => isExtraTag(t));

export const TAG_COLORS = {
  career: "text-[#6C94B8] border-[#6C94B8]/30 bg-[#6C94B8]/10",
  finance: "text-[#5BA87E] border-[#5BA87E]/30 bg-[#5BA87E]/10",
  academics: "text-[#A78BFA] border-[#A78BFA]/30 bg-[#A78BFA]/10",
  creative: "text-[#D4956A] border-[#D4956A]/30 bg-[#D4956A]/10",
  social: "text-[#C97B8A] border-[#C97B8A]/30 bg-[#C97B8A]/10",
  fitness: "text-[#5BA87E] border-[#5BA87E]/30 bg-[#5BA87E]/10",
  mindset: "text-[#E5A93B] border-[#E5A93B]/30 bg-[#E5A93B]/10",
  extra: "text-emerald-300 border-emerald-500/40 bg-emerald-500/10",
  xtra: "text-emerald-300 border-emerald-500/40 bg-emerald-500/10",
};

// Inline hex badge styles for task cards & previews (immune to Tailwind purging & crisp in Dark/Light mode)
export const TAG_BADGE_STYLES = {
  career: { color: "#4A7FA8", borderColor: "rgba(74, 127, 168, 0.45)", backgroundColor: "rgba(74, 127, 168, 0.16)" },
  finance: { color: "#3D9468", borderColor: "rgba(61, 148, 104, 0.45)", backgroundColor: "rgba(61, 148, 104, 0.16)" },
  academics: { color: "#8B6CE8", borderColor: "rgba(139, 108, 232, 0.45)", backgroundColor: "rgba(139, 108, 232, 0.16)" },
  creative: { color: "#C97E4B", borderColor: "rgba(201, 126, 75, 0.45)", backgroundColor: "rgba(201, 126, 75, 0.16)" },
  social: { color: "#C25E74", borderColor: "rgba(194, 94, 116, 0.45)", backgroundColor: "rgba(194, 94, 116, 0.16)" },
  fitness: { color: "#2FA162", borderColor: "rgba(47, 161, 98, 0.45)", backgroundColor: "rgba(47, 161, 98, 0.16)" },
  mindset: { color: "#C98A1C", borderColor: "rgba(201, 138, 28, 0.48)", backgroundColor: "rgba(201, 138, 28, 0.16)" },
  extra: { color: "#159A6C", borderColor: "rgba(21, 154, 108, 0.48)", backgroundColor: "rgba(21, 154, 108, 0.16)" },
  xtra: { color: "#159A6C", borderColor: "rgba(21, 154, 108, 0.48)", backgroundColor: "rgba(21, 154, 108, 0.16)" },
};

// Inline color hex values so Tailwind can never purge selected tag fills
export const TAG_SELECTED_STYLES = {
  career: { backgroundColor: "#6C94B8", color: "#0B1117", borderColor: "#A6C5E2" },
  finance: { backgroundColor: "#5BA87E", color: "#09150E", borderColor: "#93D6B2" },
  academics: { backgroundColor: "#A78BFA", color: "#110B22", borderColor: "#D1C1FD" },
  creative: { backgroundColor: "#D4956A", color: "#19100A", borderColor: "#ECC3A6" },
  social: { backgroundColor: "#C97B8A", color: "#1A0C10", borderColor: "#E5ABB6" },
  fitness: { backgroundColor: "#4ADE80", color: "#052E16", borderColor: "#86EFAC" },
  mindset: { backgroundColor: "#E5A93B", color: "#171207", borderColor: "#F6D280" },
  extra: { backgroundColor: "#34D399", color: "#022C22", borderColor: "#A7F3D0" },
  xtra: { backgroundColor: "#34D399", color: "#022C22", borderColor: "#A7F3D0" },
};

export const TAG_SELECTED_COLORS = {
  career: "bg-[#6C94B8] text-[#0E1116] border-[#9EC0DE]",
  finance: "bg-[#5BA87E] text-[#0E1116] border-[#8AD1AB]",
  academics: "bg-[#A78BFA] text-[#110D1F] border-[#CBB8FD]",
  creative: "bg-[#D4956A] text-[#140F0A] border-[#E9BE9F]",
  social: "bg-[#C97B8A] text-[#160D10] border-[#E3A6B2]",
  fitness: "bg-[#4ADE80] text-[#052E16] border-[#86EFAC]",
  mindset: "bg-[#E5A93B] text-[#14120D] border-[#F6CF7A]",
  extra: "bg-emerald-400 text-emerald-950 border-emerald-200",
  xtra: "bg-emerald-400 text-emerald-950 border-emerald-200",
};

export const ATTRIBUTE_LABELS = {
  career: "Career",
  learning: "Learning",
  creative: "Creative",
  social: "Social",
  health: "Vitality",
  personality: "Mindset",
};

export const QUEST_TIERS = [
  { id: "errand", short: "Errand", label: "Errand", xp: 15, gold: 5, hint: "5–15 min" },
  { id: "quest", short: "Quest", label: "Quest", xp: 35, gold: 12, hint: "20–45 min" },
  { id: "challenge", short: "Challenge", label: "Challenge", xp: 60, gold: 25, hint: "1–2 hrs" },
  { id: "boss", short: "Boss", label: "Boss", xp: 100, gold: 45, hint: "Big milestone" },
];

export function getQuestTierForXP(xp = 15) {
  const val = Number(xp) || 0;
  if (val >= 90) return QUEST_TIERS[3];
  if (val >= 55) return QUEST_TIERS[2];
  if (val >= 30) return QUEST_TIERS[1];
  return QUEST_TIERS[0];
}

// Smart weighted keyword + phrase mapper to auto-assign attribute tags from a task title.
// Uses exact word boundaries and strips filler phrases (e.g. "work on ...") so tasks like
// "study cybersecurity" -> academics and "work on communication skills" -> social.
const FILLER_PHRASES = [
  /\bwork on\b/gi,
  /\bworking on\b/gi,
  /\bimprove\b/gi,
  /\bget better at\b/gi,
  /\bfocus on\b/gi,
  /\bspend time on\b/gi,
  /\btry to\b/gi,
  /\bneed to\b/gi,
  /\bremember to\b/gi,
  /\bprepare for\b/gi,
  /\bfinish\b/gi,
  /\bcomplete\b/gi,
  /\bdo my\b/gi,
  /\bdo a\b/gi,
  /\bpractice my\b/gi,
];

const KEYWORD_RULES = [
  {
    tag: "fitness",
    strong: [
      "run", "running", "gym", "workout", "exercise", "walk", "walking", "yoga", "stretch", "stretching",
      "swim", "swimming", "bike", "biking", "cycle", "cycling", "sleep", "nap", "water", "hydrate",
      "hydration", "protein", "diet", "healthy meal", "calories", "pushup", "pushups", "squat", "squats",
      "plank", "lift", "lifting", "weights", "jog", "jogging", "hike", "hiking", "cardio", "hiit",
      "pilates", "mobility", "posture", "skincare", "floss", "vitamins", "medicine", "medication",
      "doctor", "dentist", "checkup", "steps", "10k", "football", "basketball", "cricket", "badminton",
      "tennis", "boxing", "martial arts", "fitness", "health", "strength training", "warm up", "abs",
      "core workout", "leg day", "arm day", "chest day", "back day", "pullups", "pull ups",
    ],
    weak: ["rest", "meal", "cook", "eat", "body", "bed", "morning walk"],
  },
  {
    tag: "academics",
    strong: [
      "cybersecurity", "cyber security", "infosec", "pentest", "penetration testing", "ethical hacking",
      "ctf", "tryhackme", "hackthebox", "cryptography", "linux", "networking", "tcp", "firewall",
      "security audit", "python", "javascript", "typescript", "java", "cpp", "rust", "sql", "database",
      "algorithm", "algorithms", "leetcode", "dsa", "data structures", "machine learning", "deep learning",
      "artificial intelligence", "neural network", "cloud computing", "aws", "math", "mathematics",
      "calculus", "algebra", "geometry", "statistics", "probability", "physics", "chemistry", "biology",
      "economics", "psychology", "philosophy", "history", "geography", "literature", "science",
      "exam", "exams", "quiz", "midterm", "final", "finals", "lecture", "textbook", "chapter",
      "course", "class", "syllabus", "homework", "assignment", "flashcard", "flashcards", "anki",
      "essay", "thesis", "research", "paper", "revise", "revision", "notes", "certification", "cert",
      "ielts", "toefl", "gre", "gmat", "sat", "act", "jee", "neet", "upsc", "gate", "degree", "college",
      "university", "school", "spanish", "french", "german", "japanese", "korean", "hindi", "mandarin",
      "english grammar", "vocabulary", "duolingo", "tutorial", "documentation", "academics",
      "study", "studying",
    ],
    weak: ["read", "reading", "book", "learn", "learning", "practice", "review", "lesson", "module", "video course"],
  },
  {
    tag: "career",
    strong: [
      "code", "coding", "programming", "build", "ship", "deploy", "deployment", "backend", "frontend",
      "fullstack", "api", "app", "website", "bug", "bugs", "fix bug", "debug", "refactor", "feature",
      "pull request", "github", "git", "commit", "sprint", "ticket", "jira", "roadmap", "release",
      "production", "meeting", "standup", "sync", "client", "stakeholder", "resume", "cv", "cover letter",
      "job", "apply", "application", "internship", "interview", "mock interview", "portfolio website",
      "dev portfolio", "design portfolio", "career portfolio", "linkedin",
      "freelance", "startup", "business", "sales", "marketing", "product", "pitch", "pitch deck",
      "slide deck", "report", "proposal", "contract", "office", "career", "promotion", "networking event",
      "spreadsheet", "excel", "analytics", "kpi", "dashboard", "boss", "manager", "colleague", "workplace",
      "project", "deadline", "milestone", "deliverable", "email", "emails", "inbox",
    ],
    weak: ["plan", "draft", "update", "work"],
  },
  {
    tag: "finance",
    strong: [
      "budget", "budgeting", "save", "saving", "savings", "invest", "investing", "investment",
      "stock", "stocks", "etf", "mutual fund", "index fund", "crypto", "stock portfolio",
      "investment portfolio", "bill", "bills",
      "electricity bill", "phone bill", "rent", "mortgage", "tax", "taxes", "bank", "banking",
      "expense", "expenses", "track spending", "spending", "salary", "paycheck", "money", "finance",
      "financial", "invoice", "debt", "loan", "credit card", "subscription", "subscriptions",
      "net worth", "emergency fund", "transfer", "deposit", "refund", "insurance", "accounting",
    ],
    weak: ["pay", "buy", "cost", "shop", "groceries"],
  },
  {
    tag: "creative",
    strong: [
      "draw", "drawing", "paint", "painting", "sketch", "sketching", "illustrate", "illustration",
      "design", "ui", "ux", "figma", "wireframe", "mockup", "logo", "poster", "typography",
      "write", "writing", "blog", "blog post", "article", "novel", "story", "poem", "poetry",
      "script", "screenplay", "music", "guitar", "piano", "drums", "violin", "ukulele", "sing",
      "singing", "song", "songwriting", "lyrics", "beat", "compose", "video", "video edit", "editing",
      "photo", "photography", "camera", "shoot", "reel", "youtube", "podcast", "thumbnail", "animate",
      "animation", "blender", "3d", "craft", "art", "artwork", "calligraphy", "origami", "knit",
      "knitting", "sewing", "woodwork", "ceramic", "pottery", "prototype", "creative", "bake", "baking",
    ],
    weak: ["create", "make", "edit", "record", "brainstorm", "idea", "ideas"],
  },
  {
    tag: "social",
    strong: [
      "communication", "communication skills", "public speaking", "speaking", "conversation",
      "conversations", "small talk", "active listening", "listening", "negotiation", "persuasion",
      "empathy", "charisma", "storytelling", "debate", "assertive", "assertiveness", "eye contact",
      "body language", "social skills", "people skills", "interpersonal", "feedback", "presentation",
      "present", "speech", "toastmasters", "networking", "reach out", "catch up", "hang out", "hangout",
      "call", "phone call", "video call", "text", "reply", "respond", "mom", "dad", "mother", "father",
      "parents", "brother", "sister", "sibling", "family", "friend", "friends", "partner", "girlfriend",
      "boyfriend", "spouse", "wife", "husband", "dinner with", "lunch with", "coffee with", "visit",
      "gift", "birthday", "anniversary", "date night", "party", "meet", "meetup", "thank", "thank you",
      "apologize", "mentor", "mentee", "team", "community", "volunteer", "compliment", "greet",
    ],
    weak: ["message", "talk", "chat", "share", "invite", "club", "group", "social"],
  },
  {
    tag: "mindset",
    strong: [
      "meditate", "meditation", "journal", "journaling", "diary", "breathe", "breathing", "breathwork",
      "reflect", "reflection", "gratitude", "clean", "clean room", "tidy", "organize", "declutter",
      "laundry", "dishes", "sweep", "vacuum", "make bed", "desk reset", "detox", "dopamine detox",
      "no phone", "screen time", "social media detox", "pray", "prayer", "mindful", "mindfulness",
      "affirmation", "affirmations", "cold shower", "discipline", "deep work", "self improvement",
      "confidence", "self esteem", "anger", "stress", "anxiety", "calm", "patience", "therapy",
      "time management", "morning routine", "night routine", "weekly review", "daily review",
      "plan day", "goal setting", "goals", "habit", "habits", "willpower", "clarity", "silence",
      "visualization", "mental health", "mindset", "reset", "stoicism", "self reflection",
    ],
    weak: ["focus", "quiet", "peace", "routine", "think", "plan"],
  },
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesTerm(text, term) {
  const escaped = escapeRegex(term.toLowerCase());
  const pattern = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
  return pattern.test(text);
}

export function inferTagsFromTitle(title = "") {
  const raw = String(title).trim();
  if (!raw) return [];

  // Strip filler phrases so "work on communication skills" focuses on "communication skills"
  let cleaned = raw.toLowerCase();
  for (const rx of FILLER_PHRASES) {
    cleaned = cleaned.replace(rx, " ");
  }
  cleaned = cleaned.replace(/\s+/g, " ").trim() || raw.toLowerCase();

  // Split compound clauses ("study cybersecurity and work on communication skills",
  // "run 5k, meditate, and read 1 chapter")
  const clauses = cleaned
    .split(/(?:\s*[,;+]\s*|\s+(?:and|&|then|also)\s+)/i)
    .map((c) => c.trim())
    .filter(Boolean);

  const totalScores = {};
  const bestPerClause = [];

  for (const clause of clauses) {
    const clauseScores = {};
    for (const rule of KEYWORD_RULES) {
      let score = 0;
      for (const word of rule.strong) {
        if (matchesTerm(clause, word)) {
          // Multi-word phrases carry higher specificity than single keywords
          score += word.includes(" ") ? 4 : 2.5;
        }
      }
      for (const word of rule.weak) {
        if (matchesTerm(clause, word)) {
          score += 1;
        }
      }
      if (score > 0) {
        clauseScores[rule.tag] = score;
        totalScores[rule.tag] = (totalScores[rule.tag] || 0) + score;
      }
    }

    const sortedClause = Object.entries(clauseScores).sort((a, b) => b[1] - a[1]);
    if (sortedClause.length > 0) {
      bestPerClause.push(sortedClause[0][0]);
    }
  }

  // First honor distinct top tags from each clause of a compound task
  const selected = [];
  for (const tag of bestPerClause) {
    if (!selected.includes(tag)) selected.push(tag);
    if (selected.length >= 3) break;
  }

  // If single clause, pick top tag plus any strong second domain match (>= 2.5 points)
  if (clauses.length <= 1) {
    const ranked = Object.entries(totalScores).sort((a, b) => b[1] - a[1]);
    if (ranked.length === 0) return [];
    const out = [ranked[0][0]];
    if (ranked.length > 1 && ranked[1][1] >= 2.5) {
      out.push(ranked[1][0]);
    }
    return out;
  }

  return selected;
}

export const DEFAULT_TABS = [
  "daily",
  "weekly",
  "monthly",
  "quarterly",
  "yearly",
  "deadlines",
];

export const TAB_LABELS = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
  deadlines: "Deadlines",
};

// Re-framed, encouraging achievement definitions (single source of truth)
export const ACHIEVEMENTS_LIST = [
  { id: "getting_started", title: "First step", description: "Complete your first quest.", category: "Journey", rewardXP: 50, tier: 1 },
  { id: "consistency_i", title: "Steady flame", description: "Reach a rhythm of 3 on any streak.", category: "Rhythm", rewardXP: 100, tier: 1 },
  { id: "level_i", title: "Level 1", description: "Reach Level 1.", category: "Milestones", rewardXP: 200, tier: 1 },
  { id: "level_ii", title: "Level 2", description: "Reach Level 2.", category: "Milestones", rewardXP: 200, tier: 1 },
  { id: "level_iii", title: "Level 3", description: "Reach Level 3.", category: "Milestones", rewardXP: 200, tier: 2 },
  { id: "level_iv", title: "Level 4", description: "Reach Level 4.", category: "Milestones", rewardXP: 200, tier: 2 },
  { id: "level_v", title: "Level 5", description: "Reach Level 5.", category: "Milestones", rewardXP: 200, tier: 2 },
  { id: "level_vi", title: "Level 6", description: "Reach Level 6.", category: "Milestones", rewardXP: 200, tier: 3 },
  { id: "level_vii", title: "Level 7", description: "Reach Level 7.", category: "Milestones", rewardXP: 200, tier: 3 },
  { id: "level_viii", title: "Level 8", description: "Reach Level 8.", category: "Milestones", rewardXP: 200, tier: 3 },
  { id: "level_ix", title: "Level 9", description: "Reach Level 9.", category: "Milestones", rewardXP: 200, tier: 3 },
  { id: "level_x", title: "Level 10", description: "Reach Level 10.", category: "Milestones", rewardXP: 200, tier: 4 },
  { id: "level_xi", title: "Level 11", description: "Reach Level 11.", category: "Milestones", rewardXP: 200, tier: 4 },
  { id: "level_xii", title: "Level 12", description: "Reach Level 12.", category: "Milestones", rewardXP: 200, tier: 4 },
  { id: "level_xiii", title: "Level 13", description: "Reach Level 13.", category: "Milestones", rewardXP: 200, tier: 4 },
  { id: "level_xiv", title: "Level 14", description: "Reach Level 14.", category: "Milestones", rewardXP: 200, tier: 5 },
  { id: "level_xv", title: "Level 15", description: "Reach Level 15.", category: "Milestones", rewardXP: 200, tier: 5 },
  { id: "level_xvi", title: "Level 16", description: "Reach Level 16.", category: "Milestones", rewardXP: 200, tier: 5 },
  { id: "level_xvii", title: "Level 17", description: "Reach Level 17.", category: "Milestones", rewardXP: 200, tier: 5 },
  { id: "level_xviii", title: "Level 18", description: "Reach Level 18.", category: "Milestones", rewardXP: 200, tier: 6 },
  { id: "level_xix", title: "Level 19", description: "Reach Level 19.", category: "Milestones", rewardXP: 200, tier: 6 },
  { id: "level_xx", title: "Level 20", description: "Reach Level 20.", category: "Milestones", rewardXP: 200, tier: 6 },
  { id: "level_xxi", title: "Level 21", description: "Reach Level 21.", category: "Milestones", rewardXP: 200, tier: 6 },
  { id: "level_xxii", title: "Level 22", description: "Reach Level 22.", category: "Milestones", rewardXP: 200, tier: 7 },
  { id: "level_xxiii", title: "Level 23", description: "Reach Level 23.", category: "Milestones", rewardXP: 200, tier: 7 },
  { id: "level_xxiv", title: "Level 24", description: "Reach Level 24.", category: "Milestones", rewardXP: 200, tier: 7 },
  { id: "level_xxv", title: "Level 25", description: "Reach Level 25.", category: "Milestones", rewardXP: 200, tier: 7 },
  // Positive reframed resilience & reflection achievements (preserving legacy Firestore IDs)
  { id: "patchup_1", title: "Kept the thread", description: "Choose to keep an active streak.", category: "Resilience", rewardXP: 50, tier: 1 },
  { id: "patchup_2", title: "Held steady", description: "Keep an active streak 10 times.", category: "Resilience", rewardXP: 100, tier: 2 },
  { id: "patchup_3", title: "Anchor keeper", description: "Keep an active streak 50 times.", category: "Resilience", rewardXP: 150, tier: 3 },
  { id: "conscience_speaks_1", title: "Second chance", description: "Give a paused streak another try.", category: "Resilience", rewardXP: 50, tier: 1 },
  { id: "conscience_speaks_2", title: "Open door", description: "Revisit a paused streak 10 times.", category: "Resilience", rewardXP: 100, tier: 2 },
  { id: "emergency_exit_1", title: "Stayed with it", description: "Hold onto an urgent quest instead of dropping it.", category: "Resilience", rewardXP: 50, tier: 1 },
  { id: "heartless_1", title: "Clean slate", description: "Retire a streak that no longer fits.", category: "Reflection", rewardXP: 50, tier: 1 },
  { id: "fake_promises_1", title: "Letting go", description: "Clear out a paused streak to reduce clutter.", category: "Reflection", rewardXP: 50, tier: 1 },
  { id: "managed_by_disaster_1", title: "Course correction", description: "Drop an urgent quest to protect your energy.", category: "Reflection", rewardXP: 50, tier: 1 },
  { id: "first_failure", title: "First stumble", description: "Every hero misses one. Keep moving.", category: "Reflection", rewardXP: 50, tier: 1 },
  { id: "dozen_failures", title: "Still standing", description: "Logged 12 missed quests and kept showing up.", category: "Reflection", rewardXP: 100, tier: 2 },
  { id: "failure_centurion", title: "Unbothered", description: "Showed up even after 100 imperfect days.", category: "Reflection", rewardXP: 200, tier: 4 },
];

export const PIP_MESSAGES = {
  idle: [
    "One quiet win today is enough to move the needle.",
    "Pick your easiest quest first and let momentum take over.",
    "The lantern stays lit whether you finish one or all of them.",
    "Small steady days beat rare heroic ones.",
  ],
  celebrating: [
    "Nice work. Momentum is building.",
    "Checked off and logged. Keep the pace comfortable.",
    "Another notch in the almanac. Well done.",
  ],
  returning: [
    "Welcome back. I kept the lantern lit while you were away.",
    "No catching up required. Start right here with today.",
    "Missed days happen to everyone. Ready for one small win?",
  ],
  resting: [
    "Taking a lighter day is part of staying in the game.",
    "You showed up and checked in. That already counts.",
    "Everything can wait until tomorrow if today is full.",
  ],
  allDone: [
    "Today's board is clear. Rest easy, traveler.",
    "Every quest for today is settled. Enjoy the quiet.",
  ],
};

export function getDaysBetweenDates(fromDateStr, toDate = new Date()) {
  if (!fromDateStr) return 0;
  const parts = String(fromDateStr).split("-");
  if (parts.length !== 3) return 0;
  const from = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const to = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
  if (isNaN(from.getTime())) return 0;
  return Math.max(0, Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)));
}

export function calculateRollingMomentum(tasks = [], now = new Date()) {
  const daily = tasks.filter((t) => (t.frequency || "daily") === "daily");
  if (daily.length === 0) return { percent: 0, completedToday: 0, totalToday: 0, activeHabits: 0 };

  const completedToday = daily.filter((t) =>
    t.type === "streak" ? !!t.completedInCurrentPeriod : t.status === "completed"
  ).length;
  const totalToday = daily.length;
  const activeHabits = daily.filter((t) => t.type === "streak" && ((t.streakCount || 0) > 0 || t.completedInCurrentPeriod)).length;

  const todayPct = totalToday > 0 ? completedToday / totalToday : 0;
  const habitBonus = Math.min(0.25, activeHabits * 0.05);
  const percent = Math.min(100, Math.round((todayPct * 0.85 + habitBonus) * 100));

  return { percent, completedToday, totalToday, activeHabits };
}
