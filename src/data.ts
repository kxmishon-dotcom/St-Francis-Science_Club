import {
  UserProfile,
  Committee,
  CommitteeSession,
  ResearchPaper,
  ForumPost,
  ChatMessage,
  Notification,
  BlogPost,
  LearningCourse,
  Quiz,
  STEMExperiment,
  ScienceProject,
  AwardCertificate,
  AuditLog,
  SystemSettings,
  Resolution
} from './types';

// Pre-seeded User Profiles
export const INITIAL_PROFILES: UserProfile[] = [
  {
    id: 'usr-admin',
    email: 'admin@scimun.org',
    name: 'Administrator',
    role: 'Administrator',
    avatarUrl: '',
    badges: ['Director General', 'STEM Scholar', 'Supreme Arbiter'],
    certificatesCount: 0,
    learningProgress: 100,
    quizScoreSum: 0,
    points: 1200,
    bio: 'System Administrator of the ScienceMUN Platform.',
    school: 'Global Institute of Science & Technology',
    verified: true,
    suspended: false,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'usr-eboard',
    email: 'chair@scimun.org',
    name: 'Executive Board',
    role: 'Executive Board Member',
    avatarUrl: '',
    committeeId: 'com-cs',
    badges: ['Committee Chair', 'Algorithm Master', 'Quantum Advocate'],
    certificatesCount: 0,
    learningProgress: 100,
    quizScoreSum: 0,
    points: 850,
    bio: 'Executive Board of the ACM Committee on Computer Science.',
    school: 'Cambridge Computer Science Faculty',
    verified: true,
    suspended: false,
    createdAt: '2026-01-10T00:00:00Z'
  },
  {
    id: 'usr-moderator',
    email: 'moderator@scimun.org',
    name: 'Moderator',
    role: 'Moderator',
    avatarUrl: '',
    badges: ['Fair Moderator'],
    certificatesCount: 0,
    learningProgress: 100,
    quizScoreSum: 0,
    points: 320,
    bio: 'ScienceMUN Content and Forum Moderator.',
    school: 'Abbey Science Gardens',
    verified: true,
    suspended: false,
    createdAt: '2026-02-20T00:00:00Z'
  }
];

