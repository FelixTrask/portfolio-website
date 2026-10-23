// All the hand-written content lives here so the components stay about layout.

export const GITHUB_USER = 'FelixTrask';
export const EMAIL = 'felixtrask@gmail.com';

// Rough centre of Northern Virginia, for the weather readout.
export const HOME = {
  label: 'Northern Virginia',
  timeZone: 'America/New_York',
  lat: 38.85,
  lon: -77.3,
};

export const NAV = [
  { id: 'about', label: 'about' },
  { id: 'projects', label: 'projects' },
  { id: 'stats', label: 'github' },
  { id: 'aquarium', label: 'aquarium' },
  { id: 'contact', label: 'contact' },
  { id: 'faq', label: 'faq' },
];

export const BIO = [
  "I'm a high school student in Northern Virginia who loves to make, hack and learn things — from augmented reality prototypes to evolutionary algorithms, Godot games and Verilog written for Tiny Tapeout chips.",
];

export const HOBBIES = [
  { title: 'Rowing crew', note: 'Early mornings, long pieces, one boat.' },
  { title: 'Climbing', note: 'Problem solving, but vertical.' },
  { title: 'Ultimate frisbee', note: 'Spinning discs with friends.' },
];

export const TOOLBOX = [
  { group: 'Languages', items: ['Python', 'C', 'C++', 'Java', 'JavaScript', 'MIPS'] },
  { group: 'Hardware', items: ['Verilog', 'Tiny Tapeout'] },
  { group: 'Web', items: ['HTML', 'CSS', 'React', 'Tailwind', 'Three.js', 'Framer Motion'] },
  { group: 'Games', items: ['Godot', 'GDScript'] },
  { group: 'Tools', items: ['Git'] },
];

// Colours follow GitHub's linguist palette so they match what people see on GitHub.
export const LANG_COLORS = {
  Python: '#3572A5',
  C: '#555555',
  'C++': '#f34b7d',
  Java: '#b07219',
  MIPS: '#c3c3c3',
  HTML: '#e34c26',
  CSS: '#663399',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  React: '#61dafb',
  Verilog: '#b2b7f8',
  GDScript: '#355570',
  CMake: '#DA3434',
  Tcl: '#e4cc98',
  Makefile: '#427819',
  Shell: '#89e051',
  Other: '#9fb3c8',
};

