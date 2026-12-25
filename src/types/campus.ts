export type AgentRole =
  | 'academic_agent'
  | 'gpa_agent'
  | 'career_agent'
  | 'science_agent'
  | 'planner_agent'
  | 'motivation_agent';

export type PersonalityMode = 'egyptian_friend' | 'mentor' | 'coach' | 'professional';

export type GeminiModelChoice = 'gemini-4-argon' | 'gemini-3.8-flash' | 'gemini-3.1-flash-lite';

export interface GroundingSource {
  title: string;
  url: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  agentRole?: AgentRole;
  modelUsed?: string;
  sources?: GroundingSource[];
  isThinking?: boolean;
}

export interface StudentProfile {
  id: string;
  name: string;
  avatar: string;
  university: string;
  faculty: string;
  department: string;
  level: string;
  semester: string;
  currentGpa: number;
  targetGpa: number;
  totalCredits: number;
  learningStyle: string;
  studySpeed: string;
  weakSubjects: string[];
  strongSubjects: string[];
  careerGoal: string;
  studyStreakDays: number;
  xpPoints: number;
  levelNumber: number;
  personalityMode: PersonalityMode;
  language: 'ar' | 'en';
}

export interface MemoryItem {
  id: string;
  category: 'preference' | 'academic' | 'career' | 'habit' | 'emotional';
  fact: string;
  confidence: number;
  timestamp: string;
}

export interface CourseItem {
  id: string;
  code: string;
  name: string;
  credits: number;
  instructor: string;
  currentGrade: string;
  numericScore: number;
  nextExam: string;
  daysUntilExam: number;
  difficulty: 'Easy' | 'Medium' | 'Challenging' | 'Hardcore';
  status: 'In Progress' | 'Completed';
}

export interface TaskItem {
  id: string;
  title: string;
  courseCode: string;
  dueDate: string;
  isUrgent: boolean;
  completed: boolean;
  estimatedMinutes: number;
}

export interface DocumentItem {
  id: string;
  title: string;
  course: string;
  type: 'PDF' | 'DOCX' | 'RESEARCH' | 'NOTES';
  uploadedAt: string;
  summary: string;
  tags: string[];
  keyTakeaways: string[];
  flashcardsCount: number;
  quizQuestionsCount: number;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  course: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface ProteinData {
  accession: string;
  geneName: string;
  recommendedName: string;
  organism: string;
  sequenceLength: number;
  function: string;
  plddtScores: {
    veryHigh: number;
    confident: number;
    low: number;
    veryLow: number;
  };
  alphafoldCifUrl: string;
  alphafoldPdbUrl: string;
  pdbId: string;
}

export interface ChemicalData {
  cid: number;
  name: string;
  molecularFormula: string;
  molecularWeight: number;
  smiles: string;
  mechanism: string;
  indications: string[];
  lipinski: {
    mwCheck: boolean;
    logP: number;
    hBondDonors: number;
    hBondAcceptors: number;
    ruleOfFivePass: boolean;
  };
}

export interface LiteratureArticle {
  id: string;
  pmid?: string;
  doi?: string;
  title: string;
  authorString: string;
  journalTitle: string;
  pubYear: string;
  isOpenAccess: boolean;
  citationCount: number;
  url: string;
}

export interface CareerPathSkill {
  name: string;
  status: 'Mastered' | 'In Progress' | 'Planned';
  level: number;
}

export interface CareerRoadmap {
  title: string;
  targetRole: string;
  matchScore: number;
  skills: CareerPathSkill[];
  recommendedProjects: string[];
  targetCompanies: string[];
}
