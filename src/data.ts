// Content taken from www.biwanshrestha.com.np
export const PROFILE = {
  name: 'Biwan Shrestha',
  first: 'Biwan',
  initials: 'BS',
  role: 'Software Developer / Backend Engineer',
  tagline: 'NestJS & .NET Engineer.',
  intro:
    'I engineer modern, fast full-stack applications with beautiful visual design and robust server architectures. Currently pursuing BSCSIT, building with Next.js, NestJS and .NET.',
  email: 'biwanshrestha77@gmail.com',
  phone: '+977 9849966860',
  location: 'Hattiban, Lalitpur',
  university: 'Tribhuvan University',
  cv: 'https://www.biwanshrestha.com.np/assets/BiwanCV-BvpEUJp2.pdf',
  github: 'https://github.com/biwanshrestha14',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/biwan-shrestha-0571142a1/' },
    { label: 'Instagram', href: 'https://www.instagram.com/beewan_derer/' },
    { label: 'GitHub', href: 'https://github.com/biwanshrestha14' }
  ]
};

export const ABOUT =
  'Hi, I am Biwan, a final year CSIT student at Tribhuvan University with a strong interest in web development and backend engineering. I work with modern front-end tools such as HTML, CSS, JavaScript, and React to build responsive, user-focused interfaces, alongside NestJS and .NET for constructing secure, scalable server-side systems. I enjoy solving problems, writing clean code, and turning ideas into working products. I stay consistent with learning new technologies, improving development practices, and building real projects.';

export const FACTS = [
  { k: 'Education', v: 'B.Sc. CSIT (4th Year)' },
  { k: 'Focus area', v: 'Backend & Scale' },
  { k: 'Languages', v: 'English, Nepali, Hindi' },
  { k: 'Interests', v: 'Travel, Music, Anime' }
];

export const STRENGTHS = [
  { h: 'Scalable Backends', p: 'Constructing robust services with NestJS & .NET, wired with gRPC, queues and WebSockets.' },
  { h: 'Responsive UIs', p: 'Crafting modular, fluid interfaces with Next.js, React and Tailwind CSS.' },
  { h: 'Structured DBs', p: 'Optimizing relational (PostgreSQL, MySQL) and flexible (MongoDB) databases.' },
  { h: 'Team Collaboration', p: 'Agile workflows, Git control, and strong communication.' }
];

export const SKILL_TIERS = [
  { tier: 'Proficient', items: ['Next.js', 'NestJS', 'TypeScript', 'React', 'PostgreSQL', 'Tailwind', 'Git', 'JavaScript'] },
  { tier: 'Intermediate', items: ['.NET', 'WebSockets', 'RabbitMQ', 'gRPC', 'Docker', 'AWS', 'MongoDB', 'MySQL'] },
  { tier: 'Also used', items: ['Node.js', 'Django', 'JWT', 'Postman', 'HTML', 'CSS', 'Python'] }
];

export type Motif = 'rings' | 'waves' | 'grid' | 'orbs' | 'stripes' | 'shards' | 'dots' | 'arcs';

export interface Project {
  id: string;
  title: string;
  kind: string;
  blurb: string;
  stack: string[];
  code?: string;
  demo?: string;
  client?: boolean;
  facts: { v: string; k: string }[];
  hue: number;
  motif: Motif;
}

