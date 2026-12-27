export type ViewId =
  | 'landing'
  | 'dashboard'
  | 'main-courses'
  | 'learning-paths'
  | 'learning-hub'
  | 'external-courses'
  | 'practice-center'
  | 'projects'
  | 'mcq-arena'
  | 'challenges'
  | 'leaderboard'
  | 'ai-mentor'
  | 'messages'
  | 'parties'
  | 'voice-room'
  | 'code-coins'
  | 'store'
  | 'achievements'
  | 'profile'
  | 'progress'
  | 'settings';

export interface NavItem {
  id: ViewId;
  label: string;
  icon: string;
  badgeKey?: 'challenges' | 'messages';
  live?: boolean;
}

export interface NavGroup {
  id: string;
  label: string;
  sectionTag: string;
  icon: string;
  items: NavItem[];
}

export interface UserProfile {
  name: string;
  handle: string;
  initials: string;
  title: string;
  bio: string;
  level: number;
  levelProgress: number;
  streakDays: number;
  hoursTotal: number;
  hoursThisWeek: number;
  coursesInProgress: number;
  coursesCompleted: number;
  seasonXp: number;
  lifetimeXp: number;
  coins: number;
  lifetimeCoins: number;
  rank: number;
  reputation: number;
  verifiedStacks: string[];
  dailyClaimedDate: string | null;
  arenaRating: number;
  accuracyPct: number;
  topicsMastered: number;
}

export interface IdeTestCase {
  id: string;
  name: string;
  status: 'READY' | 'PASS' | 'FAIL';
  detail: string;
}

export interface IdeSubmission {
  id: string;
  timestamp: string;
  passed: number;
  total: number;
  runtime: string;
  status: 'ACCEPTED' | 'PARTIAL';
}

export interface IdeProblem {
  id: string;
  title: string;
  stack: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  xpReward: number;
  coinReward: number;
  fileName: string;
  languageLabel: string;
  prompt: string;
  requirements: string[];
  exampleTrace: string[];
  hints: { title: string; body: string }[];
  starterCode: string;
  defaultTests: IdeTestCase[];
  submissions: IdeSubmission[];
  solved: boolean;
}

export interface ChallengeItem {
  id: string;
  title: string;
  category: 'CONTEST' | 'SPEEDRUN' | 'ARCHIVE';
  meta: string;
  description: string;
  xpReward: number;
  coinReward: number;
  participants: number;
  difficulty: 'MEDIUM' | 'HARD';
  ctaLabel: string;
  problemId: string;
  featured?: boolean;
  joined?: boolean;
}

export interface ProjectWorkspace {
  id: string;
  title: string;
  stack: string;
  status: 'CI PASSING' | 'IN REVIEW' | '92% SCORE' | 'IN PROGRESS';
  description: string;
  milestoneLabel: string;
  progress: number;
  ctaLabel: string;
  repoSlug: string;
  submitted?: boolean;
}

export interface McqQuestion {
  id: string;
  topic: string;
  title: string;
  code: string;
  prompt: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  xp: number;
  coins: number;
}

export interface LeaderboardEntry {
  rank: number;
  handle: string;
  name: string;
  division: 'Grandmaster' | 'Platinum' | 'Gold';
  stack: string;
  streak: number;
  xp: number;
  wins: number;
  isYou?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: string;
  initials: string;
  timestamp: string;
  text: string;
  isYou?: boolean;
}

export interface ChatThread {
  id: string;
  title: string;
  subtitle: string;
  type: 'party' | 'direct';
  unread: number;
  onlineCount?: number;
  messages: ChatMessage[];
}

export interface PartySquad {
  id: string;
  name: string;
  status: 'YOUR SQUAD' | 'RECRUITING';
  membersCurrent: number;
  membersMax: number;
  description: string;
  stack: string;
  joined: boolean;
  requested: boolean;
  xpBonus: string;
}

export interface VoiceParticipant {
  id: string;
  handle: string;
  initials: string;
  role: 'Speaking' | 'Listening' | 'Muted';
  isYou?: boolean;
}

export interface LedgerEntry {
  id: string;
  title: string;
  timestamp: string;
  amount: number;
}

export interface StoreItem {
  id: string;
  title: string;
  category: 'Compute' | 'Hardware' | 'Cosmetics';
  icon: string;
  cost: number;
  desc: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
  progressCurrent: number;
  progressTarget: number;
  icon: string;
  category: 'Streaks' | 'Systems' | 'Community' | 'Arena';
}

export interface CourseItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  progress: number;
  nextLesson: number;
  ctaLabel: string;
}

export interface GoalItem {
  id: string;
  title: string;
  statusLabel: string;
  completed: boolean;
  accent?: 'primary' | 'highlight';
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  targetView: ViewId;
}

export interface UserSettings {
  vimKeybindings: boolean;
  fontLigatures: boolean;
  autoSyncScratchpad: boolean;
  publicLeaderboardRank: boolean;
  twoFactorEnabled: boolean;
  weeklyDigestEmail: boolean;
  compactSidebarDefault: boolean;
  soundEffects: boolean;
  editorTabSize: 2 | 4;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'gold' | 'success' | 'error';
}

export interface CatalogCourse {
  id: string;
  title: string;
  category: 'Frontend' | 'Systems' | 'Backend' | 'DSA' | 'DevOps';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  lessonsTotal: number;
  lessonsCompleted: number;
  durationHours: number;
  description: string;
  enrolled: boolean;
  xpReward: number;
}

export interface LearningPathStage {
  id: string;
  order: number;
  title: string;
  summary: string;
  duration: string;
  completed: boolean;
  targetView: ViewId;
  targetProblemId?: string;
}

export interface LearningPath {
  id: string;
  title: string;
  roleTag: string;
  description: string;
  totalHours: number;
  stages: LearningPathStage[];
}

export interface HubResource {
  id: string;
  title: string;
  category: 'Guides' | 'Cheatsheets' | 'System Design' | 'Debugging';
  readTime: string;
  summary: string;
  keyPoints: string[];
  codeSnippet: string;
  language: string;
  mentorPrompt: string;
}

export interface ExternalCourse {
  id: string;
  title: string;
  provider: string;
  topic: string;
  duration: string;
  url: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  notes: string;
}

export type MentorMode = 'general' | 'review' | 'architecture' | 'debug';

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  mode?: MentorMode;
}
