/**
 * EVERY WORD ABOUT ASHU LIVES HERE.
 *
 * Entries marked `sample: true` are stand-ins and show a "Sample" tag on the
 * site. Replace the text, then delete `sample` (or set it to false).
 * Links left as '' show "Not linked yet" instead of a dead link.
 */

export interface Sampled {
  sample?: boolean
}

export const profile = {
  name: 'Ashu',
  tagline: 'A Curious Mind, An Ongoing Adventure',
  contact: {
    email: '',
    github: '',
    linkedin: '',
  },
}

export const about = {
  sample: true,
  intro: "Hi, I'm Ashu. I like taking questions apart until I can see how the pieces move, then putting them back together as something I can build.",
  more: 'This little valley is where I keep what I study, what I make and where I hope to go next.',
  sheet: [
    { label: 'Class', value: 'Curious generalist' },
    { label: 'Exploring', value: 'Mathematics, physics and AI' },
    { label: 'Carries', value: 'A notebook full of unfinished questions' },
    { label: 'Favourite season', value: 'Autumn' },
  ],
  education: [
    { title: 'Your school or college', period: 'Start year to now', detail: 'Stream, main subjects and one thing you are proud of.', sample: true },
    { title: 'Your earlier schooling', period: 'Start year to end year', detail: 'Board or programme, plus clubs, olympiads or awards.', sample: true },
    { title: 'Self-taught trail', period: 'Ongoing', detail: 'Courses, books and side experiments that happen outside class.', sample: true },
  ],
  values: [
    { title: 'Understand before memorising', text: 'If I can rebuild an idea from scratch, it is mine.', sample: true },
    { title: 'Build the small version', text: 'A rough working thing teaches more than a perfect plan.', sample: true },
    { title: 'Stay a beginner', text: 'There is always a path I have not walked yet.', sample: true },
  ],
}

export interface Skill extends Sampled {
  id: string
  name: string
  icon: string
  rank: 'Equipped' | 'In training' | 'On the map'
  note: string
}

export const skills: Skill[] = [
  { id: 'py', name: 'Python', icon: 'scroll', rank: 'Equipped', note: 'Scripts, simulations and first experiments with data.', sample: true },
  { id: 'js', name: 'JavaScript', icon: 'bolt', rank: 'Equipped', note: 'Making pages respond and small games move.', sample: true },
  { id: 'ts', name: 'TypeScript', icon: 'shield', rank: 'In training', note: 'Types that catch mistakes before they run.', sample: true },
  { id: 'react', name: 'React', icon: 'gem', rank: 'In training', note: 'Interfaces built from small, reusable pieces.', sample: true },
  { id: 'css', name: 'HTML and CSS', icon: 'brush', rank: 'Equipped', note: 'Layouts that hold together on phones and desktops.', sample: true },
  { id: 'git', name: 'Git', icon: 'branch', rank: 'In training', note: 'Saving checkpoints and exploring side paths safely.', sample: true },
  { id: 'cpp', name: 'C++', icon: 'gear', rank: 'On the map', note: 'For when a simulation needs to be fast.', sample: true },
  { id: 'ml', name: 'Machine learning', icon: 'orb', rank: 'On the map', note: 'Starting from the perceptron and climbing up.', sample: true },
]

export interface Project extends Sampled {
  id: string
  name: string
  status: 'Complete' | 'Open quest'
  kind: string
  summary: string
  description: string
  tech: string[]
  shot: 'site' | 'pendulum' | 'perceptron' | 'ulam' | null
  repo: string
  demo: string
  /** jump to something playable inside this site */
  tryIt?: { route: 'map' | 'library'; tab?: 'math' | 'physics' | 'ai'; label: string }
}