// Pre-seeded Committees
export const INITIAL_COMMITTEES: Committee[] = [
  {
    id: 'com-physics',
    name: 'Commission on Quantum Entanglement & Teleportation (CODATA)',
    field: 'Physics',
    code: 'PHYS-CODATA',
    description: 'Deliberating the international protocols for secure quantum teleportation networks, cryptographic keys, and satellite-based entanglement distribution.',
    chair: 'Physics Chair',
    eboard: ['Physics Chair', 'Physics Co-Chair'],
    status: 'active',
    speakingTimeLimit: 90,
    moderatedCaucusLimit: 600,
    rules: [
      'Speaking is in accordance with the General Speakers List.',
      'Amendments must be submitted in writing with at least two sponsors.',
      'Resolutions require a simple majority of present and voting delegates to pass.',
      'Quorum is established at 50% of registered committee delegates.'
    ],
    announcements: [
      {
        id: 'ann-1',
        title: 'Launch of Terrestrial QKD Protocol Discussions',
        content: 'Delegates are requested to finalize draft position statements concerning key rate decay over fiber optics before Session II begins.',
        publishedAt: '2026-07-06T14:00:00Z',
        isPinned: true
      }
    ],
    timeline: [
      { id: 'ev-1', title: 'Session I: Key Rate Limitations', time: '09:00 UTC', description: 'Examining atmospheric and fiber optic losses.' },
      { id: 'ev-2', title: 'Session II: Satellite Distribution', time: '14:30 UTC', description: 'Coordinating low-Earth orbit satellite handshakes.' }
    ]
  },
  {
    id: 'com-chemistry',
    name: 'IUPAC Committee on Nanomaterial & Green Quantum Dots',
    field: 'Chemistry',
    code: 'CHEM-IUPAC',
    description: 'Developing safety frameworks and ecological regulations for the synthesis of quantum dots, carbon nanotubes, and nano-catalysts in industrial manufacturing.',
    chair: 'Chemistry Chair',
    eboard: ['Chemistry Chair', 'Chemistry Co-Chair'],
    status: 'active',
    speakingTimeLimit: 120,
    moderatedCaucusLimit: 900,
    rules: [
      'Standard parliamentary procedure applies.',
      'Eco-toxicological data must be cited using standard IUPAC formats.',
      'Decisions on nano-scale synthesis require a 2/3 majority due to environmental impacts.'
    ],
    announcements: [],
    timeline: []
  },
  {
    id: 'com-biology',
    name: 'WHO Joint Assembly on CRISPR-Cas9 & Genomic Regulation',
    field: 'Biology',
    code: 'BIO-WHO',
    description: 'Establishing binding treaties on germline genome editing, agricultural CRISPR applications, and preventing bioterrorism through synthetic genomic sequencing.',
    chair: 'Biology Chair',
    eboard: ['Biology Chair', 'Biology Co-Chair'],
    status: 'active',
    speakingTimeLimit: 90,
    moderatedCaucusLimit: 600,
    rules: [
      'Zero tolerance for unscientific speculative claims; all statements must align with verified clinical research.',
      'Germline-altering amendments require unanimous consensus among the EB.'
    ],
    announcements: [],
    timeline: []
  },
  {
    id: 'com-cs',
    name: 'ACM Committee on Post-Quantum Algorithms (CPQA)',
    field: 'Computer Science',
    code: 'CS-ACM',
    description: 'Fostering standardized transitions from classical RSA/ECC cryptography to post-quantum alternatives (Lattice-based, Multivariate, Isogeny) to shield global assets.',
    chair: 'Computer Science Chair',
    eboard: ['Computer Science Chair', 'Computer Science Co-Chair'],
    status: 'active',
    speakingTimeLimit: 60,
    moderatedCaucusLimit: 450,
    rules: [
      'Strict technical accuracy is enforced.',
      'Complexity calculations must be verified prior to presenting resolution proposals.'
    ],
    announcements: [
      {
        id: 'ann-cs-1',
        title: 'Adoption of Lattice-Based Cryptography Standards',
        content: 'We are initiating the review of standard parameters for ML-KEM and ML-DSA schemes. All position papers should reference estimated quantum gate constraints.',
        publishedAt: '2026-07-06T16:00:00Z',
        isPinned: true
      }
    ],
    timeline: [
      { id: 'ev-cs-1', title: 'Session I: Lattice parameterization', time: '10:30 UTC', description: 'Reviewing ML-KEM and ML-DSA gate configurations.' }
    ]
  }
];

// Pre-seeded Committee Sessions
export const INITIAL_SESSIONS: CommitteeSession[] = [
  {
    id: 'ses-1',
    committeeId: 'com-physics',
    title: 'Session I: Quantum Network Encryption Key Distribution',
    scheduledAt: '2026-07-07T09:00:00Z',
    status: 'active',
    chairNotes: 'Formulating the initial GSL list. Delegates should focus on terrestrial satellite limitations.'
  },
  {
    id: 'ses-2',
    committeeId: 'com-cs',
    title: 'Session I: Post-Quantum Migration Timeline Standardisation',
    scheduledAt: '2026-07-07T10:30:00Z',
    status: 'active',
    chairNotes: 'We are discussing standardizing transition frameworks for banking networks.'
  }
];

// Pre-seeded Research Papers
export const INITIAL_RESEARCH_PAPERS: ResearchPaper[] = [
  {
    id: 'paper-1',
    title: 'Securing Satellite QKD: Mitigating Earth Atmosphere Turbulence',
    authors: ['ScienceMUN Research Group', 'Satellite Team'],
    abstract: 'This paper analyzes the performance of BB84 protocol key rate degradation over long-distance satellite-to-ground quantum communications. We present a dynamic wavefront correction model using adaptive optics to recover entangled photon polarization states.',
    category: 'Physics',
    committeeId: 'com-physics',
    status: 'approved',
    submittedBy: 'Executive Board',
    submittedById: 'usr-eboard',
    tags: ['Quantum', 'QKD', 'Optics', 'Atmosphere'],
    doi: '10.1088/scimun.2026.01',
    citationsCount: 12,
    citations: ['Bennett et al. (1984)', 'Shor et al. (2000)'],
    ratingSum: 15,
    ratingCount: 3,
    createdAt: '2026-06-01T12:00:00Z'
  },
  {
    id: 'paper-2',
    title: 'Lattice Cryptanalysis: High Dimensional Shortest Vector Solutions',
    authors: ['CS Algorithm Division'],
    abstract: 'We present a performance comparison of LLL and BKZ reduction algorithms on high-dimensional lattices used in NIST post-quantum standard proposals. The findings highlight the critical parameters for keeping classical decryption complex.',
    category: 'Computer Science',
    committeeId: 'com-cs',
    status: 'approved',
    submittedBy: 'Executive Board',
    submittedById: 'usr-eboard',
    tags: ['Cryptography', 'Lattice', 'NIST', 'PQC'],
    doi: '10.1145/scimun.2026.04',
    citationsCount: 8,
    citations: ['Regev (2005)', 'Shor (1994)'],
    ratingSum: 18,
    ratingCount: 4,
    createdAt: '2026-06-15T15:00:00Z'
  }
];

