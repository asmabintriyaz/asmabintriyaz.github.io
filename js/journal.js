// ─────────────────────────────────────────────────────────────
//  Asma's journal: the "about me" pages, opened from the tent.
//  Edit freely. Each entry is one spread (left page + right page).
// ─────────────────────────────────────────────────────────────
window.JOURNAL = [
  {
    tab: 'me', color: '#c8553d',
    left: {
      kicker: 'property of',
      title: 'Asma Riyaz',
      lines: [
        'Data scientist and AI researcher in Doha, finishing a B.Sc. in Data Science & AI.',
        'I like data that tells a story, and stories that hide in data: the sky, the woods, the things people swear they saw.',
        'This campsite is my portfolio. Every glowing thing out there is a project.'
      ]
    },
    right: {
      doodle: 'campfire',
      notes: ['B.Sc. Data Science & AI', 'University of Doha for Science and Technology', 'Doha, Qatar', 'English · Urdu / Hindi'],
      stamp: 'class of 2027'
    }
  },
  {
    tab: 'studies', color: '#3f86b0',
    left: {
      kicker: 'education',
      title: 'Studies',
      lines: [
        'B.Sc. in Data Science & Artificial Intelligence',
        'University of Doha for Science and Technology',
        'Expected May 2027 · Dean\'s List 2024–2025'
      ],
      big: { label: 'current GPA', value: '3.634', of: '/ 4.0' }
    },
    right: {
      heading: 'coursework',
      list: [
        'Deep Learning', 'Machine Learning', 'Applied Data Mining', 'Fundamentals of AI',
        'Cloud Computing for DSAI', 'Database Management Systems', 'Data Structures & Algorithms',
        'Linear Algebra', 'Statistics'
      ]
    }
  },
  {
    tab: 'headed', color: '#6aa040',
    left: {
      kicker: 'where I am headed',
      title: 'Roles',
      lines: ['What I am looking for after graduation:'],
      roles: [
        { name: 'Data Analyst', note: 'first choice: cleaning, SQL, dashboards, a clear answer at the end' },
        { name: 'Data Scientist', note: 'modelling and experiments on messy, real data' },
        { name: 'AI Research Assistant', note: 'systematic reviews, pipelines and careful evaluation' }
      ]
    },
    right: {
      heading: 'how I work',
      list: [
        'Every project ships as code and an IEEE-style paper.',
        'Problem and stakes first, then the decision I made and what I rejected, then the result.',
        'Same themes, new tools each time.'
      ]
    }
  },
  {
    tab: 'stack', color: '#e0a040',
    left: { kicker: 'what I build with', title: 'Stack' },
    right: null,
    stack: [
      { group: 'programming', items: ['Python', 'SQL', 'JavaScript', 'HTML / CSS', 'LaTeX'] },
      { group: 'ML & data', items: ['PyTorch', 'scikit-learn', 'pandas', 'NumPy'] },
      { group: 'charts & notebooks', items: ['Matplotlib', 'Seaborn', 'Jupyter'] },
      { group: 'tools', items: ['Git & GitHub', 'Flask', 'Overleaf', 'Excel'] }
    ]
  },
  {
    tab: 'work', color: '#8a5ab8',
    left: {
      kicker: 'experience',
      title: 'Work',
      jobs: [
        { role: 'Research Intern', org: 'Qatar Computing Research Institute (QCRI), Hamad Bin Khalifa University · QCAI BioMed AI, inaugural cohort', when: 'May – Jul 2026', what: 'Reviewed 17 protein–protein interaction platforms against 17 capability criteria. Developed a three-generation framework, adopted as the review\'s main contribution. Found six capability gaps and proposed five design principles, with GraphFold (1.33M predicted interactions, 20,431 human proteins) as the case study. Wrote the manuscript in LaTeX, starting with no biomedical background.' },
        { role: 'Front-End Web Developer', org: 'Marshmallow.Projects · freelance', when: 'Jan – Nov 2025', what: 'Interactive client web apps in HTML, CSS and JavaScript; led layout and user-experience decisions.' },
        { role: 'Peer Tutor', org: 'University of Doha for Science and Technology · Database Management Systems & OOP', when: 'May 2024 – Apr 2026', what: 'One-on-one and group sessions in databases, OOP, problem-solving and intro physics.' }
      ]
    },
    right: {
      heading: 'also building',
      list: [
        'Bloom: a game-based life-skills app for kids with ADHD and autism. ADHD research lead on a six-member capstone team, with the UHUB incubator.',
        'Procurement Intelligence Tool: prices, lifespan estimates and alternative suppliers for industrial part numbers (Python, Flask, LLM summaries, ML price forecasts).',
        'AI Workforce Matchmaking: CV parsing and skill-based job matching for the Arab AI & IoT Challenge.',
        'This campsite: a pixel-art portfolio drawn entirely in code.'
      ]
    }
  },
  {
    tab: 'papers', color: '#b8321a',
    left: {
      kicker: 'research',
      title: 'Papers',
      jobs: [
        { role: 'From Databases to Intelligence', org: 'A systematic review of protein–protein interaction platforms across three computational generations. Riyaz, A. & Elshrif, M.', when: 'in prep', what: 'For Briefings in Bioinformatics.' },
        { role: 'Research poster', org: 'Same title · QCRI/HBKU Internship Program, Doha', when: 'Sep 2026', what: '' }
      ]
    },
    right: { doodle: 'moon', notes: ['more on the moon:', 'look through the telescope'] }
  },
  {
    tab: 'beyond', color: '#3a8a7a',
    left: {
      kicker: 'leadership',
      title: 'Beyond class',
      jobs: [
        { role: 'Co-Founder & Club Leader', org: 'Desi Club, University of Doha for Science and Technology', when: '2024 – 2025', what: 'A cultural club for five South Asian countries. 1st place, "Culture & Community", Club Festival Winter 2024.' },
        { role: 'Master of Ceremonies', org: 'University of Doha for Science and Technology', when: '2024 – 2025', what: 'Official emcee for university events, handling live changes on stage.' },
        { role: 'Volunteer', org: 'University of Doha for Science and Technology · Charity Week & Club Festivals', when: '2023 – 2024', what: '' }
      ]
    },
    right: { doodle: 'tent', heading: 'interests', list: ['Film criticism', 'Creative writing', 'Data journalism', 'Literature'] }
  },
  {
    tab: 'say hi', color: '#5f7686',
    left: {
      kicker: 'contact',
      title: 'Say hi',
      links: [
        { label: 'Email', value: 'asmabintriyaz@gmail.com', href: 'mailto:asmabintriyaz@gmail.com' },
        { label: 'LinkedIn', value: 'linkedin.com/in/asmariyaz', href: 'https://linkedin.com/in/asmariyaz' },
        { label: 'GitHub', value: 'github.com/asmabintriyaz', href: 'https://github.com/asmabintriyaz' },
        { label: 'Instagram', value: '@sleepynerdism', href: 'https://www.instagram.com/sleepynerdism/' },
        { label: 'Résumé', value: 'read it here', href: 'Asma_Riyaz_Resume.pdf' }
      ]
    },
    right: { doodle: 'campfire', notes: ['thanks for stopping by the fire'] }
  }
];
