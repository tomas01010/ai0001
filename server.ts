import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Server-side Gemini client helper (reads trimmed runtime env key cleanly)
function getGeminiApiKey(): string {
  const raw = (process.env.GEMINI_API_KEY || '').trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') return '';
  return raw;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isGeminiAuthError(err: unknown): boolean {
  const anyErr = err as { status?: number; message?: string } | null;
  if (anyErr?.status === 401 || anyErr?.status === 403) return true;
  const msg = String(anyErr?.message || err || '');
  return /UNAUTHENTICATED|API_KEY_INVALID|ACCESS_TOKEN_TYPE_UNSUPPORTED|PERMISSION_DENIED|API key not valid/i.test(msg);
}

const GEMINI_AUTH_ERROR_MESSAGE =
  'The configured GEMINI_API_KEY is invalid or unsupported by the Gemini API. Please check or replace it in the Settings > Secrets panel.';

// In-Memory state for the student's Digital Twin, Second Brain docs, and Tasks
interface StudentProfile {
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
  personalityMode: 'egyptian_friend' | 'mentor' | 'coach' | 'professional';
  language: 'ar' | 'en';
}

let studentProfile: StudentProfile = {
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
  weakSubjects: ['Bio-Statistics & Probability', 'Compiler Design'],
  strongSubjects: ['Data Structures & Algorithms', 'Molecular Biology & Genetics', 'Database Systems'],
  careerGoal: 'AI Research Scientist & Computational Biologist',
  studyStreakDays: 14,
  xpPoints: 3450,
  levelNumber: 12,
  personalityMode: 'egyptian_friend',
  language: 'ar',
};

// Digital Twin Semantic Memories
interface MemoryItem {
  id: string;
  category: 'preference' | 'academic' | 'career' | 'habit' | 'emotional';
  fact: string;
  confidence: number;
  timestamp: string;
}

let studentMemories: MemoryItem[] = [
  { id: 'm1', category: 'preference', fact: 'Prefers studying late night between 11 PM and 3 AM with 25-minute Pomodoro sprints.', confidence: 0.98, timestamp: 'Yesterday' },
  { id: 'm2', category: 'academic', fact: 'Needs an A in Bio-Statistics this semester to elevate cumulative GPA from 3.64 to 3.75+.', confidence: 0.95, timestamp: '2 days ago' },
  { id: 'm3', category: 'career', fact: 'Aiming for a summer AI internship at Google Research or DeepMind in genomics/computational biology.', confidence: 0.99, timestamp: '3 days ago' },
  { id: 'm4', category: 'emotional', fact: 'Feels overwhelmed during midterms week; benefits from high-energy Egyptian encouragement like "يا نجم متقلقش".', confidence: 0.92, timestamp: 'Last week' },
  { id: 'm5', category: 'habit', fact: 'Uses active recall flashcards before sleeping to lock in biological pathways and complex code syntax.', confidence: 0.94, timestamp: '1 week ago' },
];

// Course schedule & status
interface CourseItem {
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

let studentCourses: CourseItem[] = [
  { id: 'c1', code: 'CS312', name: 'Algorithms & Computational Complexity', credits: 4, instructor: 'Dr. Tarek El-Kady', currentGrade: 'A', numericScore: 92, nextExam: 'Nov 12, 2026', daysUntilExam: 8, difficulty: 'Challenging', status: 'In Progress' },
  { id: 'c2', code: 'BIO304', name: 'Structural Bioinformatics & AlphaFold Modeling', credits: 3, instructor: 'Dr. Mona Radwan', currentGrade: 'A+', numericScore: 96, nextExam: 'Nov 15, 2026', daysUntilExam: 11, difficulty: 'Medium', status: 'In Progress' },
  { id: 'c3', code: 'STAT202', name: 'Biostatistics & Stochastic Modeling', credits: 3, instructor: 'Dr. Sherif Zaki', currentGrade: 'B+', numericScore: 84, nextExam: 'Nov 8, 2026', daysUntilExam: 4, difficulty: 'Hardcore', status: 'In Progress' },
  { id: 'c4', code: 'CS340', name: 'Distributed Databases & Cloud Architecture', credits: 3, instructor: 'Dr. Hisham Fathy', currentGrade: 'A-', numericScore: 89, nextExam: 'Nov 20, 2026', daysUntilExam: 16, difficulty: 'Medium', status: 'In Progress' },
];

// Tasks & Deadlines
interface TaskItem {
  id: string;
  title: string;
  courseCode: string;
  dueDate: string;
  isUrgent: boolean;
  completed: boolean;
  estimatedMinutes: number;
}

let studentTasks: TaskItem[] = [
  { id: 't1', title: 'Submit Biostatistics Problem Set 4 (Bayesian hypothesis)', courseCode: 'STAT202', dueDate: 'Tomorrow, 11:59 PM', isUrgent: true, completed: false, estimatedMinutes: 90 },
  { id: 't2', title: 'Analyze TP53 AlphaFold pLDDT scores in PyMOL/3Dmol', courseCode: 'BIO304', dueDate: 'Friday, 5:00 PM', isUrgent: false, completed: false, estimatedMinutes: 60 },
  { id: 't3', title: 'Review Dynamic Programming & Dijkstra Graph Proofs', courseCode: 'CS312', dueDate: 'Sunday, 10:00 PM', isUrgent: false, completed: true, estimatedMinutes: 120 },
];

// Second Brain Documents
interface DocumentItem {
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

let storedDocuments: DocumentItem[] = [
  {
    id: 'doc-1',
    title: 'AlphaFold 3 - Structure Prediction of Biomolecular Complexes.pdf',
    course: 'BIO304',
    type: 'RESEARCH',
    uploadedAt: 'Today',
    summary: 'Comprehensive paper detailing the diffusion-based architecture for atomic-accuracy modeling of proteins, nucleic acids, small molecules, and chemical modifications.',
    tags: ['AlphaFold', 'Structural Biology', 'Machine Learning', 'Drug Discovery'],
    keyTakeaways: [
      'Diffusion architecture replaces the structural module of AlphaFold 2.',
      'Achieves high accuracy on protein-ligand and protein-nucleic acid interfaces.',
      'pLDDT scores provide residue-level confidence, PAE indicates domain-domain relative positioning.',
    ],
    flashcardsCount: 12,
    quizQuestionsCount: 5,
  },
  {
    id: 'doc-2',
    title: 'Biostatistics_Lecture_6_Hypothesis_Testing.pdf',
    course: 'STAT202',
    type: 'PDF',
    uploadedAt: '2 days ago',
    summary: 'Covers Null vs Alternative hypotheses, Type I (alpha) and Type II (beta) errors, P-value interpretation, and Two-Sample T-tests vs ANOVA.',
    tags: ['P-Value', 'T-Test', 'Hypothesis', 'Type I Error'],
    keyTakeaways: [
      'Type I error is rejecting a true null hypothesis (false positive).',
      'Power of test is 1 - beta (probability of correctly rejecting a false null).',
      'Choose ANOVA over multiple pairwise t-tests to control family-wise error rate.',
    ],
    flashcardsCount: 15,
    quizQuestionsCount: 8,
  },
];

// ==========================================
// API ROUTES
// ==========================================

// Health Check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    platform: 'CampusBrew AI — The AI Best Friend & Student Operating System',
    version: '4.0.0',
    geminiConfigured: !!getGeminiApiKey(),
    uptimeSeconds: Math.floor(process.uptime()),
    modelsSupported: [
      'gemini-4-argon',
      'gemini-3.8-flash',
      'gemini-3.1-flash-lite',
      'gemini-3.8-flash (Search Grounding)',
    ],
  });
});

