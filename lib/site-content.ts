export type ProjectStatus = "live" | "open-source" | "coming-soon";

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  live: "Live",
  "open-source": "Open source",
  "coming-soon": "Coming Soon",
};
export type ProjectCategory = "phone" | "desktop" | "other" | "both";

export interface ProjectLinkSet {
  route: `/projects/${string}`;
  demoUrl?: string;
  repoUrl?: string;
  architectureUrl?: string;
  termsRoute?: `/projects/${string}/terms` | `/terms/${string}.html`;
  privacyRoute?: `/projects/${string}/privacy` | `/privacy/${string}.html`;
  deleteAccountRoute?: `/projects/${string}/delete-account`;
}

export interface ProjectCaseStudy {
  overview: string;
  problem: string;
  solution: string;
  architecture: string;
  highlights: string[];
}

export interface ProjectItem {
  slug: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  category: ProjectCategory;
  tech: string[];
  links: ProjectLinkSet;
  caseStudy?: ProjectCaseStudy;
}

export interface NavItem {
  label: string;
  href: `#${string}` | `/projects/${string}` | string;
  external?: boolean;
}

export type ContactItemId = "github" | "linkedin" | "email";

export interface ContactItem {
  id: ContactItemId;
  label: string;
  href: string;
  external?: boolean;
  value?: string;
  copyValue?: string;
  actionLabel?: string;
}

export const SECTION_IDS = {
  home: "home",
  about: "about",
  experience: "experience",
  projects: "projects",
  contact: "contact",
} as const;

export const SITE_META = {
  title: "Pandabyte | Huntington Co – Software Engineer & Full-Stack Developer",
  description:
    "Pandabyte is the portfolio of Huntington Co, a software engineer and UCLA computer science graduate joining Amazon. Featuring Nibble (a student dining app), a transformer language model built from scratch, computer vision, and robotics projects.",
  shortDescription:
    "Portfolio of Huntington Co, software engineer (UCLA CS, joining Amazon). Mobile apps, machine learning from scratch, and computer vision.",
  siteName: "Pandabyte",
  url: "https://www.pandabyte.dev",
  ogImage: "/og.png",
  keywords: [
    "Pandabyte",
    "Huntington Co",
    "software engineer",
    "full-stack developer",
    "UCLA",
    "React Native",
    "Next.js",
    "Nibble",
    "portfolio",
  ],
} as const;

export const RESUME_PATH = "/Huntington_SWE_Resume.pdf";