export const projects: Project[] = [
  {
    id: 'valley',
    name: 'Autumn Valley portfolio',
    status: 'Complete',
    kind: 'Built into this site',
    summary: 'The world you are walking through right now.',
    description: 'An explorable 16-bit portfolio. Every tree, room and sprite is painted pixel by pixel in code on one shared grid, then animated on a canvas that recomposes itself for phones and desktops.',
    tech: ['React', 'TypeScript', 'Vite', 'Canvas 2D', 'CSS'],
    shot: 'site',
    repo: '',
    demo: '',
    tryIt: { route: 'map', label: 'Walk the valley' },
  },
  {
    id: 'pendulum',
    name: 'Chaos pendulum',
    status: 'Complete',
    kind: 'Built into this site',
    summary: 'Two nearly identical double pendulums that soon disagree completely.',
    description: 'A physics toy that integrates the double-pendulum equations with fourth-order Runge-Kutta. The twin starts a thousandth of a radian away, so you can watch sensitivity to initial conditions happen.',
    tech: ['TypeScript', 'Numerical integration', 'Canvas 2D'],
    shot: 'pendulum',
    repo: '',
    demo: '',
    tryIt: { route: 'library', tab: 'physics', label: 'Swing it' },
  },
  {
    id: 'perceptron',
    name: 'Leaf perceptron',
    status: 'Complete',
    kind: 'Built into this site',
    summary: 'Plant two kinds of leaves and watch a single neuron learn the border.',
    description: 'The smallest possible learning machine, trained live in the browser. It shows both what a linear classifier can do and the layouts it can never solve.',
    tech: ['TypeScript', 'Perceptron algorithm', 'Canvas 2D'],
    shot: 'perceptron',
    repo: '',
    demo: '',
    tryIt: { route: 'library', tab: 'ai', label: 'Train it' },
  },
  {
    id: 'ulam',
    name: 'Prime spiral',
    status: 'Complete',
    kind: 'Built into this site',
    summary: 'Primes drawn on a square spiral line up into diagonals.',
    description: 'An explorer for the Ulam spiral. One number is one pixel tile, so the pattern that Stanislaw Ulam noticed appears as you widen the spiral.',
    tech: ['TypeScript', 'Sieve of Eratosthenes', 'Canvas 2D'],
    shot: 'ulam',
    repo: '',
    demo: '',
    tryIt: { route: 'library', tab: 'math', label: 'Explore primes' },
  },
  {
    id: 'next',
    name: 'Your next quest',
    status: 'Open quest',
    kind: 'Empty slot',
    summary: 'Space for a project of your own.',
    description: 'Say what problem you picked, what you built, what broke along the way and what you learned. Add a screenshot and the repository link.',
    tech: ['Your tools here'],
    shot: null,
    repo: '',
    demo: '',
    sample: true,
  },
]

export const library = {
  math: {
    intro: 'Where patterns are allowed to be surprising, and then have to be proved.',
    tomes: [
      { title: 'Number theory', text: 'Primes: simple to define, stubborn to predict.', sample: true },
      { title: 'Linear algebra', text: 'The grammar underneath graphics, physics and AI.', sample: true },
      { title: 'Calculus', text: 'How to talk precisely about change.', sample: true },
    ],
  },
  physics: {
    intro: 'Rules small enough to write on one line, with consequences that fill the sky.',
    tomes: [
      { title: 'Mechanics', text: 'Pendulums, orbits and why energy keeps the books balanced.', sample: true },
      { title: 'Chaos', text: 'Deterministic does not mean predictable.', sample: true },
      { title: 'Astronomy', text: 'The reason there is a telescope on the summit.', sample: true },
    ],
  },
  ai: {
    intro: 'How can a pile of numbers learn? Starting with the smallest case that does.',
    tomes: [
      { title: 'Learning from examples', text: 'Nudge the weights every time the guess is wrong.', sample: true },
      { title: 'Neural networks', text: 'Many simple units, stacked until curves appear.', sample: true },
      { title: 'Asking what it knows', text: 'Understanding a model matters as much as training it.', sample: true },
    ],
  },
  journal: [
    { id: 'j1', title: 'Why keep a journal', date: 'Entry one', body: 'Questions slip away if I do not write them down. A line a day is enough. Some of them turn into projects months later.', sample: true },
    { id: 'j2', title: 'On being stuck', date: 'Entry two', body: 'The problem would not give in all evening. Drawing it badly on paper helped more than reading the solution would have.', sample: true },
    { id: 'j3', title: 'A walk under the maples', date: 'Entry three', body: 'Every leaf falls by the same laws and none of them falls the same way. I want to understand both halves of that sentence.', sample: true },
  ],
}