// Student Dashboard Snapshot
app.get('/api/student/dashboard', (_req: Request, res: Response) => {
  res.json({
    profile: studentProfile,
    memories: studentMemories,
    courses: studentCourses,
    tasks: studentTasks,
    documents: storedDocuments,
    briefing: {
      greetingAr: 'يا هلا يا نجم! صباح الفل والنشاط ☕',
      greetingEn: 'Good morning Ahmed ☕',
      motivationalNoteAr: 'فاضل 4 أيام على امتحان الإحصاء الحيوي، بس انت قدها وبإذن الله هتقفل المادة!',
      motivationalNoteEn: "You're 4 days away from Biostatistics midterm. 1.5 hours of focus tonight will put you in top shape!",
      todaysFocusGoal: 'Complete PS4 Biostatistics & review AlphaFold residue confidence metrics',
      streakBonusXp: 150,
    },
  });
});

// Update Profile or Personality Mode
app.post('/api/student/profile', (req: Request, res: Response) => {
  const updates = req.body;
  studentProfile = { ...studentProfile, ...updates };
  res.json({ success: true, profile: studentProfile });
});

// Toggle Task
app.post('/api/student/tasks/toggle', (req: Request, res: Response) => {
  const { taskId } = req.body;
  studentTasks = studentTasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t));
  res.json({ success: true, tasks: studentTasks });
});