// Pre-seeded Forum Posts
export const INITIAL_FORUM_POSTS: ForumPost[] = [
  {
    id: 'post-1',
    title: 'Will Lattice-based cryptography hold against future quantum factorization speeds?',
    content: 'As NIST continues its post-quantum cryptography standardization, ML-KEM is leading the front. However, what are the theoretical limits of solving shortest vector problems if quantum coherence times scale exponentially by 2030? Let’s debate!',
    category: 'Computer Science',
    authorId: 'usr-eboard',
    authorName: 'Executive Board',
    authorRole: 'Executive Board Member',
    likes: 12,
    likedBy: [],
    isLocked: false,
    isPinned: true,
    replies: [
      {
        id: 'rep-1',
        authorId: 'usr-moderator',
        authorName: 'Moderator',
        authorRole: 'Moderator',
        content: 'Fascinating question. Many researchers believe that the lattice-reduction dimension bounds are safe even under heuristic quantum sieve models. Let’s keep this thread technical and focused on asymptotic complexity!',
        createdAt: '2026-07-06T18:30:00Z'
      }
    ],
    createdAt: '2026-07-06T15:20:00Z'
  },
  {
    id: 'post-2',
    title: 'The Bioethics of CRISPR Gene Drives in Vector Control',
    content: 'Should we release modified malaria-resistant mosquitoes into wild ecosystems if it risks gene-flow mutations? Standard WHO guideline proposals are highly requested under our Biology committee.',
    category: 'Biology',
    authorId: 'usr-moderator',
    authorName: 'Moderator',
    authorRole: 'Moderator',
    likes: 5,
    likedBy: [],
    isLocked: false,
    isPinned: false,
    replies: [],
    createdAt: '2026-07-07T01:10:00Z'
  }
];

// Pre-seeded Blog Posts
export const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'Welcome to ScienceMUN 2026',
    authorName: 'Executive Board',
    content: 'Welcome to this year’s most advanced scientific conference simulation. Unlike general MUN assemblies, ScienceMUN fuses parliamentary debate with rigorous scientific modeling. Over the next few days, our focus is simple: construct resilient, peer-reviewed international policies that stand up to modern physics, chemical engineering, bioethics, and post-quantum computing environments.',
    category: 'General',
    tags: ['Quantum', 'Physics', 'ScienceMUN', 'Welcome'],
    readingTime: 3,
    likes: 15,
    views: 124,
    comments: [],
    isFeatured: true,
    createdAt: '2026-07-05T10:00:00Z'
  }
];

