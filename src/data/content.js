// src/data/content.js
// Single source of truth for everything written on the site.
// House style: plain first person, no em dashes, no subtitles under headings.

export const profile = {
  name: 'Felix Trask',
  firstName: 'Felix',
  role: 'High school student & aspiring developer',
  location: 'Northern Virginia',
  email: 'felixtrask@gmail.com',
  github: 'FelixTrask',
  githubUrl: 'https://github.com/FelixTrask',
};

export const sections = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'toolbox', label: 'Toolbox' },
  { id: 'contact', label: 'Contact' },
];

export const bio = [
  "I'm a high school student in Northern Virginia. I like making things, taking them apart, and learning how they work. Lately that has meant augmented reality prototypes, evolutionary algorithms and hardware description languages.",
  "When I'm away from the terminal I'm usually rowing crew, at the climbing gym, or playing ultimate frisbee with friends.",
];

export const interests = [
  { title: 'Rowing crew', note: 'Early mornings, long pieces, one boat.' },
  { title: 'Climbing', note: 'Problem solving, but vertical.' },
  { title: 'Ultimate frisbee', note: 'Spinning discs with friends.' },
];

// `repo` is "owner/name", used to pull live stars and language from the GitHub API.
// `private: true` hides the source link (and skips the API call) until the repo is public.
// `notes` is optional: a few sentences on what I did or learned. Shown only when filled in.
export const projects = [
  {
    id: 'ar',
    title: 'Stabler-Leadbeater Apothecary AR',
    blurb:
      'A proof of concept for the Stabler-Leadbeater Apothecary Museum in Alexandria, showing how augmented reality could bring its historic exhibits to life for visitors.',
    tags: ['Augmented reality', 'Museum', 'Prototype'],
    repo: 'FelixTrask/arproject',
    link: 'https://github.com/FelixTrask/arproject',
    private: true, // repo is private on GitHub: don't link to a 404
    cover: 'ar',
    notes: '',
  },
  {
    id: 'clearchat',
    title: 'ClearChat',
    blurb:
      'A messaging app that reads facial expressions in real time and shows the sentiment next to each message, using AI models that run alongside the chat.',
    tags: ['TypeScript', 'AI', 'Real-time', 'Team project'],
    repo: 'rayyshen/clearchat',
    link: 'https://github.com/rayyshen/clearchat',
    cover: 'chat',
    notes: '',
  },
  {
    id: 'genetic',
    title: 'Genetic Pathfinding',
    blurb:
      'A genetic algorithm in Python that evolves a population of dots, generation by generation, until they reliably find their way to a goal. The name at the top of this page runs on the same idea.',
    tags: ['Python', 'Genetic algorithm', 'Simulation'],
    repo: 'FelixTrask/AI-project',
    link: 'https://github.com/FelixTrask/AI-project',
    cover: 'genetic',
    notes: '',
  },
];

export const skills = [
  { group: 'Languages', items: ['Python', 'C', 'C++', 'Java', 'JavaScript', 'MIPS assembly', 'Verilog'] },
  { group: 'Web', items: ['HTML', 'CSS', 'React'] },
  { group: 'This site', items: ['React', 'Canvas 2D', 'Tailwind', 'Framer Motion', 'Mona Sans'] },
];

// 88x31 buttons living in /public/webgifs
export const badges = [
  { src: 'webgifs/github-check.gif', alt: 'GitHub check badge' },
  { src: 'webgifs/froggygif.gif', alt: 'Froggy badge' },
  { src: 'webgifs/hasmile.gif', alt: 'Have a smile badge' },
  { src: 'webgifs/cssdif.gif', alt: 'CSS is difficult badge' },
  { src: 'webgifs/candybarsnow.gif', alt: 'Candy bar badge' },
  { src: 'webgifs/anybrowser2.gif', alt: 'Viewable with any browser' },
  { src: 'webgifs/no.gif', alt: "Don't click here! NO!" },
  { src: 'webgifs/88by31.gif', alt: '88by31' },
];
