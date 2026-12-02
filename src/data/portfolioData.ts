export interface HeroMetric {
  value: string;
  label: string;
  detail: string;
}

export type ProjectCategory =
  | 'All Works'
  | 'Security'
  | 'WebAssembly'
  | 'Cross-Platform'
  | 'Systems & Compilers'
  | 'File Systems';

export interface CaseStudy {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All Works'>;
  year: string;
  organization: string;
  role: string;
  art: 'ar-extensions' | 'hazen' | 'pytml' | 'biokyn' | 'k-lang';
  shortDesc: string;
  summary: string;
  challenge: string;
  outcome: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  externalLabel: string;
  externalUrl: string;
  featured?: boolean;
}

export interface ArsenalGroup {
  title: string;
  items: string[];
}

export interface MilestoneItem {
  number: string;
  role: string;
  organization: string;
  period: string;
  impact: string;
}

export interface ProfileLink {
  label: string;
  url: string;
}

export interface AchievementEntry {
  id: string;
  date: string;
  monthKey: 'may' | 'jun' | 'jul' | 'aug' | 'sep' | 'oct' | 'nov';
  category: string;
  title: string;
  detail: string;
  highlight: string;
}

export const ACHIEVEMENTS: AchievementEntry[] = [
  {
    id: 'isc2-candidate',
    date: 'May 2026',
    monthKey: 'may',
    category: 'Certification',
    title: 'ISC2 Candidate Status',
    detail:
      'Earned ISC2 Candidate status with the International Information System Security Certification Consortium.',
    highlight: 'ISC2',
  },
  {
    id: 'cisco-ethical-hacker',
    date: 'May 2026',
    monthKey: 'may',
    category: 'Security Credential',
    title: 'Cisco Ethical Hacker Certification',
    detail:
      'Earned the Cisco Ethical Hacker certification validating offensive testing and system hardening methodology.',
    highlight: 'Cisco',
  },
  {
    id: 'psf-contributing',
    date: 'June 2026',
    monthKey: 'jun',
    category: 'Membership',
    title: 'Python Software Foundation Contributing Member',
    detail:
      'Joined the Python Software Foundation (PSF) as an official Contributing Member.',
    highlight: 'PSF Member',
  },
  {
    id: 'azure-pentest',
    date: 'June 2026',
    monthKey: 'jun',
    category: 'Cloud Security',
    title: 'Introduction to Azure Penetration Testing',
    detail:
      'Completed "Introduction to Azure Penetration Testing" training via Altered Security.',
    highlight: 'Altered Security',
  },
  {
    id: 'pytml-v1',
    date: 'June – July 2026',
    monthKey: 'jun',
    category: 'Open Source',
    title: 'Pytml v1.0 Released',
    detail:
      'Developed and released Pytml v1.0, a zero-config JavaScript library to run Python directly in the browser via Pyodide.',
    highlight: 'Browser Python',
  },
  {
    id: 'nasa-techport',
    date: 'July 2026',
    monthKey: 'jul',
    category: 'Vulnerability Discovery',
    title: 'NASA TechPort Unauthenticated API Discovery',
    detail:
      'Discovered an unauthenticated API in the NASA TechPort system exposing 18,738 valid NASA employee email addresses.',
    highlight: '18,738 Records',
  },
  {
    id: 'nasa-vdp-hof',
    date: 'Aug 1, 2026',
    monthKey: 'aug',
    category: 'Hall of Fame',
    title: 'NASA VDP Hall of Fame Induction',
    detail:
      'Formally inducted into the NASA Vulnerability Disclosure Program (VDP) Hall of Fame via Bugcrowd for responsible security research.',
    highlight: 'NASA VDP',
  },
  {
    id: 'pandas-first-prs',
    date: 'Aug 14 & 18, 2026',
    monthKey: 'aug',
    category: 'Core Open Source',
    title: 'First Pull Requests to Core pandas',
    detail:
      'Opened first pull requests to the core pandas repository, fixing tokenizer error messages and test metadata.',
    highlight: 'pandas Core',
  },
  {
    id: 'wikidata-entity',
    date: 'Aug 24, 2026',
    monthKey: 'aug',
    category: 'Public Record',
    title: 'Official Wikidata Entity Published (Q140290370)',
    detail:
      'Created and published the official structured Wikidata Entity for Aswanth R (Q140290370).',
    highlight: 'Q140290370',
  },
  {
    id: 'pressrelease-in',
    date: 'Aug 25, 2026',
    monthKey: 'aug',
    category: 'Press',
    title: 'Syndicated Feature on PressRelease.in',
    detail:
      'Featured in a syndicated press release on PressRelease.in recognizing NASA and Python open-source community achievements.',
    highlight: 'PressRelease.in',
  },
  {
    id: 'fall-oss-sprint',
    date: 'Aug 29, 2026',
    monthKey: 'aug',
    category: 'Contribution Sprint',
    title: 'Fall Open-Source Contribution Sprint',
    detail:
      'Started the fall open-source contribution sprint resulting in 30+ PRs, 24 code reviews, and 39 repositories touched across GitHub.',
    highlight: '30+ PRs · 39 Repos',
  },
  {
    id: 'nasa-subdomain-reports',
    date: 'Sept 4, 2026',
    monthKey: 'sep',
    category: 'Security Research',
    title: 'NASA VDP Subdomain & Directory Reports',
    detail:
      'Submitted multiple vulnerability reports to NASA VDP covering Subdomain Takeovers and exposed Directory Listings.',
    highlight: 'NASA VDP',
  },
  {
    id: 'biokyn-release',
    date: 'Sept 2026',
    monthKey: 'sep',
    category: 'Cryptography',
    title: 'BioKyn VOPRF Bot Defense Built',
    detail:
      'Developed BioKyn, an open-source, self-hostable cryptographic alternative to reCAPTCHA powered by Verifiable Oblivious Pseudorandom Functions (VOPRF).',
    highlight: 'VOPRF Protocol',
  },
  {
    id: 'devto-pyscript-viral',
    date: 'Sept 28, 2026',
    monthKey: 'sep',
    category: 'Technical Writing',
    title: 'Viral Dev.to Article on Browser Python',
    detail:
      'Published "PyScript is in maintenance mode. Here\'s what\'s left for Python in the browser" on Dev.to, driving thousands of views.',
    highlight: 'Thousands of Views',
  },
  {
    id: 'pandas-pr-69485',
    date: 'Oct 14, 2026',
    monthKey: 'oct',
    category: 'Memory Safety',
    title: 'Merged pandas PR #69485 (C Segfault Fix)',
    detail:
      'Merged PR #69485 into pandas, resolving a C-level memory safety segfault in the C JSON encoder and exception handling in apply_tzinfo_offset.',
    highlight: 'PR #69485 Merged',
  },
  {
    id: 'pandas-pr-71432',
    date: 'Oct 21, 2026',
    monthKey: 'oct',
    category: 'Architecture Rewrite',
    title: 'Opened pandas PR #71432 (HDFStore Query Rewrite)',
    detail:
      'Opened PR #71432, a 410-line rewrite of HDFStore.select query logic improving maintainability and correctness.',
    highlight: '410-Line Rewrite',
  },
  {
    id: 'dataannotation-pass',
    date: 'Oct 29, 2026',
    monthKey: 'oct',
    category: 'Engineering Assessment',
    title: 'DataAnnotation Technical Assessment Passed',
    detail:
      'Passed the technical assessment for DataAnnotation specializing in AI code evaluation.',
    highlight: 'AI Code Eval',
  },
  {
    id: 'pandas-top-7',
    date: 'Oct 2026',
    monthKey: 'oct',
    category: 'Global Ranking',
    title: 'Ranked #7 Top pandas Contributor',
    detail:
      'Ranked #7 Top Contributor in the pandas repository for October on OSS Insight alongside core maintainers.',
    highlight: '#7 OSS Insight',
  },
  {
    id: 'python-weekly-772',
    date: 'Nov 19, 2026',
    monthKey: 'nov',
    category: 'Publication',
    title: 'Pytml Featured in Python Weekly #772',
    detail:
      'Pytml was featured in Python Weekly Issue 772 under "Interesting Projects, Tools, and Libraries."',
    highlight: 'Issue 772',
  },
  {
    id: 'psf-wiki-verified',
    date: 'Nov 20, 2026',
    monthKey: 'nov',
    category: 'Foundation Record',
    title: 'PSF Fellow Nomination Verified on Official Wiki',
    detail:
      'Following self-nomination on Oct 4, PSF Fellow Membership nomination was officially recorded and verified on the Python Software Foundation Wiki.',
    highlight: 'PSF Fellow',
  },
  {
    id: 'pyodide-blog-guest',
    date: 'Nov 21, 2026',
    monthKey: 'nov',
    category: 'Guest Author',
    title: 'Official Pyodide Blog Post Published',
    detail:
      'Published a guest post on the official Pyodide blog titled "Pytml: Python in Your HTML with a Single Script Tag."',
    highlight: 'Pyodide Blog',
  },
  {
    id: 'pandas-pr-71431-merged',
    date: 'Nov 23, 2026',
    monthKey: 'nov',
    category: 'Core Open Source',
    title: 'Merged pandas PR #71431 (Styler Tooltip Fix)',
    detail:
      'Merged PR #71431 into core pandas (opened Oct 21), permanently resolving the Styler title-mode tooltip bug.',
    highlight: 'PR #71431 Merged',
  },
  {
    id: 'still-sounds-like-you',
    date: 'Nov 24, 2026',
    monthKey: 'nov',
    category: 'Creative Release',
    title: 'Released "Still Sounds Like You"',
    detail:
      'Released the AI-assisted lo-fi music track "Still Sounds Like You" on YouTube.',
    highlight: 'YouTube Release',
  },
  {
    id: 'pandas-pr-72412',
    date: 'Nov 28, 2026',
    monthKey: 'nov',
    category: 'Core Open Source',
    title: 'Opened pandas PR #72412',
    detail:
      'Opened PR #72412 into core pandas, fixing DataFrame.fillna(axis=1) compatibility with dict and Series replacements.',
    highlight: 'PR #72412',
  },
  {
    id: 'crunchbase-knowledge-panel',
    date: 'Nov 2026',
    monthKey: 'nov',
    category: 'Global Visibility',
    title: 'Crunchbase Rank #8,414 & Google Knowledge Panel',
    detail:
      'Reached a Crunchbase Rank of 8,414 (Top 0.4% globally out of 2.2M profiles) and secured an official Google Knowledge Panel.',
    highlight: 'Top 0.4% · Rank #8,414',
  },
];