// Pre-seeded LMS Courses
export const INITIAL_COURSES: LearningCourse[] = [
  {
    id: 'course-qkd',
    title: 'Quantum Cryptography & QKD Foundations',
    description: 'An introductory pathway covering quantum key distribution, photon polarization bases, and the BB84 protocol for ultra-secure transmission.',
    category: 'Physics',
    difficulty: 'Intermediate',
    enrolledUserIds: [],
    completedUserIds: [],
    lessons: [
      {
        id: 'lesson-qkd-1',
        title: 'Introduction to BB84 Protocol Mechanics',
        content: `The BB84 protocol, developed by Charles Bennett and Gilles Brassard in 1984, is the first quantum cryptography protocol. It relies on the fundamental quantum mechanical principle that measuring an unknown quantum state changes that state.\n\nBy transmitting single polarized photons in either the rectilinear (0°/90°) or diagonal (45°/135°) bases, two parties (Alice and Bob) can generate a shared random binary key. They can then use this key as a one-time pad for unbreakable encryption.\n\nIf an eavesdropper (Eve) attempts to intercept and measure the photons, she inevitably introduces errors in the polarization basis matching. This allows Alice and Bob to quickly detect her presence by testing a fraction of their generated key.`,
        readingTime: 5
      },
      {
        id: 'lesson-qkd-2',
        title: 'Quantum Entanglement & EPR Pairs (E91)',
        content: `Quantum entanglement describes a physical phenomenon where pairs of particles are generated such that the quantum state of each particle cannot be described independently of the state of the others.\n\nIn 1991, Artur Ekert proposed the E91 protocol, which uses entangled EPR (Einstein-Podolsky-Rosen) pairs. The security of this method is verified using the CHSH inequality (Bell inequality). If an eavesdropper tampers with the entangled states, the quantum correlation is broken, violating the Bell inequality. This offers mathematical proof of a secure channel before any secret key bits are actively transmitted.`,
        readingTime: 7
      }
    ]
  },
  {
    id: 'course-crispr',
    title: 'CRISPR Gene Drive Bioethics',
    description: 'Deliberating the bioethical frameworks, molecular tools, and ecological safety policies of deploying Cas9 genome editing on wild populations.',
    category: 'Biology',
    difficulty: 'Advanced',
    enrolledUserIds: [],
    completedUserIds: [],
    lessons: [
      {
        id: 'lesson-crispr-1',
        title: 'Molecular Mechanics of Cas9 Cleavage',
        content: `The CRISPR-Cas9 system consists of two primary elements: an endonuclease enzyme (Cas9) which acts as a pair of molecular scissors, and a single guide RNA (sgRNA). The sgRNA is custom-designed to match a 20-nucleotide target sequence in the genomic DNA.\n\nOnce the sgRNA guides Cas9 to the target locus adjacent to a Protospacer Adjacent Motif (PAM) sequence, Cas9 introduces a double-strand break (DSB). The cell's repair mechanism then attempts to fix the break, which can be utilized to knock out or insert specific genes. For international biosafety, mapping off-target cleavage events is critical before deploying drives in conservation efforts.`,
        readingTime: 6
      }
    ]
  }
];

// Pre-seeded Quizzes
export const INITIAL_QUIZZES: Quiz[] = [
  {
    id: 'quiz-qkd',
    title: 'Quantum Cryptography Certification Quiz',
    description: 'Test your comprehension of the BB84 polarization protocol, quantum superposition, and eavesdropper detection thresholds.',
    courseId: 'course-qkd',
    timeLimit: 120,
    difficulty: 'Medium',
    questions: [
      {
        id: 'q-qkd-1',
        text: 'Which angle pair defines the rectilinear polarization basis in standard BB84?',
        type: 'mcq',
        options: ['0° and 90°', '45° and 135°', 'Right and Left Circular', '30° and 60°'],
        correctAnswer: '0° and 90°'
      },
      {
        id: 'q-qkd-2',
        text: 'The No-Cloning Theorem states that it is impossible to create an identical copy of an arbitrary unknown quantum state.',
        type: 'mcq',
        options: ['True', 'False'],
        correctAnswer: 'True'
      },
      {
        id: 'q-qkd-3',
        text: 'What mathematical inequality is used in the E91 protocol to detect eavesdropping?',
        type: 'mcq',
        options: ['Bell / CHSH Inequality', 'Heisenberg Inequality', 'Schrödinger Relation', 'Euler Identity'],
        correctAnswer: 'Bell / CHSH Inequality'
      }
    ]
  },
  {
    id: 'quiz-crispr',
    title: 'CRISPR Bioethics & Mechanics Quiz',
    description: 'Check your knowledge of PAM sequences, Cas9 cleavage, and international moratoria on germline editing.',
    courseId: 'course-crispr',
    timeLimit: 180,
    difficulty: 'Hard',
    questions: [
      {
        id: 'q-crispr-1',
        text: 'What does the acronym PAM stand for in CRISPR targeting?',
        type: 'mcq',
        options: ['Protospacer Adjacent Motif', 'Polymerase Active Membrane', 'Primary Allele Mutation', 'Proteolytic Amino Molecule'],
        correctAnswer: 'Protospacer Adjacent Motif'
      },
      {
        id: 'q-crispr-2',
        text: 'Has the WHO globally approved heritable human germline genome editing for general clinical treatments?',
        type: 'mcq',
        options: ['No, there is an active binding international moratorium.', 'Yes, it is fully approved for hereditary diseases.', 'Only for spaceflight crew members.', 'Approved only under unilateral G20 guidelines.'],
        correctAnswer: 'No, there is an active binding international moratorium.'
      }
    ]
  }
];

