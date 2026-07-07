/**
 * ScienceMUN Types Schema Definitions
 */

export type UserRole =
  | 'Administrator'
  | 'Executive Board Member'
  | 'Delegate'
  | 'Faculty Advisor'
  | 'Club Board Member'
  | 'Moderator'
  | 'Registered User'
  | 'Guest Visitor';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  committeeId?: string; // assigned committee
  country?: string; // assigned country (for Delegates)
  portfolio?: string; // assigned portfolio/institution (for Delegates)
  badges: string[]; // earned badges
  certificatesCount: number;
  learningProgress: number; // overall percentage
  quizScoreSum: number; // accumulated score for leaderboard
  points: number; // overall platform score for rankings
  bio?: string;
  school?: string;
  verified: boolean;
  suspended: boolean;
  createdAt: string;
}

export interface CommitteeAnnouncements {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
  isPinned: boolean;
}

export interface CommitteeTimelineEvent {
  id: string;
  title: string;
  time: string;
  description: string;
}

export interface Committee {
  id: string;
  name: string;
  field: 'Physics' | 'Chemistry' | 'Biology' | 'Computer Science';
  code: string;
  description: string;
  chair: string; // Executive Board member name
  chairId?: string;
  eboard: string[]; // Executive Board member names
  status: 'active' | 'archived';
  speakingTimeLimit: number; // in seconds
  moderatedCaucusLimit: number; // in seconds
  rules: string[];
  announcements: CommitteeAnnouncements[];
  timeline: CommitteeTimelineEvent[];
}

export interface CommitteeSession {
  id: string;
  committeeId: string;
  title: string;
  scheduledAt: string;
  status: 'upcoming' | 'active' | 'completed';
  chairNotes?: string;
}

export interface GSLSpeaker {
  id: string; // matches UserProfile.id
  name: string;
  country: string;
  portfolio: string;
  speakingTimeLeft: number; // in seconds
}

export interface Amendment {
  id: string;
  proposedBy: string; // name
  proposedByCountry: string;
  content: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface Resolution {
  id: string;
  committeeId: string;
  title: string;
  sponsors: string[]; // delegate names
  cosponsors: string[]; // delegate names
  content: string;
  status: 'draft' | 'under_review' | 'approved' | 'rejected';
  amendments: Amendment[];
  versionHistory: string[]; // history of drafts
}

export interface VoteRecord {
  id: string;
  committeeId: string;
  targetId: string; // resolution or amendment ID
  targetTitle: string;
  type: 'resolution' | 'amendment';
  votes: { [userId: string]: 'yes' | 'no' | 'abstain' };
  quorumRequired: number;
  status: 'open' | 'closed';
  result?: 'passed' | 'failed';
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  committeeId: string;
  sessionId: string;
  timestamp: string;
  status: { [userId: string]: 'present' | 'present_and_voting' | 'absent' };
}

export interface ResearchPaper {
  id: string;
  title: string;
  authors: string[];
  abstract: string;
  category: 'Physics' | 'Chemistry' | 'Biology' | 'Computer Science' | 'General';
  committeeId?: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedBy: string; // user name
  submittedById: string; // user profile id
  tags: string[];
  doi?: string;
  citationsCount: number;
  citations: string[];
  pdfUrl?: string;
  ratingSum: number;
  ratingCount: number;
  createdAt: string;
}

export interface ForumReply {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  content: string;
  createdAt: string;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  category: 'Physics' | 'Chemistry' | 'Biology' | 'Computer Science' | 'General' | 'Announcements';
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  likes: number;
  likedBy: string[]; // userIds
  isLocked: boolean;
  isPinned: boolean;
  replies: ForumReply[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  senderAvatar?: string;
  receiverId?: string; // if PM
  committeeId?: string; // if committee chat
  content: string;
  fileName?: string;
  fileType?: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  content: string;
  isRead: boolean;
  type: 'announcement' | 'session' | 'grade' | 'research' | 'message' | 'badge' | 'vote' | 'system';
  timestamp: string;
}

export interface BlogComment {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  category: string;
  tags: string[];
  readingTime: number; // in mins
  likes: number;
  views: number;
  comments: BlogComment[];
  isFeatured: boolean;
  createdAt: string;
}

export interface LearningLesson {
  id: string;
  title: string;
  content: string;
  readingTime: number;
  videoUrl?: string;
}

export interface LearningCourse {
  id: string;
  title: string;
  description: string;
  category: 'Physics' | 'Chemistry' | 'Biology' | 'Computer Science';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  lessons: LearningLesson[];
  enrolledUserIds: string[];
  completedUserIds: string[];
}

export interface QuizQuestion {
  id: string;
  text: string;
  type: 'mcq' | 'tf' | 'blank' | 'short';
  options?: string[]; // only for mcq
  correctAnswer: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  courseId?: string;
  committeeId?: string;
  timeLimit: number; // in seconds
  questions: QuizQuestion[];
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface STEMExperiment {
  id: string;
  title: string;
  category: 'Physics' | 'Chemistry' | 'Biology' | 'Computer Science';
  safety: string[];
  materials: string[];
  objective: string;
  procedure: string[];
  observationTemplate: string;
  scientificExplanation: string;
  submittedBy?: string; // username
  isApproved: boolean;
  ratings: number[];
}

export interface ScienceProject {
  id: string;
  title: string;
  category: 'Physics' | 'Chemistry' | 'Biology' | 'Computer Science';
  abstract: string;
  teamMembers: string[];
  supervisor?: string;
  documentationUrl?: string;
  presentationUrl?: string;
  status: 'draft' | 'under_review' | 'approved' | 'rejected';
  score?: number;
  feedback?: string;
  submittedBy: string;
  submittedById: string;
  createdAt: string;
}

export interface AwardCertificate {
  id: string;
  userId: string;
  userName: string;
  title: string;
  type: 'Participation' | 'Best Delegate' | 'Best Research' | 'Best Project' | 'Outstanding Achievement';
  committeeName?: string;
  issuedAt: string;
  verificationCode: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface SystemSettings {
  maintenanceMode: boolean;
  registrationOpen: boolean;
  defaultSpeakingTime: number;
  fileSizeLimitMB: number;
  enableNotifications: boolean;
}