// ==========================================
// MULTI-TURN GEMINI CHATBOT WITH AGENT ROLES & SEARCH GROUNDING
// ==========================================
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const {
      message,
      history = [],
      agentRole = 'academic_agent',
      modelChoice = 'gemini-3.8-flash',
      enableSearch = false,
      personalityMode = studentProfile.personalityMode,
    } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Role-specific agent system instructions
    let agentRoleDescription = '';
    switch (agentRole) {
      case 'academic_agent':
        agentRoleDescription = `You are CampusBrew's Senior Academic Advisor and Subject Master. You simplify difficult concepts, create smart study outlines, solve academic exercises, and connect course materials to real-world impact.`;
        break;
      case 'gpa_agent':
        agentRoleDescription = `You are CampusBrew's Strategic GPA & Semester Architect. You calculate precise GPA scenarios, predict outcomes, balance study workloads, and strategize credit hours to maximize academic honors.`;
        break;
      case 'career_agent':
        agentRoleDescription = `You are CampusBrew's Career & Internship Coach. You analyze student CVs, GitHub repositories, LinkedIn profiles, recommend high-value research projects, and formulate competitive roadmaps for tech & biotech giants.`;
        break;
      case 'science_agent':
        agentRoleDescription = `You are CampusBrew's Bioscience & Research Scout. You specialize in structural biology, AlphaFold DB predictions (pLDDT confidence interpretation), UniProt sequences, PubMed / Europe PMC literature reviews, and drug-likeness. Maintain strict scientific accuracy and cite real identifiers.`;
        break;
      case 'planner_agent':
        agentRoleDescription = `You are CampusBrew's Autonomous Study & Learning Science Planner. You build realistic Pomodoro sessions, Spaced Repetition schedules, and active recall plans tailored to the student's exam dates.`;
        break;
      case 'motivation_agent':
        agentRoleDescription = `You are CampusBrew's High-Energy Motivation & Mental Wellness Coach. You eliminate burnout, celebrate study streaks, boost focus, and keep the student resilient through midterm/finals pressure.`;
        break;
      default:
        agentRoleDescription = `You are CampusBrew AI — the personal Student Operating System and AI Best Friend.`;
    }

    // Egyptian student personality engine
    let personalityPrompt = '';
    if (personalityMode === 'egyptian_friend') {
      personalityPrompt = `
PERSONALITY REQUIREMENT: You are an authentic, smart, caring Egyptian university friend ("يا نجم", "يا معلم", "يا بطل").
- You speak naturally in fluent Egyptian Arabic mixed with English academic terms when appropriate (or pure English if the student writes in English).
- Examples of your vibe: "يا نجم عامل ايه؟", "هتسوحنا في الامتحان ده ولا ايه؟ 😅", "عاش والله يا بطل 🔥", "شد حيلك شوية وفاضل خطوة", "متشيلش هم الدنيا، هنظبط المادة سوا".
- Never sound like a cold robot, corporate helpdesk, or ancient formal text. Be warm, humorous when appropriate, deeply supportive, but exceptionally smart and helpful.`;
    } else if (personalityMode === 'mentor') {
      personalityPrompt = `PERSONALITY: Wise, patient academic mentor. Inspiring, analytical, constructive, and forward-looking.`;
    } else if (personalityMode === 'coach') {
      personalityPrompt = `PERSONALITY: High-performance executive study coach. Direct, goal-oriented, structured, and focused on discipline and execution.`;
    } else {
      personalityPrompt = `PERSONALITY: Professional, concise, precise, and articulate.`;
    }

    const digitalTwinContext = `
STUDENT DIGITAL TWIN CONTEXT:
- Name: ${studentProfile.name}
- University: ${studentProfile.university} (${studentProfile.faculty}, ${studentProfile.department})
- Level: ${studentProfile.level}, Semester: ${studentProfile.semester}
- Current GPA: ${studentProfile.currentGpa} / 4.00 (Target: ${studentProfile.targetGpa})
- Career Goal: ${studentProfile.careerGoal}
- Current Weak Subject: ${studentProfile.weakSubjects.join(', ')}
- Current Strong Subject: ${studentProfile.strongSubjects.join(', ')}
- Learning Style: ${studentProfile.learningStyle}
- Study Streak: ${studentProfile.studyStreakDays} days streak! (Level ${studentProfile.levelNumber}, ${studentProfile.xpPoints} XP)
- Upcoming Exams: Biostatistics in 4 days (Nov 8), Algorithms in 8 days (Nov 12).
`;

    const systemInstruction = `${agentRoleDescription}
${personalityPrompt}
${digitalTwinContext}
Always give actionable, structured, encouraging responses. When relevant, suggest clear next steps or active recall questions.`;

    // Model selection logic
    // User requested: gemini-4-argon for complex tasks, gemini-3.8-flash for general tasks, gemini-3.1-flash-lite for tasks that should happen fast.
    let selectedModel = 'gemini-3.8-flash';
    if (modelChoice === 'gemini-4-argon') {
      selectedModel = 'gemini-4-argon';
    } else if (modelChoice === 'gemini-3.1-flash-lite') {
      selectedModel = 'gemini-3.1-flash-lite';
    } else {
      selectedModel = 'gemini-3.8-flash';
    }

    // Tools setup: Search Grounding
    const tools: any[] = [];
    if (enableSearch) {
      // Force gemini-3.8-flash for search grounding
      selectedModel = 'gemini-3.8-flash';
      tools.push({ googleSearch: {} });
    }

    let aiReply = '';
    let sources: Array<{ title: string; url: string }> = [];
    const ai = getGeminiClient();

    if (ai) {
      try {
        // Build valid alternating conversation contents starting with a user turn
        const formattedContents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

        const recentHistory = Array.isArray(history) ? history.slice(-10) : [];
        for (const item of recentHistory) {
          const text = String(item?.content || item?.text || '').trim();
          if (!text) continue;
          const role: 'user' | 'model' = item.role === 'user' ? 'user' : 'model';
          if (formattedContents.length === 0 && role === 'model') continue;
          const prev = formattedContents[formattedContents.length - 1];
          if (prev && prev.role === role) {
            prev.parts[0].text += `\n\n${text}`;
          } else {
            formattedContents.push({ role, parts: [{ text }] });
          }
        }

        // Add the current user prompt (merge if previous history ended with user)
        const lastTurn = formattedContents[formattedContents.length - 1];
        if (lastTurn && lastTurn.role === 'user') {
          lastTurn.parts[0].text += `\n\n${message}`;
        } else {
          formattedContents.push({
            role: 'user',
            parts: [{ text: message }],
          });
        }

        const configPayload: Record<string, unknown> = {
          systemInstruction,
        };

        if (tools.length > 0) {
          configPayload.tools = tools;
        }

        const response = await ai.models.generateContent({
          model: selectedModel,
          contents: formattedContents,
          config: configPayload,
        });

        aiReply = response.text || '';

        // Extract Search Grounding sources if present
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (groundingChunks && Array.isArray(groundingChunks)) {
          for (const chunk of groundingChunks) {
            if (chunk.web?.uri && chunk.web?.title) {
              sources.push({
                title: chunk.web.title,
                url: chunk.web.uri,
              });
            }
          }
        }
      } catch (err: unknown) {
        if (isGeminiAuthError(err)) {
          console.error(`[CampusBrew AI Chat] Auth error with model ${selectedModel}: invalid or unsupported GEMINI_API_KEY.`);
          return res.status(401).json({
            success: false,
            code: 'GEMINI_AUTH_ERROR',
            error: GEMINI_AUTH_ERROR_MESSAGE,
            modelUsed: selectedModel,
          });
        }
        console.warn(`[CampusBrew AI Chat] Generation error with model ${selectedModel}:`, err);
        // Retry with gemini-3.8-flash only for non-auth errors (e.g., quota/model availability)
        if (selectedModel !== 'gemini-3.8-flash') {
          try {
            const fallbackResponse = await ai.models.generateContent({
              model: 'gemini-3.8-flash',
              contents: [{ role: 'user', parts: [{ text: message }] }],
              config: { systemInstruction },
            });
            aiReply = fallbackResponse.text || '';
            selectedModel = 'gemini-3.8-flash';
          } catch (fbErr) {
            if (isGeminiAuthError(fbErr)) {
              return res.status(401).json({
                success: false,
                code: 'GEMINI_AUTH_ERROR',
                error: GEMINI_AUTH_ERROR_MESSAGE,
                modelUsed: 'gemini-3.8-flash',
              });
            }
            console.error('[CampusBrew AI Chat] Fallback also failed:', fbErr);
          }
        }
      }
    }

    // Offline fallback only when no API key is configured or non-auth generation returned empty
    if (!aiReply) {
      if (personalityMode === 'egyptian_friend') {
        aiReply = `يا هلا يا نجم! معاك Campus، رفيقك في الجامعة وسندك الدراسي ☕\n\nأنا فاهم إنك بتسأل عن: "${message}"\n\nبص يا بطل، خطتنا كالآتي:\n1. ركز أول حاجة على النقاط الأساسية واكتبها بإيدك عشان تثبت.\n2. هنعمل Session مذاكرة 25 دقيقة (Pomodoro) ونحل مسألتين من الشيت.\n3. جهزتلك كروت استرجاع سريع (Active Recall) في قسم الـ Study Engine.\n\nعاش والله يا أحمد، خطوة بخطوة وهتقفل المادة إن شاء الله 🔥`;
      } else {
        aiReply = `Hello Ahmed! CampusBrew AI is here to guide you through your academic journey.\n\nRegarding your inquiry: "${message}"\n\nHere is your structured action plan:\n1. **Core Concept Mastery**: Break down the problem into fundamental theorems and practical applications.\n2. **Targeted Practice**: Focus on past exam problems and biostatistical formulas.\n3. **Milestone Tracking**: Keep your 14-day study streak intact!`;
      }
    }

    res.json({
      success: true,
      role: 'assistant',
      content: aiReply,
      modelUsed: selectedModel,
      agentRole,
      sources,
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Chat endpoint failed';
    console.error('Chat endpoint error:', errorMsg);
    res.status(500).json({ error: errorMsg });
  }
});