// Pre-seeded STEM Experiments
export const INITIAL_EXPERIMENTS: STEMExperiment[] = [
  {
    id: 'exp-1',
    title: 'Double-slit Interference with Laser Diodes',
    category: 'Physics',
    safety: [
      'Never stare directly into the laser beam path or point it at anyone.',
      'Ensure the laser is safely secured on a flat, non-reflective surface.'
    ],
    materials: [
      'Red or green laser pointer (≤ 5mW)',
      'Cardboard frame or glass slide',
      'Fine sewing needle or carbon lamp soot',
      'Aluminum foil',
      'White wall or screen'
    ],
    objective: 'To visually observe wave-particle duality and measure light interference bands in a standard classroom setting.',
    procedure: [
      'Wrap cardboard securely with aluminum foil.',
      'Using a fine sewing needle, carefully puncture two parallel slits spaced approximately 0.2mm to 0.5mm apart.',
      'Mount the laser pointer on a stable stack of books or stand, pointing directly through the slits.',
      'Dim the room lights completely and project the exiting light onto a white wall 2 to 3 meters away.',
      'Carefully record the alternating bright and dark fringe interference patterns.'
    ],
    observationTemplate: 'Room temperature: ______\nDistance to screen (m): ______\nFringe width observed (mm): ______\nDescribe the pattern shape:',
    scientificExplanation: 'When the coherent light wavefront from the laser passes through the two narrow apertures, it undergoes diffraction. The emerging wavefronts overlap, causing constructive interference where the peaks align (bright bands) and destructive interference where a peak meets a trough (dark bands).',
    isApproved: true,
    ratings: [5, 5, 4]
  },
  {
    id: 'exp-2',
    title: 'Strawberry DNA Cold Isopropanol Isolation',
    category: 'Biology',
    safety: [
      'Do not consume any of the berries or extraction liquids.',
      'Keep isopropyl alcohol cold and far away from open flames.'
    ],
    materials: [
      '3 fresh strawberries',
      'Dishwashing liquid (2 teaspoons)',
      'Water (1/2 cup) & Salt (1/2 teaspoon)',
      'Coffee filter & funnel',
      'Ice-cold Isopropyl alcohol (91%+)',
      'Wooden toothpick'
    ],
    objective: 'To mechanically lyse cell walls and precipitate genomic double-helix DNA using cold alcohol.',
    procedure: [
      'Remove green leaves from strawberries, place them in a plastic zip bag, and mash thoroughly for 2 minutes to break the cellulose cells.',
      'Mix the dishwashing liquid, salt, and water to prepare the cell lysis buffer.',
      'Add 2 tablespoons of lysis buffer to the bag, mix gently without creating too many bubbles, and let sit for 10 minutes.',
      'Squeeze the strawberry liquid through a coffee filter into a clear glass vial.',
      'Slowly pour cold isopropyl alcohol down the inside edge of the vial so it forms a distinct top layer.',
      'Observe white, cloudy, thread-like structures spooling at the interface. Use a toothpick to extract the DNA.'
    ],
    observationTemplate: 'Extract consistency: ______\nPrecipitate appearance (cloudy/opaque/fibrous): ______\nEstimate yield of spooled DNA: ______',
    scientificExplanation: 'Mashing mechanically tears plant tissue. The detergent in the lysis buffer dissolves the lipids of the cell membrane and nuclear envelope, releasing the DNA. Salt neutralizes DNA phosphate charges, allowing strands to aggregate. Cold isopropyl alcohol reduces DNA solubility, precipitating it out.',
    isApproved: true,
    ratings: [5, 5, 5]
  }
];

// Pre-seeded Science Projects (Initially empty)
export const INITIAL_PROJECTS: ScienceProject[] = [];

// Pre-seeded Certificates (Initially empty)
export const INITIAL_CERTIFICATES: AwardCertificate[] = [];

// Pre-seeded Chat Messages (Initially empty)
export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [];

