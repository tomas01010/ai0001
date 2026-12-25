export type AspectRatio = '9:16' | '16:9';

export interface StoryAct {
  id: number;
  actNumber: number;
  title: string;
  tagline: string;
  scenes: StoryScene[];
}

export interface StoryScene {
  id: string;
  actId: number;
  actNumber: number;
  actTitle: string;
  sceneNumber: number;
  title: string;
  narration: string;
  dialogue?: {
    speaker: 'Coco' | 'Rainbow Balloon' | 'Narrator';
    text: string;
    emotion: 'sad' | 'curious' | 'encouraging' | 'determined' | 'triumphant' | 'joyful';
  };
  durationSeconds: number;
  attemptNumber?: 1 | 2 | 3;
  mood: string;
  visualDescription: string;
  visualState: {
    cocoMood: 'sad' | 'curious' | 'hoping' | 'crouching' | 'jumping1' | 'jumping2' | 'triumphant' | 'celebrating';
    balloonVisible: boolean;
    balloonGlow: number; // 0 to 1
    appleReachable: boolean;
    weather: 'sunrise' | 'sunlit' | 'dappled' | 'sparkle' | 'golden_hour';
    petalCount: number;
  };
  keyTakeaway: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  avatarEmoji: string;
  tagline: string;
  personality: string;
  lesson: string;
  voiceStyle: string;
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export interface GeneratedVideoClip {
  id: string;
  title: string;
  prompt: string;
  aspectRatio: AspectRatio;
  duration: string;
  timestamp: string;
  videoUrl?: string;
  videoData?: string | null;
  thumbnailGradient: string;
  isCustom: boolean;
  model: string;
}

export interface CheerResponse {
  replyText: string;
  encouragementScore: number; // 0 - 100
  attemptSuccess: boolean;
  audioBase64?: string;
  balloonMood: 'proud' | 'delighted' | 'energized';
}
