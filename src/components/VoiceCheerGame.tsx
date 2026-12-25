import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Mic, MicOff, Volume2, Sparkles, Trophy, Heart, ArrowRight, RotateCcw } from 'lucide-react';
import { StoryVisualCanvas } from './StoryVisualCanvas';
import { STORY_SCENES } from '../data/storyScenes';
import { soundtrackEngine } from '../services/soundtrackEngine';
import { AspectRatio } from '../types/story';

interface VoiceCheerGameProps {
  aspectRatio: AspectRatio;
  onReturnToStory: () => void;
}

export const VoiceCheerGame: React.FC<VoiceCheerGameProps> = ({
  aspectRatio,
  onReturnToStory,
}) => {
  const [attemptStage, setAttemptStage] = useState<1 | 2 | 3>(1);
  const [isListening, setIsListening] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [cheerInput, setCheerInput] = useState('');
  const [balloonReply, setBalloonReply] = useState<string>(
    'Hi friend! Press the big rainbow microphone and cheer Coco on with your warmest words!'
  );
  const [encouragementScore, setEncouragementScore] = useState<number>(0);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [hasSucceeded, setHasSucceeded] = useState(false);

  // Audio Context & Mic Stream references
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  // Pick scene matching the attempt stage
  const activeScene =
    STORY_SCENES.find((s) => s.attemptNumber === attemptStage) ||
    STORY_SCENES[4]; // default scene 5 (attempt 1)

  // Start / Stop Microphone Listening
  const toggleListening = async () => {
    if (isListening) {
      stopListening();
    } else {
      await startListening();
    }
  };

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      setIsListening(true);
      soundtrackEngine.playBalloonChime();

      // Start volume meter loop
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateMeter = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        setMicVolume(Math.min(100, Math.round((avg / 128) * 100)));
        animFrameRef.current = requestAnimationFrame(updateMeter);
      };
      updateMeter();

      // Speech Recognition setup (if browser supports Web Speech)
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          if (transcript) {
            setCheerInput(transcript);
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
      }
    } catch (err) {
      console.warn('Microphone permission denied or unavailable:', err);
      setIsListening(false);
      setBalloonReply(
        'Could not access microphone, but no worries! You can tap any of the cheerful buttons below to cheer Coco!'
      );
    }
  };

  const stopListening = () => {
    setIsListening(false);
    setMicVolume(0);

    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }

    // Submit cheer if text exists or volume was high
    if (cheerInput.trim() || micVolume > 15) {
      handleSendCheer(cheerInput || 'Yay Coco! You can do it!');
    }
  };

  // Submit cheer (from mic speech or quick button)
  const handleSendCheer = async (phrase: string) => {
    setIsEvaluating(true);
    soundtrackEngine.playWingFlap();
    soundtrackEngine.playJumpBoing(attemptStage);

    try {
      const res = await fetch('/api/live/cheer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          speechText: phrase,
          attemptNumber: attemptStage,
        }),
      });

      const data = await res.json();
      if (data.replyText) {
        setBalloonReply(data.replyText);
        setEncouragementScore(data.encouragementScore || 90);

        if (attemptStage === 3) {
          setHasSucceeded(true);
          soundtrackEngine.playApplePluck();
          soundtrackEngine.playVictoryCelebration();
          confetti({
            particleCount: 150,
            spread: 90,
            origin: { y: 0.6 },
            colors: ['#facc15', '#ef4444', '#38bdf8', '#a855f7', '#4ade80', '#fb7185'],
          });
        } else if (attemptStage === 1) {
          soundtrackEngine.playSoftTumble();
        } else if (attemptStage === 2) {
          soundtrackEngine.playWingFlap();
        }
      }
    } catch (e) {
      console.warn('Cheer request failed:', e);
      // Friendly local fallback
      if (attemptStage === 1) {
        setBalloonReply('Coco tumbled softly in the clover, but your warm cheer gave Coco so much joy!');
        setEncouragementScore(85);
      } else if (attemptStage === 2) {
        setBalloonReply('Look! Coco brushed the apple leaf! Your cheer was so powerful!');
        setEncouragementScore(92);
      } else {
        setBalloonReply('HOORAY! Coco grabbed the red apple! We did it together!');
        setEncouragementScore(99);
        setHasSucceeded(true);
        soundtrackEngine.playVictoryCelebration();
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextAttempt = () => {
    if (attemptStage < 3) {
      setAttemptStage((prev) => (prev + 1) as 1 | 2 | 3);
      setCheerInput('');
      setEncouragementScore(0);
      setHasSucceeded(false);
      setBalloonReply(
        attemptStage === 1
          ? 'Coco is ready for Attempt 2! Coco’s little wings are warmed up. Give another big cheer!'
          : 'This is it! Attempt 3! Give Coco your biggest, bravest cheer of all!'
      );
    }
  };

  const handleRestartMiniGame = () => {
    setAttemptStage(1);
    setCheerInput('');
    setEncouragementScore(0);
    setHasSucceeded(false);
    setBalloonReply('Welcome back! Coco is stretching their little yellow wings for Attempt 1!');
  };

  const QUICK_CHEERS = [
    { text: 'You can do it, Coco!', emoji: '🐥', color: 'from-amber-400 to-yellow-500' },
    { text: 'Flap with all your heart!', emoji: '🪶', color: 'from-sky-400 to-blue-500' },
    { text: 'Be brave! Never give up!', emoji: '💖', color: 'from-pink-400 to-rose-500' },
    { text: 'Reach for the red apple!', emoji: '🍎', color: 'from-emerald-400 to-teal-500' },
  ];

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto px-4 py-4 space-y-4">
      {/* Title & Attempt Phase Bar */}
      <div className="w-full flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-fun text-white flex items-center gap-2">
            <span>🎙️ Cheer Coco Mini-Game</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30 font-semibold">
              Live Voice
            </span>
          </h2>
          <p className="text-xs text-zinc-400">
            Talk into your microphone to boost Coco’s wings with real kindness and courage!
          </p>
        </div>

        <button
          onClick={onReturnToStory}
          className="px-3.5 py-1.5 rounded-xl bg-zinc-800 text-xs font-semibold text-zinc-300 hover:bg-zinc-700 transition-colors"
        >
          Back to Story 📖
        </button>
      </div>

      {/* Attempt Selector Stepper */}
      <div className="w-full grid grid-cols-3 gap-2 p-1.5 bg-zinc-900/80 rounded-2xl border border-zinc-800">
        {[1, 2, 3].map((step) => (
          <button
            key={step}
            onClick={() => {
              setAttemptStage(step as 1 | 2 | 3);
              setCheerInput('');
              setEncouragementScore(0);
              setHasSucceeded(false);
            }}
            className={`py-2 px-3 rounded-xl text-xs md:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              attemptStage === step
                ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-zinc-950 shadow-md ring-2 ring-amber-300'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
            }`}
          >
            <span>{step === 1 ? '🌱 Attempt 1' : step === 2 ? '🌿 Attempt 2' : '🏆 Attempt 3'}</span>
            {step === 3 && <Trophy className="w-3.5 h-3.5 text-zinc-900" />}
          </button>
        ))}
      </div>

      {/* Stage Canvas Display */}
      <div
        className={`relative w-full rounded-3xl overflow-hidden shadow-2xl border-4 border-amber-500/30 bg-zinc-900 transition-all ${
          aspectRatio === '9:16'
            ? 'max-w-[380px] aspect-[9/16]'
            : 'aspect-[16/9] w-full max-h-[460px]'
        }`}
      >
        <StoryVisualCanvas
          scene={activeScene}
          aspectRatio={aspectRatio}
          isPlaying={true}
          overrideJumpStage={attemptStage}
          onCocoClick={() => soundtrackEngine.playCocoChirp('excited')}
          onBalloonClick={() => soundtrackEngine.playBalloonChime()}
        />

        {/* Live Cheer Power Gauge Bar */}
        <div className="absolute top-4 inset-x-4 z-40">
          <div className="p-2.5 rounded-xl bg-zinc-950/80 backdrop-blur-md border border-white/10 flex items-center gap-3">
            <Heart className="w-4 h-4 text-rose-400 animate-pulse shrink-0" />
            <div className="flex-1 space-y-1">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-zinc-300">Coco's Courage Gauge</span>
                <span className="text-amber-300">{encouragementScore || micVolume}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-yellow-400 via-rose-400 to-sky-400 transition-all duration-300"
                  style={{ width: `${Math.max(12, encouragementScore || micVolume)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Balloon Response Bubble */}
        <div className="absolute bottom-4 inset-x-4 z-40">
          <div className="p-3.5 rounded-2xl bg-zinc-950/90 backdrop-blur-md border border-amber-400/30 shadow-xl space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-pink-400 via-yellow-400 to-sky-400 text-zinc-950 text-[11px] font-bold">
                🎈 Rainbow Balloon
              </span>
              {isEvaluating && (
                <span className="text-xs text-amber-300 animate-pulse font-medium">
                  Listening to your cheer...
                </span>
              )}
            </div>
            <p className="text-zinc-100 text-xs md:text-sm font-medium leading-relaxed">
              {balloonReply}
            </p>
          </div>
        </div>
      </div>

      {/* Main Interactive Mic Button & Voice Visualizer */}
      <div className="w-full flex flex-col items-center justify-center p-4 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-3">
        <div className="flex items-center gap-4">
          {/* Big Bouncy Rainbow Microphone Button */}
          <button
            onClick={toggleListening}
            className={`relative p-5 rounded-full transition-all duration-300 active:scale-95 shadow-2xl ${
              isListening
                ? 'bg-rose-500 text-white ring-8 ring-rose-400/40 animate-pulse'
                : 'bg-gradient-to-tr from-amber-400 via-pink-500 to-sky-400 text-zinc-950 hover:brightness-110 ring-4 ring-amber-300/30'
            }`}
            title={isListening ? 'Click to Stop & Send Cheer' : 'Click to Speak into Microphone'}
          >
            {isListening ? <Mic className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </button>

          <div className="text-left space-y-0.5">
            <h4 className="text-base font-bold text-white font-fun">
              {isListening ? 'Listening! Speak your cheer now!' : 'Press Mic to Cheer Coco!'}
            </h4>
            <p className="text-xs text-zinc-400">
              {isListening
                ? `Mic volume: ${micVolume}% • Click button again when done`
                : 'Say: "You can do it, Coco!" or "Be brave!"'}
            </p>
          </div>
        </div>

        {/* Live speech transcription text box if detected */}
        {cheerInput && (
          <div className="w-full max-w-lg px-3 py-1.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-center text-xs text-amber-300 font-medium">
            "{cheerInput}"
          </div>
        )}

        {/* Kid-Friendly One-Tap Cheer Buttons */}
        <div className="w-full pt-2">
          <p className="text-xs text-zinc-400 text-center mb-2 font-medium">
            Or tap a cheerful message to cheer instantly:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {QUICK_CHEERS.map((item, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCheerInput(item.text);
                  handleSendCheer(item.text);
                }}
                className={`p-2.5 rounded-xl bg-gradient-to-r ${item.color} text-zinc-950 font-bold text-xs flex flex-col items-center justify-center gap-1 shadow-md hover:brightness-105 active:scale-95 transition-all`}
              >
                <span className="text-lg">{item.emoji}</span>
                <span className="text-center line-clamp-1">{item.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Stage Success Action Buttons */}
        <div className="w-full flex items-center justify-between pt-2 border-t border-zinc-800">
          <button
            onClick={handleRestartMiniGame}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 text-xs text-zinc-300 hover:bg-zinc-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart Mini-Game</span>
          </button>

          {attemptStage < 3 ? (
            <button
              onClick={handleNextAttempt}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-zinc-950 font-bold text-xs shadow-lg hover:brightness-110 active:scale-95 transition-all"
            >
              <span>Next Attempt ({attemptStage + 1})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            hasSucceeded && (
              <button
                onClick={onReturnToStory}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-zinc-950 font-bold text-xs shadow-lg hover:brightness-110 active:scale-95 transition-all"
              >
                <span>Watch Grand Celebration 🎈</span>
                <Sparkles className="w-4 h-4" />
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};