export const horizon = {
  intro: 'The peaks past the valley. None of them are climbed yet, which is the point.',
  route: [
    { place: 'Base camp', when: 'Now', text: 'Build solid foundations in mathematics, physics and programming.', sample: true },
    { place: 'The next ridge', when: 'Soon', text: 'Finish projects that explain hard ideas with pictures you can play with.', sample: true },
    { place: 'The high pass', when: 'Later', text: 'Study further and join research where AI meets the physical sciences.', sample: true },
    { place: 'The summit', when: 'Someday', text: 'Add one small, true, new thing to what people know.', sample: true },
  ],
  research: [
    { title: 'Learning the laws', text: 'Can a model recover a physical law from noisy measurements, and tell us when it cannot?', sample: true },
    { title: 'The edge of prediction', text: 'In chaotic systems, how far ahead can anything learned actually see?', sample: true },
    { title: 'Explanations that click', text: 'What makes one proof or picture feel obvious when another does not?', sample: true },
  ],
}

/** Lines spoken when something in the world is touched. Key: scene.hotspot */
export const dialogue: Record<string, { who: 'hero' | 'cat' | 'bot' | 'owl' | 'raven'; lines: string[] }> = {
  'village.hello': { who: 'hero', lines: ["Welcome to the valley. I'm Ashu.", 'Tap a building to walk there, or use the menu if you are in a hurry. Nothing is locked.'] },
  'cottage.window': { who: 'hero', lines: ['The maples turned early this year. Good weather for long thoughts.'] },
  'cottage.fire': { who: 'hero', lines: ['Best spot in the house for working through a stubborn problem.'] },
  'cottage.cat': { who: 'cat', lines: ['Prrrr.', '(The cat has no opinion on your career, but supports your sitting down.)'] },
  'cottage.journal': { who: 'hero', lines: ['Today in the margin: "Why is the sky that colour at exactly this hour?"'] },
  'lab.monitor': { who: 'hero', lines: ['Left screen: code. Right screen: the thing the code was supposed to draw. Usually they agree.'] },
  'lab.board': { who: 'hero', lines: ['A curve, a clock and several crossed-out ideas. Standard.'] },
  'lab.flasks': { who: 'hero', lines: ['Strictly decorative. Probably.'] },
  'lab.robot': { who: 'bot', lines: ['BEEP. Quest log loaded.', 'Tip: the finished quests have a button that lets you try them.'] },
  'library.owl': { who: 'owl', lines: ['Hoo.', 'The left shelves hold mathematics, the right hold physics, the green stone thinks about AI, and the open book is the journal.'] },
  'library.math': { who: 'hero', lines: ['Opening the mathematics shelf.'] },
  'library.physics': { who: 'hero', lines: ['Opening the physics shelf.'] },
  'library.ai': { who: 'hero', lines: ['The thinking stone wakes up.'] },
  'library.journal': { who: 'hero', lines: ['My journal. Be gentle with the handwriting.'] },
  'summit.telescope': { who: 'hero', lines: ['Three questions are visible tonight. The research notes name each one.'] },
  'summit.fire': { who: 'hero', lines: ['Rest here a while. The mountain is not going anywhere.'] },
  'summit.flag': { who: 'hero', lines: ['Planted at base camp, so I remember where I started.'] },
  'summit.tent': { who: 'hero', lines: ['A sleeping bag, a star chart and too many snacks.'] },
  'post.mailbox': { who: 'hero', lines: ['Letters are welcome. Contact details are listed under Send word.'] },
  'post.raven': { who: 'raven', lines: ['Kraa. No parcel too small.'] },
}
