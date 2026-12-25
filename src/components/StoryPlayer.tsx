import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Maximize2,
  RotateCcw,
  Sparkles,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { StoryScene, AspectRatio } from '../types/story';
import { STORY_SCENES, STORY_ACTS } from '../data/storyScenes';
import { StoryVisualCanvas } from './StoryVisualCanvas';
import { soundtrackEngine } from '../services/soundtrackEngine';

interface StoryPlayerProps {
  aspectRatio: AspectRatio;
  onToggleAspectRatio: () => void;
  onNavigateToVoiceGame: () => void;
}

export const StoryPlayer: React.FC<StoryPlayerProps> = ({
  aspectRatio,
  onToggleAspectRatio,
  onNavigateToVoiceGame,
}) => {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isNarrating, setIsNarrating] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoPlayTimerProgress, setAutoPlayTimerProgress] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const narrationAudioRef = useRef<HTMLAudioElement | null>(null);

  const currentScene: StoryScene = STORY_SCENES[currentSceneIndex];
  const currentAct = STORY_ACTS.find((a) => a.id === currentScene.actId);

  // Auto-play timer loop
  useEffect(() => {
    let interval: number;
    if (isPlaying) {
      const durationMs = (currentScene.durationSeconds || 14) * 1000;
      const stepMs = 100;
      interval = window.setInterval(() => {
        setAutoPlayTimerProgress((prev) => {
          const next = prev + (stepMs / durationMs) * 100;
          if (next >= 100) {
            handleNextScene();
            return 0;
          }
          return next;
        });
      }, stepMs);
    } else {
      setAutoPlayTimerProgress(0);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentSceneIndex]);

  // Audio Engine reaction on scene change
  useEffect(() => {
    soundtrackEngine.setMusicMood(
      currentScene.visualState.cocoMood === 'celebrating' || currentScene.attemptNumber === 3
        ? 'triumphant'
        : currentScene.visualState.balloonGlow > 0.5
        ? 'sparkle'
        : 'peaceful'
    );

    // Audio SFX for key moments
    if (currentScene.attemptNumber === 1) {
      setTimeout(() => soundtrackEngine.playSoftTumble(), 800);
      soundtrackEngine.playCocoChirp('sad');
    } else if (currentScene.attemptNumber === 2) {
      setTimeout(() => soundtrackEngine.playWingFlap(), 600);
      soundtrackEngine.playCocoChirp('excited');
    } else if (currentScene.attemptNumber === 3) {
      soundtrackEngine.playApplePluck();
      soundtrackEngine.playVictoryCelebration();
      // Confetti burst for Pixar triumph!
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#facc15', '#ef4444', '#38bdf8', '#a855f7', '#4ade80'],
      });
    } else if (currentScene.visualState.balloonVisible && currentScene.sceneNumber === 3) {
      soundtrackEngine.playBalloonChime();
    }
  }, [currentSceneIndex]);

  const handleNextScene = () => {
    if (currentSceneIndex < STORY_SCENES.length - 1) {
      setCurrentSceneIndex((prev) => prev + 1);
      setAutoPlayTimerProgress(0);
    } else {
      setIsPlaying(false);
    }
  };

  const handlePrevScene = () => {
    if (currentSceneIndex > 0) {
      setCurrentSceneIndex((prev) => prev - 1);
      setAutoPlayTimerProgress(0);
    }
  };

  const handleJumpToScene = (index: number) => {
    setCurrentSceneIndex(index);
    setAutoPlayTimerProgress(0);
  };

  // Jump directly to Attempt 1, 2, or 3
  const handleJumpToAttempt = (attempt: 1 | 2 | 3) => {
    const targetIdx = STORY_SCENES.findIndex((s) => s.attemptNumber === attempt);
    if (targetIdx !== -1) {
      handleJumpToScene(targetIdx);
    }
  };

  // Read Aloud Storybook Narration
  const handleSpeakNarration = async () => {
    if (isNarrating) {
      if (narrationAudioRef.current) {
        narrationAudioRef.current.pause();
      }
      window.speechSynthesis?.cancel();
      setIsNarrating(false);
      return;
    }

    setIsNarrating(true);
    const textToSpeak = currentScene.dialogue
      ? `${currentScene.narration} ${currentScene.dialogue.speaker} said: "${currentScene.dialogue.text}"`
      : currentScene.narration;

    try {
      // Call backend Gemini 3.8 Flash Lite TTS endpoint
      const res = await fetch('/api/story/narrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSpeak,
          speaker: currentScene.dialogue ? currentScene.dialogue.speaker : 'Narrator',
        }),
      });

      const data = await res.json();
      if (data.audioData) {
        if (!narrationAudioRef.current) {
          narrationAudioRef.current = new Audio();
        }
        narrationAudioRef.current.src = data.audioData;
        narrationAudioRef.current.onended = () => setIsNarrating(false);
        narrationAudioRef.current.play();
        return;
      }
    } catch (e) {
      console.warn('Backend TTS failed, using browser speech:', e);
    }

    // High quality browser fallback if server TTS is offline
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      utterance.onend = () => setIsNarrating(false);
      utterance.onerror = () => setIsNarrating(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setIsNarrating(false);
    }
  };

  const toggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundtrackEngine.setMuted(next);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-5xl mx-auto px-4 py-4 space-y-4">
      {/* Act & Scene Breadcrumb Header */}
      <div className="w-full flex items-center justify-between text-xs md:text-sm text-zinc-400">
        <div className="flex items-center gap-2 font-medium">
          <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
            {currentAct?.title}
          </span>
          <ChevronRight className="w-4 h-4 text-zinc-600" />
          <span className="text-zinc-200 font-semibold truncate max-w-[200px] md:max-w-none">
            Scene {currentScene.sceneNumber}: {currentScene.title}
          </span>
        </div>

        {/* Quick Attempt Jump Buttons */}
        <div className="flex items-center gap-1.5">
          <span className="text-zinc-400 text-xs hidden sm:inline mr-1">Coco's Attempts:</span>
          {[1, 2, 3].map((att) => (
            <button
              key={att}
              onClick={() => handleJumpToAttempt(att as 1 | 2 | 3)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
                currentScene.attemptNumber === att
                  ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/30 ring-2 ring-amber-300'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              #{att} {att === 3 ? '🏆' : att === 2 ? '🌿' : '🌱'}
            </button>
          ))}
        </div>
      </div>

      {/* 4K Animated Theater Screen Viewport */}
      <div
        ref={containerRef}
        className={`relative w-full rounded-3xl overflow-hidden shadow-2xl border-4 border-amber-500/30 bg-zinc-900 transition-all duration-500 ${
          aspectRatio === '9:16'
            ? 'max-w-[420px] aspect-[9/16] ring-8 ring-amber-400/10'
            : 'aspect-[16/9] w-full ring-8 ring-amber-400/10'
        }`}
      >
        {/* Dynamic Pixar Canvas */}
        <StoryVisualCanvas
          scene={currentScene}
          aspectRatio={aspectRatio}
          isPlaying={isPlaying}
          onCocoClick={() => {
            soundtrackEngine.playCocoChirp('happy');
          }}
          onBalloonClick={() => {
            soundtrackEngine.playBalloonChime();
          }}
        />

        {/* Auto-Play Scene Timer Bar */}
        {isPlaying && (
          <div className="absolute top-0 inset-x-0 h-1.5 bg-black/30 z-40">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 transition-all duration-100 ease-linear"
              style={{ width: `${autoPlayTimerProgress}%` }}
            />
          </div>
        )}

        {/* Storybook Subtitles & Dialogue Overlay */}
        <div className="absolute bottom-4 inset-x-4 z-40">
          <div className="p-4 rounded-2xl bg-zinc-950/85 backdrop-blur-md border border-white/10 shadow-2xl space-y-2">
            {/* Speaker Tag if Dialogue */}
            {currentScene.dialogue && (
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    currentScene.dialogue.speaker === 'Coco'
                      ? 'bg-amber-400 text-zinc-950'
                      : currentScene.dialogue.speaker === 'Rainbow Balloon'
                      ? 'bg-gradient-to-r from-pink-400 via-yellow-400 to-sky-400 text-zinc-950'
                      : 'bg-sky-400 text-zinc-950'
                  }`}
                >
                  {currentScene.dialogue.speaker === 'Coco'
                    ? '🐣 Coco'
                    : currentScene.dialogue.speaker === 'Rainbow Balloon'
                    ? '🎈 Magical Rainbow Balloon'
                    : '📖 Narrator'}
                </span>
                <span className="text-[11px] text-zinc-400 italic">
                  "{currentScene.dialogue.text}"
                </span>
              </div>
            )}

            {/* Narration Prose */}
            <p className="text-zinc-100 text-sm md:text-base leading-relaxed font-medium">
              {currentScene.narration}
            </p>

            {/* Life Lesson Takeaway Footnote */}
            <div className="pt-1.5 flex items-center justify-between border-t border-zinc-800/60 text-xs">
              <span className="text-amber-300/90 font-medium flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                {currentScene.keyTakeaway}
              </span>
              <button
                onClick={handleSpeakNarration}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                  isNarrating
                    ? 'bg-amber-400 text-zinc-950 animate-pulse'
                    : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
                title="Listen to gentle narrator"
              >
                <BookOpen className="w-3 h-3" />
                {isNarrating ? 'Reading...' : 'Read Aloud'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Media Controller Bar */}
      <div className="w-full flex flex-col md:flex-row items-center justify-between gap-3 p-3.5 rounded-2xl bg-zinc-900/90 border border-zinc-800 backdrop-blur-md shadow-lg">
        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleJumpToScene(0)}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title="Restart Story"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handlePrevScene}
            disabled={currentSceneIndex === 0}
            className="p-2.5 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700 disabled:opacity-40 transition-colors"
            title="Previous Scene"
          >
            <SkipBack className="w-5 h-5" />
          </button>
          <button
            onClick={() => {
              const next = !isPlaying;
              setIsPlaying(next);
              if (next) {
                soundtrackEngine.startMusic();
              }
            }}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 text-zinc-950 font-bold flex items-center gap-2 shadow-lg shadow-amber-500/30 hover:brightness-110 active:scale-95 transition-all"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            <span>{isPlaying ? 'Pause' : 'Play Story'}</span>
          </button>
          <button
            onClick={handleNextScene}
            disabled={currentSceneIndex === STORY_SCENES.length - 1}
            className="p-2.5 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700 disabled:opacity-40 transition-colors"
            title="Next Scene"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Scene Dots Timeline */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 max-w-full">
          {STORY_SCENES.map((scene, idx) => (
            <button
              key={scene.id}
              onClick={() => handleJumpToScene(idx)}
              className={`h-2.5 rounded-full transition-all ${
                idx === currentSceneIndex
                  ? 'w-8 bg-amber-400 shadow-sm shadow-amber-400/50'
                  : 'w-2.5 bg-zinc-700 hover:bg-zinc-600'
              }`}
              title={`Scene ${idx + 1}: ${scene.title}`}
            />
          ))}
        </div>

        {/* Action Toggles */}
        <div className="flex items-center gap-2">
          {/* Cheer Coco Mini-Game Direct CTA */}
          <button
            onClick={onNavigateToVoiceGame}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-pink-500/20 hover:brightness-110 transition-all"
          >
            <span>🎙️ Cheer Coco!</span>
          </button>

          {/* Aspect Ratio Switcher */}
          <button
            onClick={onToggleAspectRatio}
            className="px-3 py-1.5 rounded-xl bg-zinc-800 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors border border-zinc-700"
            title="Switch 9:16 Portrait / 16:9 Widescreen"
          >
            {aspectRatio === '9:16' ? '📱 9:16 Mobile' : '🖥️ 16:9 Widescreen'}
          </button>

          {/* Mute Toggle */}
          <button
            onClick={toggleSound}
            className="p-2 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
            title="Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