export const PROFILE = {
  name: 'Aswanth R',
  handle: 'NodeX-AR',
  role: 'Python Dev & Ethical Hacker',
  location: 'Thiruvananthapuram, Kerala, India',
  email: 'aswanthr82@gmail.com',
  website: 'https://a-r.is-a.dev/',
  portraitSrc: '/assets/portrait.webp',
  portraitOverlaySrc: '/assets/portrait-overlay.webp',
  portraitAlt: 'Black and white portrait of Aswanth R (NodeX-AR)',
  lead: "Python dev & ethical hacker. I deconstruct systems and edit any language. If it's code, I can fix it.",
  credentialsLine:
    '69 Repositories · 2,130 Contributions · Developer Program Member · @Py-Contributors · @biokyn · @K-S-C · @AR-Extensions',
  terminalCommand: '$ curl -sL a-r.is-a.dev/whoami',
};

export const GITHUB_METRICS: HeroMetric[] = [
  {
    value: '69',
    label: 'Repositories',
    detail: 'Public open-source & security tools',
  },
  {
    value: '2,130',
    label: 'Yearly Commits',
    detail: '94% commits across 90+ repos',
  },
  {
    value: '6 Orgs',
    label: 'Collaborations',
    detail: 'Py-Contributors, biokyn, K-S-C, AR-Extensions',
  },
  {
    value: 'GitHub Pro',
    label: 'Developer Program',
    detail: 'Starstruck · Pull Shark x2 · Galaxy Brain',
  },
];

