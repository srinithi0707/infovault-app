export interface CareerDynamicFieldDef {
  key: string;
  label: string;
  placeholder: string;
  type?: 'text' | 'multiline' | 'select';
  options?: string[];
  required?: boolean;
}

export interface CareerOptionGroup {
  groupTitle: string;
  items: string[];
}

export const IT_PROFESSION_GROUPS: CareerOptionGroup[] = [
  {
    groupTitle: 'Core IT & Engineering',
    items: [
      'Software Development',
      'Web Development',
      'App Development',
      'UI/UX Design',
      'Digital Marketing',
      'Cybersecurity',
      'Networking',
      'Cloud Computing',
      'Data Analytics',
      'IT Training and Education',
      'Computer Services',
      'Technical Support',
    ],
  },
  {
    groupTitle: 'Development',
    items: [
      'Frontend Developer',
      'Backend Developer',
      'Full Stack Developer',
      'Android Developer',
      'iOS Developer',
      'React Native Developer',
      'Flutter Developer',
      'Web Developer',
      'Software Developer',
      'Game Developer',
    ],
  },
  {
    groupTitle: 'Data & Artificial Intelligence',
    items: [
      'Data Analyst',
      'Data Scientist',
      'Data Engineer',
      'Machine Learning Engineer',
      'AI Engineer',
      'AI/ML Developer',
      'Business Intelligence Developer',
    ],
  },
  {
    groupTitle: 'Design',
    items: [
      'UI Designer',
      'UX Designer',
      'UI/UX Designer',
      'Graphic Designer',
      'Web Designer',
      'Product Designer',
      '3D Designer',
    ],
  },
  {
    groupTitle: 'Cybersecurity & Networking',
    items: [
      'Cybersecurity Analyst',
      'Ethical Hacker',
      'Network Engineer',
      'Security Engineer',
      'Cloud Security Engineer',
    ],
  },
  {
    groupTitle: 'Cloud & DevOps',
    items: [
      'AWS Engineer',
      'Azure Engineer',
      'Google Cloud Engineer',
      'DevOps Engineer',
      'Cloud Engineer',
      'System Administrator',
    ],
  },
  {
    groupTitle: 'Testing & Quality',
    items: [
      'Software Tester',
      'QA Engineer',
      'Automation Tester',
      'Manual Tester',
    ],
  },
  {
    groupTitle: 'Other',
    items: ['Other IT Profession'],
  },
];

