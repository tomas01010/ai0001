import {
  StudentProfile,
  MemoryItem,
  CourseItem,
  TaskItem,
  DocumentItem,
  Flashcard,
  CareerRoadmap,
} from '../types/campus';

export const INITIAL_STUDENT_PROFILE: StudentProfile = {
  id: 'std_94821',
  name: 'Ahmed Hassan',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  university: 'Cairo University',
  faculty: 'Faculty of Computers and Artificial Intelligence',
  department: 'Computer Science & Bio-Computing',
  level: 'Year 3 (Junior)',
  semester: 'Fall 2026',
  currentGpa: 3.64,
  targetGpa: 3.85,
  totalCredits: 78,
  learningStyle: 'Visual & Active Recall (Feynman Technique)',
  studySpeed: 'Fast-paced with high focus sprints',
  weakSubjects: ['Biostatistics & Stochastic Modeling', 'Compiler Design'],
  strongSubjects: ['Algorithms & Complexity', 'Structural Bioinformatics', 'Distributed Databases'],
  careerGoal: 'AI Research Scientist & Computational Biologist',
  studyStreakDays: 14,
  xpPoints: 3450,
  levelNumber: 12,
  personalityMode: 'egyptian_friend',
  language: 'ar',
};

export const INITIAL_MEMORIES: MemoryItem[] = [
  {
    id: 'm1',
    category: 'preference',
    fact: 'Prefers studying late night between 11 PM and 3 AM with 25-minute Pomodoro sprints.',
    confidence: 0.98,
    timestamp: 'Yesterday',
  },
  {
    id: 'm2',
    category: 'academic',
    fact: 'Needs an A in Biostatistics (STAT202) to elevate cumulative GPA from 3.64 to 3.75+.',
    confidence: 0.95,
    timestamp: '2 days ago',
  },
  {
    id: 'm3',
    category: 'career',
    fact: 'Aiming for a summer AI internship at Google Research or DeepMind in genomics/computational biology.',
    confidence: 0.99,
    timestamp: '3 days ago',
  },
  {
    id: 'm4',
    category: 'emotional',
    fact: 'Feels stressed before hypothesis testing exams; responds best to high-energy Egyptian encouragement like "يا نجم متقلقش".',
    confidence: 0.92,
    timestamp: 'Last week',
  },
  {
    id: 'm5',
    category: 'habit',
    fact: 'Uses active recall flashcards before sleeping to lock in biological pathways and complex graph proofs.',
    confidence: 0.94,
    timestamp: '1 week ago',
  },
];

export const INITIAL_COURSES: CourseItem[] = [
  {
    id: 'c1',
    code: 'CS312',
    name: 'Algorithms & Computational Complexity',
    credits: 4,
    instructor: 'Dr. Tarek El-Kady',
    currentGrade: 'A',
    numericScore: 92,
    nextExam: 'Nov 12, 2026',
    daysUntilExam: 8,
    difficulty: 'Challenging',
    status: 'In Progress',
  },
  {
    id: 'c2',
    code: 'BIO304',
    name: 'Structural Bioinformatics & AlphaFold Modeling',
    credits: 3,
    instructor: 'Dr. Mona Radwan',
    currentGrade: 'A+',
    numericScore: 96,
    nextExam: 'Nov 15, 2026',
    daysUntilExam: 11,
    difficulty: 'Medium',
    status: 'In Progress',
  },
  {
    id: 'c3',
    code: 'STAT202',
    name: 'Biostatistics & Stochastic Modeling',
    credits: 3,
    instructor: 'Dr. Sherif Zaki',
    currentGrade: 'B+',
    numericScore: 84,
    nextExam: 'Nov 8, 2026',
    daysUntilExam: 4,
    difficulty: 'Hardcore',
    status: 'In Progress',
  },
  {
    id: 'c4',
    code: 'CS340',
    name: 'Distributed Databases & Cloud Architecture',
    credits: 3,
    instructor: 'Dr. Hisham Fathy',
    currentGrade: 'A-',
    numericScore: 89,
    nextExam: 'Nov 20, 2026',
    daysUntilExam: 16,
    difficulty: 'Medium',
    status: 'In Progress',
  },
];

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 't1',
    title: 'Submit Biostatistics Problem Set 4 (Bayesian hypothesis)',
    courseCode: 'STAT202',
    dueDate: 'Tomorrow, 11:59 PM',
    isUrgent: true,
    completed: false,
    estimatedMinutes: 90,
  },
  {
    id: 't2',
    title: 'Analyze TP53 AlphaFold pLDDT scores in PyMOL/3Dmol',
    courseCode: 'BIO304',
    dueDate: 'Friday, 5:00 PM',
    isUrgent: false,
    completed: false,
    estimatedMinutes: 60,
  },
  {
    id: 't3',
    title: 'Review Dynamic Programming & Dijkstra Graph Proofs',
    courseCode: 'CS312',
    dueDate: 'Sunday, 10:00 PM',
    isUrgent: false,
    completed: true,
    estimatedMinutes: 120,
  },
];

