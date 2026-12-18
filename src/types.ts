export type ActivityIndex = 0 | 1 | 2 | 3;

export interface KnowledgeBox {
  id: string;
  label: string;
  title: string;
  content: string;
}

export interface KnowledgeSlide {
  id: string;
  title: string;
  summary: string;
  keyPoints: string[];
  example: string;
  knowledgeBoxes: KnowledgeBox[];
}

export interface PracticeQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface InteractiveLesson {
  id: string;
  title: string;
  subject: string;
  gradeLevel: string;
  duration: string;
  sourceName: string;
  createdAt: string;
  isAiGenerated?: boolean;
  verified?: boolean;
  objectives: string[];
  warmup: {
    hookTitle: string;
    scenario: string;
    question: string;
    pollOptions: string[];
    teacherTakeaway: string;
  };
  knowledge: {
    overview: string;
    slides: KnowledgeSlide[];
  };
  practice: {
    instructions: string;
    questions: PracticeQuestion[];
  };
  application: {
    taskTitle: string;
    scenario: string;
    deliverable: string;
    rubricChecklist: string[];
    reflectionPrompt: string;
  };
}

export interface SampleDocumentPreset {
  id: string;
  subject: string;
  gradeLevel: string;
  title: string;
  rawText: string;
  lesson: InteractiveLesson;
}