export function getITProfessionFields(profession: string): CareerDynamicFieldDef[] {
  const p = profession.toLowerCase();

  if (p.includes('frontend') || p.includes('web developer') || p.includes('web designer')) {
    return [
      {
        key: 'coreWebStack',
        label: 'HTML, CSS, JavaScript & Frameworks',
        placeholder: 'e.g. HTML5, CSS3, JavaScript, TypeScript, Tailwind',
      },
      {
        key: 'frontendFrameworks',
        label: 'React / Angular / Vue / Next.js',
        placeholder: 'e.g. React, Next.js, Vue',
      },
      {
        key: 'previousExperience',
        label: 'Previous Experience',
        placeholder: 'e.g. 2 years at XYZ Tech building responsive web apps',
        type: 'multiline',
      },
    ];
  }

  if (
    p.includes('data') ||
    p.includes('machine learning') ||
    p.includes('ai') ||
    p.includes('intelligence')
  ) {
    return [
      {
        key: 'dataLanguages',
        label: 'Python, R, SQL & Querying',
        placeholder: 'e.g. Python, SQL, R, Pandas, NumPy',
      },
      {
        key: 'mlSkills',
        label: 'Machine Learning & AI Skills',
        placeholder: 'e.g. TensorFlow, PyTorch, Scikit-learn, LLMs',
      },
      {
        key: 'dataTools',
        label: 'Data Analysis & BI Tools',
        placeholder: 'e.g. Power BI, Tableau, Spark, Airflow',
      },
      {
        key: 'previousExperience',
        label: 'Previous Experience',
        placeholder: 'Summary of past analytics or AI projects',
        type: 'multiline',
      },
    ];
  }

  if (p.includes('designer') || p.includes('ui') || p.includes('ux')) {
    return [
      {
        key: 'designTools',
        label: 'Design Tools & Software',
        placeholder: 'e.g. Figma, Adobe XD, Photoshop, Illustrator, Blender',
      },
      {
        key: 'designSpecialties',
        label: 'Design Specialties',
        placeholder: 'e.g. Wireframing, Design Systems, Prototyping, Branding',
      },
      {
        key: 'previousExperience',
        label: 'Previous Experience',
        placeholder: 'Previous agencies, freelance or product design roles',
        type: 'multiline',
      },
    ];
  }

  if (p.includes('security') || p.includes('hacker') || p.includes('network')) {
    return [
      {
        key: 'securityTools',
        label: 'Security & Networking Tools',
        placeholder: 'e.g. Wireshark, Burp Suite, Metasploit, Cisco, SIEM',
      },
      {
        key: 'securityFocus',
        label: 'Security & Compliance Focus',
        placeholder: 'e.g. VAPT, SOC Monitoring, Firewall, IAM',
      },
      {
        key: 'previousExperience',
        label: 'Previous Experience',
        placeholder: 'Audits, SOC or infrastructure security background',
        type: 'multiline',
      },
    ];
  }

  if (
    p.includes('aws') ||
    p.includes('azure') ||
    p.includes('cloud') ||
    p.includes('devops') ||
    p.includes('system')
  ) {
    return [
      {
        key: 'cloudPlatforms',
        label: 'Cloud & Infrastructure Platforms',
        placeholder: 'e.g. AWS, Azure, GCP, Linux, Nginx',
      },
      {
        key: 'devopsStack',
        label: 'CI/CD & Containerization',
        placeholder: 'e.g. Docker, Kubernetes, Terraform, GitHub Actions',
      },
      {
        key: 'previousExperience',
        label: 'Previous Experience',
        placeholder: 'Production deployments, uptime & cloud architecture work',
        type: 'multiline',
      },
    ];
  }

  if (p.includes('tester') || p.includes('qa')) {
    return [
      {
        key: 'testingTools',
        label: 'Testing & Automation Tools',
        placeholder: 'e.g. Selenium, Playwright, Cypress, Postman, JMeter',
      },
      {
        key: 'testingTypes',
        label: 'Testing Methodologies',
        placeholder: 'e.g. Functional, Regression, API, Performance Testing',
      },
      {
        key: 'previousExperience',
        label: 'Previous Experience',
        placeholder: 'QA cycles, bug tracking & release verification experience',
        type: 'multiline',
      },
    ];
  }

  return [
    {
      key: 'previousExperience',
      label: 'Previous Experience',
      placeholder: 'Previous roles, companies, or freelance experience',
      type: 'multiline',
    },
  ];
}

export const SPORTS_CATEGORY_GROUPS: CareerOptionGroup[] = [
  {
    groupTitle: 'Outdoor Sports',
    items: [
      'Cricket',
      'Football',
      'Kabaddi',
      'Volleyball',
      'Hockey',
      'Basketball',
      'Tennis',
      'Badminton',
      'Athletics',
      'Boxing',
      'Wrestling',
      'Kho-Kho',
      'Handball',
      'Swimming',
      'Cycling',
      'Archery',
      'Shooting',
      'Other Sports',
    ],
  },
  {
    groupTitle: 'Indoor Sports',
    items: [
      'Chess',
      'Table Tennis',
      'Carrom',
      'Snooker',
      'Badminton (Indoor)',
      'Other Indoor Sports',
    ],
  },
  {
    groupTitle: 'E-Sports / Gaming',
    items: [
      'Free Fire',
      'BGMI',
      'PUBG',
      'Clash of Clans',
      'Call of Duty Mobile',
      'Valorant',
      'Counter-Strike',
      'Fortnite',
      'Other Games',
    ],
  },
];

export const ESPORTS_GAME_NAMES = new Set(
  SPORTS_CATEGORY_GROUPS.find((g) => g.groupTitle === 'E-Sports / Gaming')?.items || []
);

