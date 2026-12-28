export type RouteKey =
  | 'landing'
  | 'home'
  | 'explore'
  | 'studio'
  | 'academy'
  | 'challenges'
  | 'projects'
  | 'community'
  | 'collaboration'
  | 'marketplace'
  | 'messages'
  | 'notifications'
  | 'profile'
  | 'settings'
  | 'admin';

export type SupportedLanguage =
  | 'html'
  | 'css'
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'c'
  | 'cpp';

export type PostCategory =
  | 'Programming'
  | 'Music'
  | 'Artwork'
  | 'Photography'
  | 'Video'
  | 'Tutorial'
  | 'Ideas';

export type RepoCategory =
  | 'Websites'
  | 'Games'
  | 'Applications'
  | 'AI Projects'
  | 'Programming Tools'
  | 'Open Source'
  | 'Educational Projects';

export type MarketplaceCategory =
  | 'Web Development'
  | 'Graphic Design'
  | 'Music Production'
  | 'Video Editing'
  | 'Photography'
  | 'Digital Art'
  | 'Animation';

export interface CreatorProfile {
  uid: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  country: string;
  skills: string[];
  socialLinks: Record<string, string>;
  portfolioLayout: 'grid' | 'editorial' | 'compact';
  followersCount: number;
  followingCount: number;
  projectsCount: number;
  challengePoints: number;
  level: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudioFile {
  id: string;
  ownerId?: string;
  projectId?: string;
  path: string;
  name: string;
  kind: 'file' | 'folder';
  language: string;
  content: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudioProject {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  language: SupportedLanguage;
  folder: string;
  visibility: 'public' | 'private';
  isPublished: boolean;
  starsCount: number;
  forksCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RepositoryItem {
  id: string;
  ownerId: string;
  ownerUsername: string;
  name: string;
  description: string;
  language: string;
  category: RepoCategory;
  visibility: 'public' | 'private';
  readme: string;
  starsCount: number;
  forksCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PostItem {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  category: PostCategory;
  content: string;
  mediaUrl: string;
  mediaType: 'none' | 'image' | 'audio' | 'video' | 'link';
  hashtags: string[];
  likesCount: number;
  commentsCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommentItem {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  text: string;
  createdAt?: unknown;
}

export interface MarketplaceListing {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerUsername: string;
  title: string;
  description: string;
  category: MarketplaceCategory;
  skills: string[];
  portfolioUrl: string;
  imageUrl: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CollaborationRequest {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  category: 'Programming' | 'Music' | 'Design' | 'Art' | 'Video';
  title: string;
  description: string;
  status: 'open' | 'accepted' | 'declined';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  actorId?: string;
  type: 'follow' | 'like' | 'comment' | 'invitation' | 'collaboration' | 'message' | 'achievement' | 'challenge';
  title: string;
  body: string;
  isRead: boolean;
  createdAt?: unknown;
}

export interface ConversationItem {
  id: string;
  participantIds: string[];
  lastMessage: string;
  lastSenderId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MessageItem {
  id: string;
  senderId: string;
  conversationId: string;
  text: string;
  createdAt?: unknown;
}

export interface ModerationReport {
  id: string;
  reporterId: string;
  targetType: 'post' | 'project' | 'repository' | 'listing' | 'user' | 'message';
  targetId: string;
  reason: string;
  details: string;
  status: 'open' | 'reviewed' | 'resolved' | 'dismissed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LessonDef {
  id: string;
  title: string;
  durationMin: number;
  summary: string;
  body: string[];
  starterCode: string;
  language: SupportedLanguage;
  exercisePrompt: string;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
  };
}

export interface CourseDef {
  id: string;
  title: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  lessons: LessonDef[];
}

export interface ChallengeDef {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  language: 'javascript' | 'typescript' | 'python' | 'c' | 'cpp';
  points: number;
  description: string;
  exampleInput: string;
  expectedOutput: string;
  starterCode: string;
  testCases: { input: string; expectedOutput: string }[];
}

export interface ExecutionCapabilities {
  browserPreview: boolean;
  isolatedRunnerConfigured: boolean;
  debuggerConfigured: boolean;
  supportedLanguages: SupportedLanguage[];
  runnerProtocol: string;
}

/* ==================== CREATORSPACE ACADEMY TYPES ==================== */

export type AcademyTrackCategory =
  | 'Beginner'
  | 'Intermediate'
  | 'Web Development'
  | 'Advanced Topics';

export type AcademyLevel =
  | 'Beginner'
  | 'Elementary'
  | 'Intermediate'
  | 'Advanced'
  | 'Expert';

export type AcademyFormat =
  | 'Interactive Lesson'
  | 'Guided Guide'
  | 'Project Lab'
  | 'Architecture Reference';

export type ExerciseType =
  | 'mcq'
  | 'find_error'
  | 'predict_output'
  | 'fill_blank'
  | 'write_code'
  | 'match_terms'
  | 'debug_program'
  | 'mini_project';

export interface AcademyTerm {
  term: string;
  definition: string;
}

export interface AcademyCodeWalkthroughStep {
  lineLabel: string;
  explanation: string;
}

export interface AcademyCodeExample {
  title: string;
  language: string;
  code: string;
  output?: string;
  walkthrough: AcademyCodeWalkthroughStep[];
}

export interface AcademyExerciseOption {
  label: string;
  whyWrong?: string;
}

export interface AcademyMatchPair {
  term: string;
  definition: string;
}

export interface AcademyExercise {
  id: string;
  type: ExerciseType;
  prompt: string;
  codeSnippet?: string;
  options?: AcademyExerciseOption[];
  correctIndex?: number;
  expectedText?: string;
  acceptablePatterns?: string[];
  matchPairs?: AcademyMatchPair[];
  starterCode?: string;
  solutionCode?: string;
  hint?: string;
  explanation: string;
}

export type AcademyDiagramKey =
  | 'event-loop'
  | 'dom-tree'
  | 'memory-stack-heap'
  | 'http-cycle'
  | 'array-methods'
  | 'scope-chain'
  | 'git-workflow'
  | 'relational-schema'
  | 'ml-pipeline'
  | 'react-lifecycle'
  | 'none';

export interface AcademyLesson {
  id: string;
  title: string;
  level: AcademyLevel;
  durationMin: number;
  publishedAt: string;
  environmentNote?: string;
  intro: string;
  explanation: string[];
  terminology: AcademyTerm[];
  realWorldExamples: string[];
  codeExample: AcademyCodeExample;
  commonMistakes: string[];
  diagram?: AcademyDiagramKey;
  editorLanguage: SupportedLanguage | 'sql' | 'java' | 'csharp' | 'php' | 'kotlin' | 'swift' | 'go' | 'rust' | 'markdown' | 'shell' | 'json';
  runnableInBrowser: boolean;
  starterCode: string;
  solutionCode: string;
  exercises: AcademyExercise[];
  knowledgeCheck: {
    question: string;
    options: AcademyExerciseOption[];
    correctIndex: number;
    explanation: string;
  };
  summary: string[];
}

export interface AcademyModule {
  id: string;
  number: number;
  title: string;
  level: AcademyLevel;
  description: string;
  lessons: AcademyLesson[];
}

export interface AcademyCourse {
  id: string;
  slug: string;
  title: string;
  languageLabel: string;
  versionNote: string;
  category: AcademyTrackCategory;
  difficulty: AcademyLevel;
  format: AcademyFormat;
  description: string;
  instructorName: string;
  instructorRole: string;
  popularityRank: number;
  publishedAt: string;
  prerequisites: string[];
  outcomes: string[];
  modules: AcademyModule[];
  isFlagship?: boolean;
  isCommunityCourse?: boolean;
}

export interface AcademyProjectDef {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  primaryLanguage: string;
  estimatedHours: number;
  description: string;
  requiredSkills: string[];
  steps: string[];
  starterCode: string;
  editorLanguage: SupportedLanguage | 'sql' | 'json';
  runnableInBrowser: boolean;
  checklist: string[];
  finalChallenge: string;
}

export interface AcademyProgressRecord {
  userId: string;
  courseId: string;
  completedLessonIds: string[];
  completedModuleIds?: string[];
  quizScores?: Record<string, number>;
  exerciseResults?: Record<string, boolean>;
  learningMinutes?: number;
  lastLessonId?: string;
  bestScore?: number;
  assessmentPassed?: boolean;
  updatedAt?: unknown;
}

export interface AcademyStatsRecord {
  userId: string;
  dailyGoalMinutes: number;
  streakDays: number;
  lastActiveDate: string;
  totalMinutes: number;
  totalExercisesCompleted: number;
  todayMinutes: number;
  level: AcademyLevel;
  visitedCourseIds?: string[];
  updatedAt?: unknown;
}

export interface CertificateRecord {
  id: string;
  userId: string;
  recipientName: string;
  courseId: string;
  courseTitle: string;
  languageLabel: string;
  scorePercent: number;
  lessonsCompleted: number;
  issuedDateIso: string;
  createdAt?: unknown;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  criteriaLabel: string;
}

export interface AcademyDiscussionPost {
  id: string;
  courseId: string;
  languageLabel: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  kind: 'question' | 'snippet' | 'project' | 'lesson';
  title: string;
  body: string;
  codeSnippet: string;
  lessonRef?: string;
  repliesCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InstructorCourseRecord {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  languageLabel: string;
  category: AcademyTrackCategory;
  difficulty: AcademyLevel;
  description: string;
  modules: Array<{
    id: string;
    title: string;
    level: AcademyLevel;
    lessons: Array<{
      id: string;
      title: string;
      durationMin: number;
      summary: string;
      codeExample: string;
      quizQuestion: string;
      quizOptions: string[];
      correctIndex: number;
    }>;
  }>;
  status: 'draft' | 'pending_review' | 'published' | 'rejected';
  reviewerNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CourseReviewRecord {
  id: string;
  courseId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt?: unknown;
}

export interface AcademyProjectProgressRecord {
  userId: string;
  projectId: string;
  completedChecklist: string[];
  savedCode: string;
  completed: boolean;
  updatedAt?: unknown;
}