// `image` is a real capture of the project: chip layouts from the Tiny Tapeout
// GDS viewer, screenshots of the running sites, and art from the game's repo.
// TODO(felix): add images for the Apothecary AR project, Genetic Pathfinding,
// Aircraft Simulator and Game Simulation — they show as text-only entries until then.
export const PROJECTS = [
  {
    id: 'tt-led-counter',
    title: 'Tiny Tapeout LED Counter',
    repo: 'FelixTrask/tt-led-counter',
    desc: 'A 24-bit counter in Verilog. The top 8 bits drive the LED pins, so it doubles as a clock divider you can watch count in binary.',
    tags: ['Verilog', 'Tiny Tapeout', 'IHP SG13G2'],
    image: { src: 'img/led-counter-layout.jpg', alt: 'Chip layout of the LED counter in the Tiny Tapeout GDS viewer' },
    live: { href: 'https://felixtrask.github.io/tt-led-counter/', label: 'Open the 3D layout' },
  },
  {
    id: 'multiplier',
    title: 'Selectable-Precision Multiplier',
    repo: 'FelixTrask/selectable-precision-multiplier',
    desc: 'An unsigned multiplier with 2-, 4- and 8-bit modes set from control pins. 8-bit mode loads operands over 2 cycles to fit the pin budget.',
    tags: ['Verilog', 'Tiny Tapeout', 'SkyWater 130'],
    image: { src: 'img/multiplier-layout.jpg', alt: 'Chip layout of the multiplier, with routing over standard cells' },
    live: { href: 'https://felixtrask.github.io/selectable-precision-multiplier/', label: 'Open the 3D layout' },
  },
  {
    id: 'clearchat',
    title: 'ClearChat',
    repo: 'rayyshen/clearchat',
    desc: 'A team-built messaging app that runs facial sentiment analysis alongside the chat and tags each message with the sender’s mood.',
    tags: ['TypeScript', 'AI', 'Team project'],
    image: { src: 'img/clearchat.jpg', alt: 'ClearChat landing page with a chat showing mood tags on each message' },
  },
  {
    id: 'future-coders',
    title: 'Future Coders Camp',
    repo: 'FelixTrask/Future-Coders-Camp-Website',
    desc: 'A React site for a coding camp that teaches kids aged 7–10 with Scratch.',
    tags: ['React', 'JavaScript'],
    image: { src: 'img/future-coders-camp.jpg', alt: 'Future Coders Camp home page' },
    live: { href: 'https://felixtrask.github.io/Future-Coders-Camp-Website/', label: 'Visit the site' },
  },
  {
    id: 'diminished',
    title: 'Diminished',
    repo: 'FelixTrask/Diminished',
    desc: 'A Godot platformer with a twist, across forest, dungeon and factory levels.',
    tags: ['Godot', 'GDScript', 'Pixel art'],
    image: { src: 'img/diminished-forest-tiles.png', alt: 'Green forest tileset from Diminished', pixel: true },
  },
  {
    id: 'aircraft',
    title: 'Aircraft Simulator',
    repo: 'FelixTrask/aircraft-simulator',
    desc: 'Enter mass, wingspan, wing area and thrust; get lift, drag, thrust-to-weight and a drag-vs-velocity plot.',
    tags: ['C++', 'Dear ImGui', 'ImPlot'],
  },
  {
    id: 'ai',
    title: 'Genetic Pathfinding',
    repo: 'FelixTrask/AI-project',
    desc: 'A genetic algorithm that evolves a population of dots, generation by generation, until they reliably reach a goal.',
    tags: ['Python', 'Genetic algorithm'],
  },
  {
    id: 'ar',
    title: 'Stabler-Leadbeater Apothecary AR',
    repo: null,
    desc: 'A proof of concept for the Stabler-Leadbeater Apothecary Museum showing how augmented reality could bring its historic exhibits to life.',
    tags: ['Augmented reality', 'Museum'],
  },
  {
    id: 'montecarlo',
    title: 'Game Simulation',
    repo: 'FelixTrask/Game-Simulation',
    desc: 'A Monte Carlo simulation that plays a probability game thousands of times to settle the odds.',
    tags: ['Python'],
  },
];

export const WEB_BUTTONS = [
  { src: 'webgifs/froggygif.gif', alt: 'Froggy' },
  { src: 'webgifs/cssdif.gif', alt: 'CSS is difficult' },
  { src: 'webgifs/candybarsnow.gif', alt: 'Candy bars' },
  { src: 'webgifs/github-check.gif', alt: 'GitHub', href: `https://github.com/${GITHUB_USER}` },
  { src: 'webgifs/hasmile.gif', alt: 'Have a smile' },
];

export const ACHIEVEMENTS = {
  firstPop: { title: 'Pop!', text: 'You popped your first bubble.' },
  tenPops: { title: 'Bubble wrap enjoyer', text: '10 bubbles popped. Very therapeutic.' },
  fedFish: { title: 'Aquarist', text: 'You fed the language fish.' },
  closeAttempt: { title: 'Nice try', text: 'That window is load-bearing.' },
  nightOwl: { title: 'Lights out', text: 'You switched the sky to night.' },
  konami: { title: '↑↑↓↓←→←→BA', text: 'Bubble storm unlocked. You know the code.' },
  emailCopied: { title: 'Pen pal', text: 'Email copied — say hi!' },
};

export const FAQ = [
  {
    q: 'Who are you?',
    a: "Felix, a high school student in Northern Virginia who likes to make, hack and learn things.",
  },
  {
    q: 'What do you build?',
    a: 'A bit of everything: React sites, an AR museum prototype, a C++ aircraft stat simulator, Godot games, genetic algorithms in Python, and lately Verilog for Tiny Tapeout chips.',
  },
  { q: 'What are you working on right now?', live: 'latest' },
  {
    q: "What do you do when you're not coding?",
    a: 'Rowing crew, the climbing gym, or ultimate frisbee with my friends.',
  },
  {
    q: 'Why does this site look like 2008?',
    a: 'Because glossy buttons, blue skies and blackletter type are more fun than another flat landing page.',
  },
  {
    q: 'Is this site open source?',
    a: 'Yes — the code is on GitHub in FelixTrask/portfolio-website.',
    link: 'https://github.com/FelixTrask/portfolio-website',
  },
  { q: 'How many bubbles have I popped?', live: 'pops' },
];
