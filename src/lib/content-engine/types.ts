import { ContentPlatform, ContentStatus } from '@prisma/client';

export type ContentTone = 'inspiring' | 'educational' | 'news-style';
export type TargetAudience = 'students' | 'public' | 'researchers';
export type TargetLanguage = 'en' | 'hi' | 'bn' | 'ta' | 'ml';
export type ContentLength = 'standard' | 'concise' | 'comprehensive' | 'short';
export type TargetLength = ContentLength;

export interface FactCheckClaim {
  claim: string;
  isSupported: boolean;
  confidence: number;
  sourceQuote?: string;
  notes?: string;
  // Convenience aliases for UI inspector
  claimText?: string;
  verifiedInSource?: boolean;
  sourceConfidence?: number;
  flagNotice?: string;
}

export interface PlatformDraftPayload {
  platform: ContentPlatform;
  title: string;
  content: string;
  thread?: string[]; // Specifically for Twitter/X threads
  hashtags?: string[];
  excerpt?: string;
  readingTimeMin?: number;
  factChecks: FactCheckClaim[];
  characterCount: number;
  characterLimit?: number;
}

export interface GenerationResult {
  sourceTitle: string;
  sourceType: 'DATASET' | 'EXPEDITION';
  sourceId: string;
  tone: ContentTone;
  audience: TargetAudience;
  language: TargetLanguage;
  drafts: Record<ContentPlatform, PlatformDraftPayload>;
  usedAiModel: string;
  isFallback: boolean;
}

export interface PublishResult {
  success: boolean;
  platform: ContentPlatform;
  externalId?: string;
  url?: string;
  message: string;
  simulated: boolean;
  timestamp: string;
}

export const PLATFORM_LIMITS: Record<ContentPlatform, number | undefined> = {
  TWITTER: 280,
  INSTAGRAM: 2200,
  LINKEDIN: 3000,
  FACEBOOK: 63206,
  BLOG: undefined,
  NEWSLETTER: undefined,
};

export const LANGUAGE_LABELS: Record<TargetLanguage, string> = {
  en: 'English',
  hi: 'Hindi (हिंदी)',
  bn: 'Bengali (বাংলা)',
  ta: 'Tamil (தமிழ்)',
  ml: 'Malayalam (മലയാളം)',
};