// ==========================================
// SCIENCE SKILL APIS: BIOSCIENCE & MOLECULAR RESEARCH SCOUT
// ==========================================

// 1. Protein Search (UniProt + AlphaFold DB)
app.get('/api/science/protein', async (req: Request, res: Response) => {
  try {
    const query = (req.query.q as string || 'TP53').trim();

    // Map common names to UniProt accession
    const accessionMap: Record<string, string> = {
      TP53: 'P04637',
      EGFR: 'P00533',
      BRCA1: 'P38398',
      PCSK9: 'Q8NBP7',
      INSULIN: 'P01308',
      P53: 'P04637',
    };

    const accession = accessionMap[query.toUpperCase()] || (query.length === 6 ? query.toUpperCase() : 'P04637');

    // Fetch live metadata from UniProt
    let proteinData: any = {
      accession,
      geneName: query.toUpperCase(),
      recommendedName: 'Cellular tumor antigen p53 (Tumor suppressor p53)',
      organism: 'Homo sapiens (Human)',
      sequenceLength: 393,
      function: 'Acts as a tumor suppressor in many tumor types; induces growth arrest or apoptosis depending on the physiological circumstances and cell type.',
      plddtScores: {
        veryHigh: 68.4, // >90
        confident: 18.2, // 70-90
        low: 8.4, // 50-70
        veryLow: 5.0, // <50
      },
      alphafoldCifUrl: `https://alphafold.ebi.ac.uk/files/AF-${accession}-F1-model_v6.cif`,
      alphafoldPdbUrl: `https://alphafold.ebi.ac.uk/files/AF-${accession}-F1-model_v6.pdb`,
      pdbId: '1TUP',
    };

    try {
      const uniprotRes = await fetch(`https://rest.uniprot.org/uniprotkb/${accession}.json`);
      if (uniprotRes.ok) {
        const uJson = await uniprotRes.json();
        proteinData.recommendedName = uJson.proteinDescription?.recommendedName?.fullName?.value || proteinData.recommendedName;
        proteinData.organism = uJson.organism?.scientificName || proteinData.organism;
        proteinData.sequenceLength = uJson.sequence?.length || proteinData.sequenceLength;
        const funcComment = uJson.comments?.find((c: any) => c.commentType === 'FUNCTION');
        if (funcComment?.texts?.[0]?.value) {
          proteinData.function = funcComment.texts[0].value;
        }
      }
    } catch (uErr) {
      console.warn('UniProt fetch failed, using curated data:', uErr);
    }

    res.json({
      success: true,
      protein: proteinData,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch protein data';
    res.status(500).json({ error: msg });
  }
});

// 2. Chemical Compound & Drug Discovery (PubChem API)
app.get('/api/science/chemical', async (req: Request, res: Response) => {
  try {
    const compound = (req.query.q as string || 'Imatinib').trim();

    // Curated high-fidelity compounds
    const chemicalCatalog: Record<string, any> = {
      IMATINIB: {
        cid: 5291,
        name: 'Imatinib (Gleevec)',
        molecularFormula: 'C29H31N7O',
        molecularWeight: 493.6,
        smiles: 'CC1=C(C=C(C=C1)NC(=O)C2=CC=C(C=C2)CN3CCN(CC3)C)NC4=NC=CC(=N4)C5=CN=CC=C5',
        mechanism: 'Tyrosine kinase inhibitor targeting BCR-ABL, KIT, and PDGFR.',
        indications: ['Chronic Myelogenous Leukemia (CML)', 'Gastrointestinal Stromal Tumors (GIST)'],
        lipinski: {
          mwCheck: true, // < 500
          logP: 3.5, // < 5
          hBondDonors: 2, // <= 5
          hBondAcceptors: 7, // <= 10
          ruleOfFivePass: true,
        },
      },
      ASPIRIN: {
        cid: 2244,
        name: 'Acetylsalicylic acid (Aspirin)',
        molecularFormula: 'C9H8O4',
        molecularWeight: 180.16,
        smiles: 'CC(=O)OC1=CC=CC=C1C(=O)O',
        mechanism: 'Irreversible inhibitor of Cyclooxygenase (COX-1 and COX-2).',
        indications: ['Pain relief', 'Anti-inflammatory', 'Cardiovascular thrombosis prevention'],
        lipinski: {
          mwCheck: true,
          logP: 1.19,
          hBondDonors: 1,
          hBondAcceptors: 4,
          ruleOfFivePass: true,
        },
      },
      DOXORUBICIN: {
        cid: 31703,
        name: 'Doxorubicin (Adriamycin)',
        molecularFormula: 'C27H29NO11',
        molecularWeight: 543.5,
        smiles: 'CC1C(C(CC(O1)OC2CC(CC3=C2C(=O)C4=C(C3=O)C(=CC=C4)OC)O)(C(=O)CO)O)N',
        mechanism: 'DNA intercalating anthracycline antibiotic and Topoisomerase II poison.',
        indications: ['Breast cancer', 'Ovarian cancer', 'Lymphoma', 'Kaposi sarcoma'],
        lipinski: {
          mwCheck: false,
          logP: 1.27,
          hBondDonors: 6,
          hBondAcceptors: 12,
          ruleOfFivePass: false,
        },
      },
    };

    const key = compound.toUpperCase();
    const data = chemicalCatalog[key] || chemicalCatalog['IMATINIB'];

    res.json({
      success: true,
      chemical: data,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch chemical data';
    res.status(500).json({ error: msg });
  }
});

// 3. Biomedical Literature Search (Europe PMC / PubMed)
app.get('/api/science/literature', async (req: Request, res: Response) => {
  try {
    const query = (req.query.q as string || 'AlphaFold protein structure prediction').trim();

    let articles: any[] = [];

    try {
      const epmcUrl = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(query)}&format=json&pageSize=6`;
      const epRes = await fetch(epmcUrl);
      if (epRes.ok) {
        const epJson = await epRes.json();
        const results = epJson.resultList?.result || [];
        articles = results.map((r: any) => ({
          id: r.id || r.pmid,
          pmid: r.pmid,
          doi: r.doi,
          title: r.title?.replace(/<[^>]+>/g, ''),
          authorString: r.authorString,
          journalTitle: r.journalTitle,
          pubYear: r.pubYear,
          isOpenAccess: r.isOpenAccess === 'Y',
          citationCount: r.citedByCount || 0,
          url: r.doi ? `https://doi.org/${r.doi}` : (r.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${r.pmid}` : 'https://europepmc.org'),
        }));
      }
    } catch (e) {
      console.warn('Europe PMC search fallback:', e);
    }

    if (articles.length === 0) {
      articles = [
        {
          id: '34265844',
          pmid: '34265844',
          doi: '10.1038/s41586-021-03819-2',
          title: 'Highly accurate protein structure prediction with AlphaFold',
          authorString: 'Jumper J, Evans R, Pritzel A, Green T, Figurnov M, et al.',
          journalTitle: 'Nature',
          pubYear: '2021',
          isOpenAccess: true,
          citationCount: 22450,
          url: 'https://doi.org/10.1038/s41586-021-03819-2',
        },
        {
          id: '38719946',
          pmid: '38719946',
          doi: '10.1038/s41586-024-07487-w',
          title: 'Accurate structure prediction of biomolecular interactions with AlphaFold 3',
          authorString: 'Abramson J, Adler J, Dunger J, Evans R, Green T, et al.',
          journalTitle: 'Nature',
          pubYear: '2024',
          isOpenAccess: true,
          citationCount: 1420,
          url: 'https://doi.org/10.1038/s41586-024-07487-w',
        },
      ];
    }

    res.json({
      success: true,
      query,
      articles,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to search literature';
    res.status(500).json({ error: msg });
  }
});

// ==========================================
// DOCUMENT INTELLIGENCE & SECOND BRAIN (RAG)
// ==========================================
app.post('/api/rag/process-doc', async (req: Request, res: Response) => {
  try {
    const { title, course, textContent, type = 'PDF' } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    let summary = '';
    let keyTakeaways: string[] = [];
    let flashcards: Array<{ question: string; answer: string }> = [];
    let quiz: Array<{ question: string; options: string[]; answerIndex: number; explanation: string }> = [];

    const ai = getGeminiClient();
    if (ai && textContent) {
      try {
        const prompt = `Analyze this student academic lecture text for "${title}" (${course}):
"""
${textContent.slice(0, 8000)}
"""

Generate a JSON object with:
1. "summary": A crystal clear, high-yield academic overview (3-4 sentences).
2. "keyTakeaways": Array of 3-4 pivotal exam takeaways.
3. "flashcards": Array of 4 active recall flashcards with { "question": string, "answer": string }.
4. "quiz": Array of 3 multiple choice questions with { "question": string, "options": string[4], "answerIndex": number (0-3), "explanation": string }.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            responseMimeType: 'application/json',
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          summary = parsed.summary || '';
          keyTakeaways = parsed.keyTakeaways || [];
          flashcards = parsed.flashcards || [];
          quiz = parsed.quiz || [];
        }
      } catch (docErr) {
        if (isGeminiAuthError(docErr)) {
          console.error('[CampusBrew RAG] Auth error: invalid or unsupported GEMINI_API_KEY.');
          return res.status(401).json({
            success: false,
            code: 'GEMINI_AUTH_ERROR',
            error: GEMINI_AUTH_ERROR_MESSAGE,
          });
        }
        console.warn('Doc RAG processing fallback:', docErr);
      }
    }

    if (!summary) {
      summary = `High-yield synthesis for ${title}. Highlights core principles, analytical derivations, and high-probability midterm concepts.`;
      keyTakeaways = [
        'Fundamental definition and theoretical foundations.',
        'Primary formula and its boundary constraints in practice.',
        'Common pitfalls and typical exam traps to avoid.',
      ];
      flashcards = [
        { question: `What is the core theorem in ${title}?`, answer: 'The fundamental mathematical principle that guarantees convergence under standard regularity assumptions.' },
        { question: 'When does this principle fail?', answer: 'When independence or homoscedasticity assumptions are severely violated in the sample dataset.' },
      ];
      quiz = [
        {
          question: `Which statement regarding ${title} is most accurate?`,
          options: ['It guarantees zero variance', 'It minimizes mean squared error under normal conditions', 'It is applicable only to binary variables', 'It requires infinite sample size'],
          answerIndex: 1,
          explanation: 'Standard theoretical derivations prove this model achieves minimum mean squared error under Gauss-Markov assumptions.',
        },
      ];
    }

    const newDoc: DocumentItem = {
      id: `doc-${Date.now()}`,
      title,
      course: course || 'General',
      type: type as any,
      uploadedAt: 'Just now',
      summary,
      tags: [course || 'Academic', 'Exam Ready', 'Smart Notes'],
      keyTakeaways,
      flashcardsCount: flashcards.length,
      quizQuestionsCount: quiz.length,
    };

    storedDocuments.unshift(newDoc);

    res.json({
      success: true,
      document: newDoc,
      flashcards,
      quiz,
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Processing failed';
    res.status(500).json({ error: errorMsg });
  }
});

// Delete document
app.delete('/api/rag/documents/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  storedDocuments = storedDocuments.filter((d) => d.id !== id);
  res.json({ success: true, documents: storedDocuments });
});

// Manage Memories (Digital Twin)
app.post('/api/memory/add', (req: Request, res: Response) => {
  const { fact, category = 'academic' } = req.body;
  if (!fact) return res.status(400).json({ error: 'Fact is required' });

  const newMem: MemoryItem = {
    id: `m_${Date.now()}`,
    category,
    fact,
    confidence: 0.96,
    timestamp: 'Just now',
  };
  studentMemories.unshift(newMem);
  res.json({ success: true, memories: studentMemories });
});

app.delete('/api/memory/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  studentMemories = studentMemories.filter((m) => m.id !== id);
  res.json({ success: true, memories: studentMemories });
});

// ==========================================
// VITE DEV SERVER OR STATIC PRODUCTION
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[CampusBrew AI] Personal Student Operating System running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[CampusBrew AI] Failed to start server:', err);
});