// Pre-seeded Notifications (Initially empty)
export const INITIAL_NOTIFICATIONS: Notification[] = [];

// Pre-seeded Audit Logs (Initially empty)
export const INITIAL_AUDIT_LOGS: AuditLog[] = [];

export const DEFAULT_SETTINGS: SystemSettings = {
  maintenanceMode: false,
  registrationOpen: true,
  defaultSpeakingTime: 90,
  fileSizeLimitMB: 10,
  enableNotifications: true
};

// Database Initializer helper
export function initializeDB() {
  // Automatically clear old mock data if present
  const existingProfiles = localStorage.getItem('sm_profiles');
  const dbVersion = localStorage.getItem('sm_db_version_v4');
  
  if (dbVersion !== 'v4' || (existingProfiles && (existingProfiles.includes('Dr. Helen Vance') || existingProfiles.includes('Marie Curie')))) {
    localStorage.clear();
    localStorage.setItem('sm_db_version_v4', 'v4');
  }

  if (!localStorage.getItem('sm_profiles')) {
    localStorage.setItem('sm_profiles', JSON.stringify(INITIAL_PROFILES));
  }
  if (!localStorage.getItem('sm_committees')) {
    localStorage.setItem('sm_committees', JSON.stringify(INITIAL_COMMITTEES));
  }
  if (!localStorage.getItem('sm_sessions')) {
    localStorage.setItem('sm_sessions', JSON.stringify(INITIAL_SESSIONS));
  }
  if (!localStorage.getItem('sm_research_papers')) {
    localStorage.setItem('sm_research_papers', JSON.stringify(INITIAL_RESEARCH_PAPERS));
  }
  if (!localStorage.getItem('sm_forum_posts')) {
    localStorage.setItem('sm_forum_posts', JSON.stringify(INITIAL_FORUM_POSTS));
  }
  if (!localStorage.getItem('sm_blog_posts')) {
    localStorage.setItem('sm_blog_posts', JSON.stringify(INITIAL_BLOG_POSTS));
  }
  if (!localStorage.getItem('sm_courses')) {
    localStorage.setItem('sm_courses', JSON.stringify(INITIAL_COURSES));
  }
  if (!localStorage.getItem('sm_quizzes')) {
    localStorage.setItem('sm_quizzes', JSON.stringify(INITIAL_QUIZZES));
  }
  if (!localStorage.getItem('sm_experiments')) {
    localStorage.setItem('sm_experiments', JSON.stringify(INITIAL_EXPERIMENTS));
  }
  if (!localStorage.getItem('sm_projects')) {
    localStorage.setItem('sm_projects', JSON.stringify(INITIAL_PROJECTS));
  }
  if (!localStorage.getItem('sm_certificates')) {
    localStorage.setItem('sm_certificates', JSON.stringify(INITIAL_CERTIFICATES));
  }
  if (!localStorage.getItem('sm_chat_messages')) {
    localStorage.setItem('sm_chat_messages', JSON.stringify(INITIAL_CHAT_MESSAGES));
  }
  if (!localStorage.getItem('sm_notifications')) {
    localStorage.setItem('sm_notifications', JSON.stringify(INITIAL_NOTIFICATIONS));
  }
  if (!localStorage.getItem('sm_audit_logs')) {
    localStorage.setItem('sm_audit_logs', JSON.stringify(INITIAL_AUDIT_LOGS));
  }
  if (!localStorage.getItem('sm_settings')) {
    localStorage.setItem('sm_settings', JSON.stringify(DEFAULT_SETTINGS));
  }
  if (!localStorage.getItem('sm_gsl')) {
    localStorage.setItem('sm_gsl', JSON.stringify({}));
  }
  if (!localStorage.getItem('sm_resolutions')) {
    localStorage.setItem('sm_resolutions', JSON.stringify([]));
  }
  if (!localStorage.getItem('sm_votes')) {
    localStorage.setItem('sm_votes', JSON.stringify([]));
  }
  if (!localStorage.getItem('sm_attendance')) {
    localStorage.setItem('sm_attendance', JSON.stringify([]));
  }
}

// LocalStorage CRUD helpers
export function getFromLS<T>(key: string): T {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [] as any as T;
}

export function saveToLS(key: string, data: any) {
  localStorage.setItem(key, JSON.stringify(data));
}