// Ordered cleanly for the 5-card symmetrical fanned arc:
// Left-outer -> Left-inner -> CENTER TOP (Pytml) -> Right-inner -> Right-outer
export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'ar-extensions',
    title: 'AR-Extensions',
    category: 'File Systems',
    year: '2026',
    organization: 'AR-Extensions',
    role: 'Creator & Author',
    art: 'ar-extensions',
    shortDesc: 'One unified file extension for every file type with built-in compression.',
    summary:
      "World's first unified file extension engineered for every type of file with built-in native compression and metadata encapsulation.",
    challenge:
      'Managing diverse file formats across disparate runtimes creates format fragmentation and unnecessary storage overhead.',
    outcome:
      'Built AR-Extensions under the @AR-Extensions organization to encapsulate arbitrary payloads with native compression in a single container spec.',
    metrics: [
      { label: 'Compression', value: 'Built-in' },
      { label: 'Scope', value: 'All Files' },
      { label: 'Org', value: '@AR-Extensions' },
    ],
    stack: ['C', 'Python', 'Compression', 'File Systems'],
    externalLabel: 'View AR-Extensions',
    externalUrl: 'https://github.com/AR-Extensions',
  },
  {
    id: 'hazen',
    title: 'Hazen',
    category: 'Cross-Platform',
    year: '2026',
    organization: 'NodeX-AR',
    role: 'Creator & Architect',
    art: 'hazen',
    shortDesc: 'Self-contained camera, media album, and editor built in one HTML core.',
    summary:
      'A camera, photo/video album, and editor in one unified app. Runs identical self-contained web code wrapped cleanly for Android, iOS, and desktop.',
    challenge:
      'Cross-platform media workflows typically force separate native codebases and heavyweight build dependencies per operating system.',
    outcome:
      'Engineered Hazen around a portable single-file core (demo.html) delivering unified capture, browsing, and editing across every platform.',
    metrics: [
      { label: 'Codebase', value: 'Single HTML' },
      { label: 'Targets', value: 'Android · iOS · Desktop' },
      { label: 'Stack', value: 'HTML / WebAPI' },
    ],
    stack: ['HTML', 'JavaScript', 'Web Media APIs', 'Cross-Platform'],
    externalLabel: 'Explore Hazen',
    externalUrl: 'https://github.com/NodeX-AR/Hazen',
  },
  {
    id: 'pytml',
    title: 'Pytml',
    category: 'WebAssembly',
    year: '2026',
    organization: 'NodeX-AR / Py-Contributors',
    role: 'Creator & Maintainer',
    art: 'pytml',
    featured: true,
    shortDesc: '15KB lightweight PyScript alternative running Python in HTML with one tag.',
    summary:
      'A 15KB lightweight PyScript alternative that executes native Python directly inside HTML script tags, evolving into v2.6.0 with Pyodide & pytml.game.',
    challenge:
      'Bringing Python to standard web pages historically required server backends or multi-megabyte client framework bundles.',
    outcome:
      'Shipped Pytml with zero-config HTML integration, helper modules injected at startup, and published research benchmarks (Zenodo DOI: 10.5281/zenodo.20786716).',
    metrics: [
      { label: 'Footprint', value: '15 KB' },
      { label: 'Stars', value: '29 Stars' },
      { label: 'Release', value: 'v2.6.0' },
    ],
    stack: ['HTML', 'Python', 'Pyodide', 'WebAssembly'],
    externalLabel: 'Inspect Pytml on GitHub',
    externalUrl: 'https://github.com/NodeX-AR/Pytml',
  },
  {
    id: 'biokyn',
    title: 'BioKyn',
    category: 'Security',
    year: '2026',
    organization: 'biokyn',
    role: 'Architect & Maintainer',
    art: 'biokyn',
    shortDesc: 'Zero-knowledge cryptographic bot defense built with pointer dynamics.',
    summary:
      'Zero-knowledge cryptographic bot defense engine converting mouse pointer dynamics into verifiable oblivious pseudorandom function (VOPRF) proofs.',
    challenge:
      'Legacy CAPTCHA systems degrade user experience with visual puzzles while harvesting invasive behavioral telemetry cookies.',
    outcome:
      'Architected a self-hostable TypeScript VOPRF pipeline proving human interaction mathematically with zero tracking surveillance.',
    metrics: [
      { label: 'Telemetry', value: '0 bytes' },
      { label: 'Protocol', value: 'VOPRF' },
      { label: 'Language', value: 'TypeScript' },
    ],
    stack: ['TypeScript', 'VOPRF', 'Cryptography', 'WebAPI'],
    externalLabel: 'Inspect BioKyn',
    externalUrl: 'https://github.com/biokyn/biokyn',
  },
  {
    id: 'k-lang',
    title: 'K Language',
    category: 'Systems & Compilers',
    year: '2026',
    organization: 'K-S-C',
    role: 'Core Systems Contributor',
    art: 'k-lang',
    shortDesc: 'Custom systems programming language compiler and core toolchain in Rust.',
    summary:
      'Source code, compiler pipeline, and core language specifications for the K programming language developed under @K-S-C.',
    challenge:
      'Designing deterministic parsing, low-overhead memory semantics, and clean ergonomics in a custom systems language.',
    outcome:
      'Built and structured core language tooling and syntax primitives in Rust for fast native compilation and predictable execution.',
    metrics: [
      { label: 'Core Engine', value: 'Rust' },
      { label: 'Organization', value: '@K-S-C' },
      { label: 'Focus', value: 'Compilers' },
    ],
    stack: ['Rust', 'Compilers', 'Systems', 'Git'],
    externalLabel: 'View K Language',
    externalUrl: 'https://github.com/K-S-C/K',
  },
];