export const PROJECTS: Project[] = [
  {
    id: 'alphalink',
    title: 'AlphaLink',
    kind: 'Startup platform',
    blurb: 'A startup platform where founders, mentors and investors find each other. It includes a community feed, co-founder matching, programs and grants, and encrypted real-time chat.',
    stack: ['Next.js', 'NestJS', 'PostgreSQL', 'WebSockets', 'AWS'],
    facts: [{ v: 'Next.js', k: 'Frontend' }, { v: 'NestJS', k: 'API' }, { v: 'Sockets', k: 'Live chat' }],
    client: true,
    hue: 232,
    motif: 'orbs'
  },
  {
    id: 'csms',
    title: 'CSMS: EV Charging',
    kind: 'EV charging',
    blurb: 'A charging station management system with role-based dashboards for admins and station owners, plus a mobile web app where drivers find chargers, book slots and pay. It talks to physical chargers over OCPP 1.6.',
    stack: ['Next.js', 'NestJS', 'OCPP', 'gRPC', 'RabbitMQ', 'PostgreSQL'],
    facts: [{ v: 'OCPP 1.6', k: 'Chargers' }, { v: 'gRPC', k: 'Services' }, { v: 'RabbitMQ', k: 'Queues' }],
    client: true,
    hue: 150,
    motif: 'arcs'
  },
  {
    id: 'rilox',
    title: 'Rilox E-Mobility',
    kind: 'E-mobility fleet',
    blurb: 'An admin dashboard and landing site for an electric two-wheeler fleet. It covers vehicle and battery bookings, live tracking, IoT telemetry, KYC approvals and financial reports.',
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'shadcn/ui'],
    facts: [{ v: 'Next.js', k: 'Dashboard' }, { v: 'IoT', k: 'Telemetry' }, { v: 'shadcn', k: 'UI kit' }],
    client: true,
    hue: 24,
    motif: 'rings'
  },
  {
    id: 'ebon',
    title: 'Bookstore (Ebon Stacks)',
    kind: 'Full stack',
    blurb: 'A full-stack literary hub with intuitive search and elegant design, enabling seamless book collection management through a polished, responsive interface.',
    stack: ['React', 'Node.js', 'MongoDB'],
    facts: [{ v: 'React', k: 'Frontend' }, { v: 'Node.js', k: 'Backend' }, { v: 'MongoDB', k: 'Database' }],
    code: 'https://github.com/biwanshrestha14/Ebon-Stacks',
    demo: 'https://github.com/biwanshrestha14/Ebon-Stacks',
    hue: 228,
    motif: 'stripes'
  },
  {
    id: 'passfort',
    title: 'PassFort Manager',
    kind: 'Security',
    blurb: 'A sleek password manager with secure storage and intuitive design. Built with React, it features elegant gradients and a user-friendly interface for effortless credential management.',
    stack: ['React', 'Web Crypto API', 'LocalStorage'],
    facts: [{ v: 'React', k: 'Interface' }, { v: 'Crypto', k: 'Encryption' }, { v: 'Local', k: 'Storage' }],
    code: 'https://github.com/biwanshrestha14/PassFort-Manager',
    demo: 'https://github.com/biwanshrestha14/PassFort-Manager',
    hue: 268,
    motif: 'grid'
  },
  {
    id: 'todo',
    title: 'TO-DO List App',
    kind: 'Front end',
    blurb: 'A clean, intuitive task management application built with React that helps users organize their daily responsibilities with modern design patterns.',
    stack: ['React', 'CSS3', 'JavaScript'],
    facts: [{ v: 'React', k: 'Interface' }, { v: 'CSS3', k: 'Styling' }, { v: 'JS', k: 'Logic' }],
    code: 'https://github.com/biwanshrestha14/TO-DO-list-app',
    demo: 'https://github.com/biwanshrestha14/TO-DO-list-app',
    hue: 16,
    motif: 'waves'
  }
];

export const TIMELINE = [
  {
    when: '2022 – Present',
    title: 'B.Sc. Computer Science & IT',
    where: 'Tribhuvan University (Hattiban, Lalitpur)',
    text: 'Final year CSIT student. Deep dive into algorithms, system architecture, database design, and software engineering principles. Consistent excellence in technical problem-solving.',
    tags: ['CSIT', 'Algorithms', 'System Architecture', 'DBMS']
  },
  {
    when: '2023 – 2024',
    title: 'Backend Engineering Focus',
    where: 'Self-Guided & Academics',
    text: 'Architected secure APIs and solid backend microservices. Standardized token-based authentication (JWT), relational and non-relational database modeling (MySQL/MongoDB), and server containerization using Docker.',
    tags: ['Node.js', 'Django', 'Docker', 'JWT', 'REST APIs']
  },
  {
    when: '2024 – 2025',
    title: 'Full-Stack Development & Projects',
    where: 'Creative Lab & Independent',
    text: 'Engineered scalable React front-ends integrated with Node/Django backends. Created high-performing projects like Ebon-Stacks Bookstore (React, Node, MongoDB) and PassFort Manager (React, LocalStorage, Encryption).',
    tags: ['React', 'Tailwind CSS', 'MERN Stack', 'Git']
  },
  {
    when: 'Present',
    title: 'Aspiring Software Engineer',
    where: 'Open for Opportunities',
    text: 'Honing full-stack capabilities, modern web concepts, and software testing. Actively building robust products, learning advanced technologies, and seeking a professional software developer role to solve real-world problems.',
    tags: ['Full Stack', 'Problem Solving', 'Collaboration', 'Clean Code']
  }
];