export const INITIAL_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-1',
    title: 'AlphaFold 3 - Structure Prediction of Biomolecular Complexes.pdf',
    course: 'BIO304',
    type: 'RESEARCH',
    uploadedAt: 'Today',
    summary:
      'Comprehensive paper detailing the diffusion-based architecture for atomic-accuracy modeling of proteins, nucleic acids, small molecules, and chemical modifications.',
    tags: ['AlphaFold', 'Structural Biology', 'Machine Learning', 'Drug Discovery'],
    keyTakeaways: [
      'Diffusion architecture replaces the structural module of AlphaFold 2.',
      'Achieves high accuracy on protein-ligand and protein-nucleic acid interfaces.',
      'pLDDT scores provide residue-level confidence, PAE indicates domain-domain relative positioning.',
    ],
    flashcardsCount: 6,
    quizQuestionsCount: 4,
  },
  {
    id: 'doc-2',
    title: 'Biostatistics_Lecture_6_Hypothesis_Testing.pdf',
    course: 'STAT202',
    type: 'PDF',
    uploadedAt: '2 days ago',
    summary:
      'Covers Null vs Alternative hypotheses, Type I (alpha) and Type II (beta) errors, P-value interpretation, and Two-Sample T-tests vs ANOVA.',
    tags: ['P-Value', 'T-Test', 'Hypothesis', 'Type I Error'],
    keyTakeaways: [
      'Type I error is rejecting a true null hypothesis (false positive).',
      'Power of test is 1 - beta (probability of correctly rejecting a false null).',
      'Choose ANOVA over multiple pairwise t-tests to control family-wise error rate.',
    ],
    flashcardsCount: 8,
    quizQuestionsCount: 5,
  },
];

export const INITIAL_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc-1',
    course: 'BIO304',
    question: 'What do the 4 AlphaFold pLDDT color bands indicate?',
    answer:
      'Very High (>90, Deep Blue): high backbone & side-chain precision. Confident (70-90, Light Blue): reliable backbone. Low (50-70, Yellow): potential ribbon ambiguity. Very Low (<50, Orange): likely intrinsically disordered region (IDR).',
    difficulty: 'Medium',
  },
  {
    id: 'fc-2',
    course: 'STAT202',
    question: 'What is the exact distinction between Type I and Type II errors?',
    answer:
      'Type I (alpha): rejecting a true null hypothesis (false positive, conviction of an innocent). Type II (beta): failing to reject a false null hypothesis (false negative, letting a guilty person walk free).',
    difficulty: 'Hard',
  },
  {
    id: 'fc-3',
    course: 'CS312',
    question: 'Why does Dijkstra’s algorithm fail on graphs with negative edge weights?',
    answer:
      'Dijkstra operates greedily assuming that once a node is visited and relaxed, its shortest path distance is permanently finalized. A negative edge explored later could offer a cheaper route, violating this greedy invariant.',
    difficulty: 'Hard',
  },
  {
    id: 'fc-4',
    course: 'BIO304',
    question: 'What is Lipinski’s Rule of Five for drug-likeness?',
    answer:
      'A candidate orally active drug should violate at most one: MW < 500 Da, LogP < 5, Hydrogen Bond Donors <= 5 (OH/NH), Hydrogen Bond Acceptors <= 10 (N/O atoms).',
    difficulty: 'Medium',
  },
];

export const CAREER_ROADMAP_AI_BIO: CareerRoadmap = {
  title: 'AI & Computational Biology Research Roadmap',
  targetRole: 'AI Research Scientist / Bioinformatics Engineer',
  matchScore: 84,
  skills: [
    { name: 'Python & PyTorch / JAX', status: 'Mastered', level: 90 },
    { name: 'AlphaFold & Structural Biology Tools (PyMOL, 3Dmol)', status: 'Mastered', level: 85 },
    { name: 'Algorithms & Dynamic Programming', status: 'Mastered', level: 88 },
    { name: 'Stochastic Processes & Biostatistics', status: 'In Progress', level: 68 },
    { name: 'Diffusion Models & Molecular Dynamics', status: 'In Progress', level: 62 },
    { name: 'Genomic Variant Effect Prediction (VEP)', status: 'Planned', level: 40 },
  ],
  recommendedProjects: [
    'Fine-tune AlphaFold-style geometric GNN on Kinase inhibitor binding pockets',
    'Benchmark Bayesian survival analysis on TCGA cancer genomic patient cohorts',
    'Open-source fast PDB mmCIF coordinate parser with SIMD acceleration',
  ],
  targetCompanies: ['Google DeepMind', 'Recursion Pharmaceuticals', 'Isomorphic Labs', 'Broad Institute', 'Insilico Medicine'],
};