export const PROJECTS: ProjectItem[] = [
  {
    slug: "nibble",
    title: "Nibble",
    summary:
      "Bruin dining companion with dietary filtering, favorites, social features, and meal planning.",
    status: "live",
    category: "phone",
    tech: ["React Native", "Expo", "TypeScript", "Supabase"],
    links: {
      route: "/projects/nibble",
      architectureUrl: "/projects/nibble#architecture",
      privacyRoute: "/privacy/nibble_policy.html",
      deleteAccountRoute: "/projects/nibble/delete-account",
    },
    caseStudy: {
      overview:
        "Nibble is a UCLA dining companion that helps students quickly find meals that match dietary preferences, with reliable menu access and low-friction UX.",
      problem:
        "Students often check multiple menu sources, parse inconsistent food information, and repeatedly apply dietary constraints, which slows daily decisions.",
      solution:
        "Nibble consolidates menu data into a mobile-first flow with saved preferences, clear filtering, favorites, and group meal planning.",
      architecture:
        "Built with a TypeScript, React Native, and Expo client backed by Supabase authentication, data, and storage.",
      highlights: [
        "Preference-aware filtering for faster meal decisions.",
        "Favorites, friends, group chat, and shared meal plans.",
        "Dining hall and food truck menus with configurable notifications.",
      ],
    },
  },
  {
    slug: "campus-event-escrow",
    title: "Ducky's Money Bin",
    summary:
      "Campus event payments and escrow workflow for org invites, member signups, held funds, and policy-based refunds.",
    status: "live",
    category: "phone",
    tech: ["React Native", "Expo", "TypeScript", "Stripe", "Supabase"],
    links: {
      route: "/projects/campus-event-escrow",
      termsRoute: "/terms/campus_event_escrow_terms.html",
      privacyRoute: "/privacy/campus_event_escrow_policy.html",
      deleteAccountRoute: "/projects/campus-event-escrow/delete-account",
    },
  },
  {
    slug: "transformer-language-model",
    title: "Transformer LM",
    summary:
      "Decoder-only transformer built from scratch in PyTorch, with every layer written by hand from raw tensors.",
    status: "open-source",
    category: "desktop",
    tech: ["Python", "PyTorch", "pytest"],
    links: {
      route: "/projects/transformer-language-model",
      repoUrl: "https://github.com/PandaOats/transformer-language-model",
    },
    caseStudy: {
      overview:
        "A Llama-style, decoder-only language model implemented from first principles, using only raw tensors and torch.nn.Parameter instead of built-in layers like nn.Linear, nn.MultiheadAttention, or F.softmax.",
      problem:
        "High-level framework layers hide how a transformer actually works, which makes it hard to reason about shapes, numerical stability, and causality.",
      solution:
        "Each component is written by hand and tested on its own, then composed into the full model: embedding, a stack of transformer blocks, a final norm, and the language-model head. It uses my byte-level BPE tokenizer.",
      architecture:
        "Pre-norm RMSNorm, causal multi-head self-attention with rotary position embeddings (RoPE), a SwiGLU feed-forward network, and cross-entropy loss computed with the log-sum-exp trick. The design follows the Llama-style architecture in Stanford's public CS336 course materials.",
      highlights: [
        "Linear and embedding layers with truncated-normal initialization.",
        "RoPE with cached sin and cos tables, and a numerically stable softmax.",
        "14 pytest tests check shapes, values, and that later tokens never change earlier outputs.",
      ],
    },
  },
  {
    slug: "motion-detection",
    title: "Motion Detection",
    summary:
      "Real-time webcam pipeline that detects people with YOLOv8, tracks them across frames, and flags who is moving.",
    status: "open-source",
    category: "desktop",
    tech: ["Python", "OpenCV", "YOLOv8", "pytest"],
    links: {
      route: "/projects/motion-detection",
      repoUrl: "https://github.com/PandaOats/motion_detection",
    },
    caseStudy: {
      overview:
        "A real-time computer vision pipeline that answers one question for each person in frame: are they moving right now, did they move a moment ago, or are they still?",
      problem:
        "Raw motion masks flicker and can't say who moved, while a person detector alone can't say whether anyone is moving.",
      solution:
        "The pipeline combines background-subtraction motion regions with person detection and tracking, so motion is attributed to a stable, tracked person.",
      architecture:
        "Each frame passes through four stages: an OpenCV MOG2 motion mask, YOLOv8 person detection, a SORT-style tracker that matches boxes with IoU and the Hungarian algorithm, and a per-track state machine.",
      highlights: [
        "Tracks are ACTIVE within 0.5 s of motion, RECENT within 3 s, and hidden after that.",
        "Runs detection every few frames on CPU and every frame on CUDA to keep the frame rate up.",
        "Tests cover motion overlap, the state machine, and a full pipeline smoke run.",
      ],
    },
  },
  {
    slug: "gidi",
    title: "GIDI",
    summary:
      "LEGO robotics build that combines sensors, YOLOv8, and OpenCV to track a selected target and launch red toy balls.",
    status: "live",
    category: "other",
    tech: ["Python", "YOLOv8", "OpenCV", "Sensors", "LEGO Robotics"],
    links: {
      route: "/projects/gidi",
    },
  },
];

export const NAV_ITEMS: NavItem[] = [
  { label: "About", href: `#${SECTION_IDS.about}` },
  { label: "Experience", href: `#${SECTION_IDS.experience}` },
  { label: "Projects", href: `#${SECTION_IDS.projects}` },
  { label: "Contact", href: `#${SECTION_IDS.contact}` },
  { label: "Resume", href: RESUME_PATH, external: true },
];

export const CONTACT_ITEMS: ContactItem[] = [
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/PandaOats",
    external: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/huntington-co/",
    external: true,
  },
  {
    id: "email",
    label: "Email",
    href: "mailto:CoHuntington7@gmail.com",
    value: "CoHuntington7@gmail.com",
    copyValue: "CoHuntington7@gmail.com",
    actionLabel: "Open mail app",
  },
];