export function getSportDynamicFields(sport: string): CareerDynamicFieldDef[] {
  const s = sport.trim();
  const lower = s.toLowerCase();

  if (ESPORTS_GAME_NAMES.has(s)) {
    return [
      {
        key: 'inGameUsername',
        label: 'In-Game Username',
        placeholder: 'Enter your IGN / Gamer Tag',
        required: true,
      },
      {
        key: 'playerId',
        label: 'Player ID / UID',
        placeholder: 'e.g. 5123456789',
      },
      {
        key: 'gameRole',
        label: 'Game Role',
        placeholder: 'e.g. IGL, Assaulter, Sniper, Support, Entry Fragger',
      },
      {
        key: 'teamClanName',
        label: 'Team / Clan Name',
        placeholder: 'e.g. Team Tamil Nadu',
      },
      {
        key: 'competitiveLevel',
        label: 'Competitive Level',
        placeholder: 'Select level',
        type: 'select',
        options: ['Casual / Ranked', 'District', 'State', 'National', 'Tier-1 Scrims'],
      },
      {
        key: 'tournamentExperience',
        label: 'Tournament Experience',
        placeholder: 'List scrims, LAN or online tournaments played',
        type: 'multiline',
      },
      {
        key: 'gameplayVideoUrl',
        label: 'Gameplay Video URL (optional)',
        placeholder: 'https://youtube.com/...',
      },
    ];
  }

  if (lower === 'cricket') {
    return [
      {
        key: 'playingRole',
        label: 'Playing Role',
        placeholder: 'Select playing role',
        type: 'select',
        options: ['Batsman', 'Bowler', 'All-Rounder', 'Wicketkeeper'],
        required: true,
      },
      {
        key: 'battingStyle',
        label: 'Batting Style',
        placeholder: 'e.g. Right-handed, Left-handed',
      },
      {
        key: 'bowlingStyle',
        label: 'Bowling Style',
        placeholder: 'e.g. Right-arm Fast, Off-spin, Leg-spin',
      },
      {
        key: 'matchesPlayed',
        label: 'Matches Played',
        placeholder: 'e.g. 45 matches',
      },
      {
        key: 'trainingAcademy',
        label: 'Training Academy / Club (optional)',
        placeholder: 'e.g. Coimbatore Cricket Academy',
      },
    ];
  }

  if (lower === 'football') {
    return [
      {
        key: 'playingPosition',
        label: 'Playing Position',
        placeholder: 'e.g. Striker, Midfielder, Defender, Goalkeeper',
        required: true,
      },
      {
        key: 'preferredFoot',
        label: 'Preferred Foot',
        placeholder: 'Select foot',
        type: 'select',
        options: ['Right', 'Left', 'Both'],
      },
      {
        key: 'clubsTeams',
        label: 'Club / Team',
        placeholder: 'e.g. Pollachi FC',
      },
      {
        key: 'matchesPlayed',
        label: 'Matches Played',
        placeholder: 'e.g. 30 matches',
      },
      {
        key: 'trainingAcademy',
        label: 'Training Academy (optional)',
        placeholder: 'Academy name',
      },
    ];
  }

  if (lower === 'kabaddi') {
    return [
      {
        key: 'playingRole',
        label: 'Player Position',
        placeholder: 'Select position',
        type: 'select',
        options: ['Raider', 'Defender', 'All-Rounder'],
        required: true,
      },
      {
        key: 'clubsTeams',
        label: 'Team Name',
        placeholder: 'e.g. Udumalpet Raiders',
      },
      {
        key: 'matchesPlayed',
        label: 'Matches Played',
        placeholder: 'e.g. 50 matches',
      },
      {
        key: 'trainingAcademy',
        label: 'Training Academy (optional)',
        placeholder: 'Academy or coach name',
      },
    ];
  }

  return [
    {
      key: 'playingPosition',
      label: 'Playing Position / Category',
      placeholder: 'e.g. Singles, Doubles, Sprint, Captain',
    },
    {
      key: 'clubsTeams',
      label: 'Club / Team',
      placeholder: 'Club or association name',
    },
    {
      key: 'matchesPlayed',
      label: 'Matches / Events Played',
      placeholder: 'e.g. 20 tournaments',
    },
    {
      key: 'trainingAcademy',
      label: 'Training Academy (optional)',
      placeholder: 'Academy name',
    },
  ];
}
