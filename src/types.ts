export interface User {
  id: number;
  name: string;
  email: string;
  targetRole?: string;
  bio?: string;
  createdAt?: string;
}

export interface Answer {
  id: number;
  questionId: number;
  answerText: string;
  correctness: number;
  technicalDepth: number;
  relevance: number;
  communication: number;
  overallScore: number;
  strengths: string[];
  missingConcepts: string[];
  incorrectPoints?: string[];
  modelAnswer?: string;
  feedback: string;
  followUpQuestion?: string;
  submittedAt: string;
  learningGuide?: LearningGuide;
}

export interface LearningGuide {
  conceptExplanation: string;
  perfectAnswer: string;
  exampleCode?: string;
  exampleExplanation?: string;
  keyPoints: string[];
  candidateAnswer?: string;
  whatYouGotRight?: string[];
  whatYouMissed?: string[];
  betterInterviewAnswer?: string;
}

export interface Question {
  id: number;
  interviewId: number;
  questionText: string;
  topic: string;
  difficulty: string;
  questionNumber: number;
  answer?: Answer;
}

export interface Interview {
  id: number;
  userId: number;
  role: string;
  interviewType: string;
  difficulty: string;
  currentDifficulty: string;
  totalQuestions: number;
  score: number;
  startedAt: string;
  completedAt?: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  questions: Question[];
  askedQuestions?: string[];
  categoryScores?: {
    technicalKnowledge: number;
    problemSolving: number;
    communication: number;
    technicalDepth: number;
  };
  strengths?: string[];
  areasToImprove?: string[];
  recommendedTopics?: string[];
  aiSummary?: string;
}

export interface PerformanceData {
  interviewsCompleted: number;
  averageScore: number;
  bestScore: number;
  questionsAnswered: number;
  averageTechnicalScore: number;
  averageCommunicationScore: number;
  averageProblemSolvingScore: number;
  averageTechnicalDepthScore: number;
  scoreOverTime: Array<{
    date: string;
    score: number;
    role: string;
    difficulty: string;
  }>;
  topicPerformance: Array<{
    topic: string;
    score: number;
    questions: number;
  }>;
}