export const ARSENAL_GROUPS: ArsenalGroup[] = [
  {
    title: 'Open Source & Web',
    items: ['Python', 'TypeScript', 'JavaScript', 'HTML / WASM', 'MySQL'],
  },
  {
    title: 'Systems & Tooling',
    items: ['Rust', 'C / C++', 'Git', 'Linux', 'Compiler Design'],
  },
  {
    title: 'Security Research',
    items: ['Source Auditing', 'Kali Linux', 'Bash', 'C / Python Hardening'],
  },
  {
    title: 'Organizations & Badges',
    items: [
      '@Py-Contributors',
      '@biokyn',
      '@K-S-C',
      '@AR-Extensions',
      'GitHub Pro',
    ],
  },
];

export const MILESTONE_ITEMS: MilestoneItem[] = [
  {
    number: '01.',
    role: 'Browser Python Runtimes',
    organization: 'NodeX-AR/Pytml',
    period: '2026',
    impact:
      'Built Pytml (15KB lightweight PyScript alternative, 29 stars) and Pytml v2.6.0 runtime with pytml.game and Zenodo research DOI.',
  },
  {
    number: '02.',
    role: 'Custom Language & File Specs',
    organization: '@K-S-C & @AR-Extensions',
    period: '2026',
    impact:
      'Co-building K programming language source in Rust alongside AR-Extensions, a universal compressed file format spec.',
  },
  {
    number: '03.',
    role: 'Cross-Platform Tooling',
    organization: 'NodeX-AR/Hazen · CS-Project · AI-Project',
    period: '2026',
    impact:
      'Shipped 69 public repositories and 2,130 yearly contributions spanning self-contained mobile/desktop apps, LMS platforms, and AI SaaS.',
  },
  {
    number: '04.',
    role: 'C/C++ & Python Source Auditing',
    organization: 'Security Research',
    period: '2026',
    impact:
      'Audits low-level C/C++ and Python codebases to uncover memory boundary issues, logic flaws, and write security advisories.',
  },
  {
    number: '05.',
    role: 'Zero-Knowledge Defense',
    organization: 'biokyn/biokyn',
    period: '2026',
    impact:
      'Architected BioKyn to replace invasive visual CAPTCHAs with pointer-dynamic VOPRF mathematical human verification.',
  },
  {
    number: '06.',
    role: 'Developer Program & Honors',
    organization: 'GitHub Pro · @hallofcodes · @FearlessTech',
    period: '2026',
    impact:
      'Active across 6 engineering organizations; earned Starstruck, Pull Shark x2, Pair Extraordinaire, Galaxy Brain, and Quickdraw.',
  },
];


export const VERIFIED_LINKS: ProfileLink[] = [
  { label: 'GitHub', url: 'https://github.com/NodeX-AR' },
  { label: 'Bugcrowd', url: 'https://bugcrowd.com/h/NodeX-AR' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/nodex-ar' },
  { label: 'X / Twitter', url: 'https://x.com/NodeX_AR' },
  { label: 'ORCID', url: 'https://orcid.org/0009-0007-1619-374X' },
  { label: 'Google Dev', url: 'https://g.dev/nodexar' },
  { label: 'Wikidata', url: 'https://www.wikidata.org/wiki/Q140290370' },
  { label: 'about.me', url: 'https://about.me/aswanthr' },
];
