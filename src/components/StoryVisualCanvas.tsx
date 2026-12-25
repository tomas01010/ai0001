import React, { useEffect, useState } from 'react';
import { StoryScene, AspectRatio } from '../types/story';

interface StoryVisualCanvasProps {
  scene: StoryScene;
  aspectRatio: AspectRatio;
  isPlaying: boolean;
  onCocoClick?: () => void;
  onBalloonClick?: () => void;
  overrideJumpStage?: 0 | 1 | 2 | 3; // for interactive voice mini-game
}

export const StoryVisualCanvas: React.FC<StoryVisualCanvasProps> = ({
  scene,
  aspectRatio,
  isPlaying,
  onCocoClick,
  onBalloonClick,
  overrideJumpStage,
}) => {
  const [frameTick, setFrameTick] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [petals, setPetals] = useState<Array<{ id: number; x: number; y: number; size: number; speed: number; rot: number }>>([]);

  // Animation ticker for ambient gentle motion
  useEffect(() => {
    let animId: number;
    let tick = 0;
    const loop = () => {
      tick++;
      if (tick % 2 === 0) {
        setFrameTick((prev) => (prev + 1) % 1000);
      }
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Character blink generator
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 180);
    }, 3800);
    return () => clearInterval(blinkInterval);
  }, []);

  // Ambient floating flower petals
  useEffect(() => {
    const count = scene.visualState.petalCount || 20;
    const newPetals = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 8 + 6,
      speed: Math.random() * 0.3 + 0.15,
      rot: Math.random() * 360,
    }));
    setPetals(newPetals);
  }, [scene.visualState.petalCount]);

  // Jump physics calculation based on scene or voice cheer override
  const currentAttempt = overrideJumpStage !== undefined ? overrideJumpStage : scene.attemptNumber || 0;
  const isAttempt1 = currentAttempt === 1;
  const isAttempt2 = currentAttempt === 2;
  const isAttempt3 = currentAttempt === 3;
  const isCelebrating = scene.visualState.cocoMood === 'celebrating' || isAttempt3;

  // Vertical position calculation for Coco
  let cocoYPercent = 72; // default ground level
  let cocoXPercent = 38;
  let cocoRotation = 0;
  let cocoScale = 1;

  if (isAttempt1) {
    // Little jump and tumble
    const phase = (frameTick % 90) / 90;
    if (phase < 0.4) {
      cocoYPercent = 72 - Math.sin((phase / 0.4) * Math.PI) * 14;
      cocoRotation = -10 + Math.sin(phase * Math.PI) * 20;
    } else {
      cocoYPercent = 73; // sitting in clover
      cocoRotation = 8;
    }
  } else if (isAttempt2) {
    // High jump brushing leaf
    const phase = (frameTick % 100) / 100;
    if (phase < 0.5) {
      cocoYPercent = 72 - Math.sin((phase / 0.5) * Math.PI) * 38;
      cocoXPercent = 42 + Math.sin(phase * Math.PI) * 8;
      cocoRotation = -15 + Math.sin(phase * Math.PI) * 25;
    } else {
      cocoYPercent = 72;
    }
  } else if (isAttempt3) {
    // Golden flight touching apple
    const phase = (frameTick % 120) / 120;
    cocoYPercent = 34 + Math.sin(phase * Math.PI * 2) * 3; // hovering beside apple
    cocoXPercent = 64;
    cocoRotation = 5 * Math.sin(phase * Math.PI * 2);
    cocoScale = 1.05;
  } else if (scene.visualState.cocoMood === 'sad') {
    cocoRotation = 12; // drooping head
  } else if (isCelebrating) {
    cocoYPercent = 68 - Math.abs(Math.sin((frameTick % 40) / 40 * Math.PI)) * 12; // happy bouncing
    cocoRotation = Math.sin((frameTick % 40) / 40 * Math.PI * 2) * 8;
  }

  // Floating Rainbow Balloon physics
  const balloonFloatY = 24 + Math.sin((frameTick % 120) / 120 * Math.PI * 2) * 5;
  const balloonFloatX = isAttempt3 ? 30 : 66;

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none transition-all duration-700 ${
        aspectRatio === '9:16' ? 'max-w-[480px] mx-auto' : 'w-full'
      }`}
    >
      {/* Dynamic Magical Sky & Garden Background */}
      <div
        className={`absolute inset-0 transition-colors duration-1000 ${
          scene.visualState.weather === 'sunrise'
            ? 'bg-gradient-to-b from-amber-200 via-rose-100 to-emerald-200'
            : scene.visualState.weather === 'golden_hour'
            ? 'bg-gradient-to-b from-amber-300 via-orange-200 to-emerald-300'
            : scene.visualState.weather === 'sparkle'
            ? 'bg-gradient-to-b from-sky-200 via-pink-100 to-emerald-200'
            : 'bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-200'
        }`}
      />

      {/* Volumetric Pixar Sun Rays */}
      <div className="absolute -top-16 -left-16 w-96 h-96 pointer-events-none opacity-45 mix-blend-screen">
        <div className="w-full h-full rounded-full bg-gradient-to-br from-yellow-100 via-amber-200 to-transparent blur-3xl animate-pulse" />
      </div>

      {/* Floating Dappled Sun Rays SVG */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sunbeamGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="0,0 200,0 550,1000 350,1000" fill="url(#sunbeamGrad)" />
        <polygon points="150,0 350,0 800,1000 600,1000" fill="url(#sunbeamGrad)" />
      </svg>

      {/* Distant Hills & Lush Garden Trees */}
      <div className="absolute bottom-0 inset-x-0 h-2/3 pointer-events-none">
        {/* Soft Background Hills */}
        <svg viewBox="0 0 1000 500" className="w-full h-full object-cover opacity-85" preserveAspectRatio="none">
          {/* Back lush trees */}
          <path d="M0,500 L0,320 Q250,240 500,310 T1000,280 L1000,500 Z" fill="#86efac" />
          <path d="M0,500 L0,360 Q300,290 650,370 T1000,340 L1000,500 Z" fill="#4ade80" />
          {/* Rolling Clover Meadow Ground */}
          <path d="M0,500 L0,410 Q350,360 700,420 T1000,390 L1000,500 Z" fill="#22c55e" />
          <path d="M0,500 L0,450 Q500,430 1000,440 L1000,500 Z" fill="#16a34a" />
        </svg>
      </div>

      {/* Grand Whimsical Apple Tree Branch */}
      <div className="absolute top-0 right-0 w-3/4 max-w-[500px] h-3/5 pointer-events-none z-10">
        <svg viewBox="0 0 500 400" className="w-full h-full" fill="none">
          {/* Tree Trunk & Branch */}
          <path
            d="M500,60 C420,70 360,110 320,130 C280,150 220,165 180,175 C240,195 320,205 500,200"
            fill="#78350f"
            stroke="#92400e"
            strokeWidth="6"
          />
          {/* Tree Leaf Foliage Clusters */}
          <circle cx="340" cy="90" r="55" fill="#22c55e" opacity="0.9" />
          <circle cx="280" cy="130" r="45" fill="#16a34a" opacity="0.95" />
          <circle cx="230" cy="155" r="35" fill="#4ade80" opacity="0.9" />
          <circle cx="390" cy="110" r="60" fill="#15803d" />

          {/* Golden Sun Glint on Branch */}
          <path d="M220,165 Q280,150 320,130" stroke="#fde047" strokeWidth="3" opacity="0.6" />

          {/* THE RED APPLE (Target of Coco's Journey) */}
          <g transform="translate(195, 175)" className={isAttempt3 ? 'scale-110 transition-transform' : ''}>
            {/* Apple Stem */}
            <path d="M20,0 C22,-14 30,-20 38,-24" stroke="#78350f" strokeWidth="4" strokeLinecap="round" fill="none" />
            {/* Apple Leaf */}
            <path d="M26,-16 C38,-26 48,-18 42,-10 C36,-2 26,-16 26,-16 Z" fill="#84cc16" />
            {/* Shiny Ruby Apple Body */}
            <path
              d="M20,5 C6,5 -2,16 0,30 C3,48 16,56 20,56 C24,56 37,48 40,30 C42,16 34,5 20,5 Z"
              fill="url(#rubyAppleGrad)"
              filter="drop-shadow(0 4px 10px rgba(185,28,28,0.5))"
            />
            {/* Glossy Pixar 3D Catchlight highlight */}
            <ellipse cx="12" cy="18" rx="5" ry="8" transform="rotate(-20 12 18)" fill="#ffffff" opacity="0.75" />
            <circle cx="28" cy="38" r="2.5" fill="#ffffff" opacity="0.4" />
          </g>

          {/* Definitions */}
          <defs>
            <radialGradient id="rubyAppleGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#f87171" />
              <stop offset="50%" stopColor="#dc2626" />
              <stop offset="90%" stopColor="#991b1b" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* Floating Flower Petals Particle Effect */}
      {petals.map((p) => (
        <div
          key={p.id}
          className="absolute pointer-events-none rounded-full bg-pink-300 opacity-60 shadow-sm"
          style={{
            left: `${(p.x + (frameTick * p.speed) % 100)}%`,
            top: `${(p.y + (frameTick * p.speed * 0.7) % 100)}%`,
            width: `${p.size}px`,
            height: `${p.size * 1.4}px`,
            transform: `rotate(${p.rot + frameTick * 2}deg)`,
          }}
        />
      ))}

      {/* MAGICAL RAINBOW BALLOON CHARACTER */}
      {scene.visualState.balloonVisible && (
        <div
          onClick={onBalloonClick}
          className="absolute z-20 cursor-pointer transition-all duration-700 group"
          style={{
            top: `${balloonFloatY}%`,
            left: `${balloonFloatX}%`,
            transform: `translate(-50%, -50%) scale(${scene.visualState.balloonGlow >= 1 ? 1.05 : 1})`,
          }}
          title="Click to hear the Rainbow Balloon!"
        >
          {/* Iridescent Rainbow Pulse Aura */}
          <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-pink-400 via-amber-300 to-sky-400 opacity-50 blur-xl animate-pulse group-hover:opacity-80 transition-opacity" />

          {/* 3D Balloon SVG */}
          <svg width="120" height="150" viewBox="0 0 120 150" fill="none" className="filter drop-shadow-xl">
            {/* Balloon String */}
            <path
              d="M60,112 Q62,125 58,135 T62,148"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              opacity="0.85"
            />
            {/* Balloon Tie Knot */}
            <polygon points="56,110 64,110 62,116 58,116" fill="#f43f5e" />

            {/* Translucent Rainbow Gradient Spherical Body */}
            <ellipse cx="60" cy="58" rx="46" ry="52" fill="url(#rainbowTranslucentGrad)" />

            {/* Inner Prismatic Glow */}
            <ellipse cx="60" cy="58" rx="42" ry="48" fill="url(#rainbowInnerGlow)" opacity="0.8" />

            {/* Friendly Pixar Anime Eyes */}
            <g className="transition-transform duration-200">
              {isBlinking ? (
                // Happy blinking closed eye curves
                <>
                  <path d="M44,56 Q49,61 54,56" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" fill="none" />
                  <path d="M66,56 Q71,61 76,56" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" fill="none" />
                </>
              ) : (
                // Big shiny open eyes
                <>
                  <ellipse cx="49" cy="54" rx="6" ry="8" fill="#0f172a" />
                  <ellipse cx="71" cy="54" rx="6" ry="8" fill="#0f172a" />
                  {/* Glossy catchlights */}
                  <circle cx="47" cy="51" r="2.5" fill="#ffffff" />
                  <circle cx="51" cy="57" r="1.2" fill="#ffffff" />
                  <circle cx="69" cy="51" r="2.5" fill="#ffffff" />
                  <circle cx="73" cy="57" r="1.2" fill="#ffffff" />
                </>
              )}
              {/* Rosy Cheeks */}
              <ellipse cx="40" cy="63" rx="5" ry="3" fill="#f43f5e" opacity="0.55" />
              <ellipse cx="80" cy="63" rx="5" ry="3" fill="#f43f5e" opacity="0.55" />

              {/* Sweet Gentle Smile */}
              <path d="M54,64 Q60,70 66,64" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            </g>

            {/* Spherical Glossy 3D Catchlight */}
            <path
              d="M32,32 C42,20 65,20 78,28 C74,23 58,18 42,22 C34,25 31,29 32,32 Z"
              fill="#ffffff"
              opacity="0.75"
            />
            <ellipse cx="82" cy="74" rx="4" ry="7" transform="rotate(-30 82 74)" fill="#ffffff" opacity="0.35" />

            <defs>
              <linearGradient id="rainbowTranslucentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f472b6" stopOpacity="0.9" />
                <stop offset="25%" stopColor="#facc15" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#4ade80" stopOpacity="0.85" />
                <stop offset="75%" stopColor="#38bdf8" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#c084fc" stopOpacity="0.9" />
              </linearGradient>
              <radialGradient id="rainbowInnerGlow" cx="40%" cy="35%" r="60%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
                <stop offset="60%" stopColor="#fef08a" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.4" />
              </radialGradient>
            </defs>
          </svg>
        </div>
      )}

      {/* COCO THE CUTE YELLOW CHICK HERO */}
      <div
        onClick={onCocoClick}
        className="absolute z-20 cursor-pointer transition-all duration-300 group"
        style={{
          top: `${cocoYPercent}%`,
          left: `${cocoXPercent}%`,
          transform: `translate(-50%, -50%) rotate(${cocoRotation}deg) scale(${cocoScale})`,
        }}
        title="Click Coco to hear a sweet peep!"
      >
        {/* Soft shadow on ground */}
        <div
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-16 h-4 rounded-full bg-emerald-900/40 blur-xs transition-all"
          style={{
            transform: `translate(-50%, 0) scale(${isAttempt3 || isAttempt2 ? 0.6 : 1})`,
            opacity: isAttempt3 ? 0.2 : 0.5,
          }}
        />

        {/* Coco Chick 3D Illustration SVG */}
        <svg width="105" height="115" viewBox="0 0 105 115" fill="none" className="filter drop-shadow-md">
          {/* Little Orange Feet */}
          <path d="M38,94 L32,104 M38,94 L38,105 M38,94 L44,103" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M66,94 L60,104 M66,94 L66,105 M66,94 L72,103" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" />

          {/* Plump Fluffy Yellow Chick Body */}
          <ellipse cx="52" cy="68" rx="34" ry="28" fill="url(#chickBodyGrad)" />

          {/* Adorable Chick Head */}
          <circle cx="52" cy="40" r="28" fill="url(#chickHeadGrad)" />

          {/* Head Feather Tuft (Cute Cowlick) */}
          <path
            d="M52,14 Q48,2 54,0 Q58,2 54,14"
            fill="#facc15"
            stroke="#eab308"
            strokeWidth="1.5"
            className="animate-pulse"
          />

          {/* Tiny Flapping Wings */}
          {/* Left Wing */}
          <ellipse
            cx="22"
            cy="65"
            rx="12"
            ry="18"
            transform={isAttempt1 || isAttempt2 || isAttempt3 ? 'rotate(35 22 65)' : 'rotate(-10 22 65)'}
            fill="#facc15"
            stroke="#eab308"
            strokeWidth="1.5"
          />
          {/* Right Wing */}
          <ellipse
            cx="82"
            cy="65"
            rx="12"
            ry="18"
            transform={isAttempt1 || isAttempt2 || isAttempt3 ? 'rotate(-35 82 65)' : 'rotate(10 82 65)'}
            fill="#facc15"
            stroke="#eab308"
            strokeWidth="1.5"
          />

          {/* Big Glossy Pixar Eyes */}
          <g>
            {isBlinking ? (
              // Sweet closed blink lines
              <>
                <path d="M36,38 Q42,43 48,38" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" fill="none" />
                <path d="M58,38 Q64,43 70,38" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" fill="none" />
              </>
            ) : (
              // Big curious eyes
              <>
                <ellipse cx="42" cy="36" rx="7" ry="9" fill="#0f172a" />
                <ellipse cx="64" cy="36" rx="7" ry="9" fill="#0f172a" />
                {/* Glossy catchlights */}
                <circle cx="40" cy="33" r="3" fill="#ffffff" />
                <circle cx="44" cy="39" r="1.5" fill="#ffffff" />
                <circle cx="62" cy="33" r="3" fill="#ffffff" />
                <circle cx="66" cy="39" r="1.5" fill="#ffffff" />
              </>
            )}

            {/* Rosy Peach Cheeks */}
            <ellipse cx="32" cy="45" rx="6" ry="4" fill="#fb7185" opacity="0.6" />
            <ellipse cx="74" cy="45" rx="6" ry="4" fill="#fb7185" opacity="0.6" />

            {/* Cute Orange Beak */}
            <polygon
              points="48,42 58,42 53,52"
              fill="#f97316"
              stroke="#ea580c"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </g>

          {/* If scene 7 or holding apple: Apple attached to Coco's beak! */}
          {isAttempt3 && (
            <g transform="translate(46, 38) scale(0.4)">
              <circle cx="20" cy="30" r="18" fill="#ef4444" />
              <path d="M20,12 C22,6 26,4 28,2" stroke="#78350f" strokeWidth="3" fill="none" />
              <circle cx="15" cy="24" r="4" fill="#ffffff" opacity="0.7" />
            </g>
          )}

          <defs>
            <radialGradient id="chickHeadGrad" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="70%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#eab308" />
            </radialGradient>
            <radialGradient id="chickBodyGrad" cx="45%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="75%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ca8a04" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* Wildflowers, Daisies, and Clover Foreground */}
      <div className="absolute bottom-0 inset-x-0 h-16 pointer-events-none z-30 flex items-end justify-between px-4">
        {/* Colorful flowers */}
        <div className="flex gap-4">
          <div className="w-6 h-6 rounded-full bg-pink-400 border-2 border-white shadow-xs" />
          <div className="w-8 h-8 rounded-full bg-amber-400 border-2 border-white shadow-xs -mb-2" />
          <div className="w-5 h-5 rounded-full bg-indigo-400 border-2 border-white shadow-xs" />
        </div>
        <div className="flex gap-3">
          <div className="w-7 h-7 rounded-full bg-red-400 border-2 border-white shadow-xs" />
          <div className="w-5 h-5 rounded-full bg-cyan-400 border-2 border-white shadow-xs -mb-1" />
          <div className="w-8 h-8 rounded-full bg-purple-400 border-2 border-white shadow-xs" />
        </div>
      </div>

      {/* Attempt Indicator Banner (When on Attempt 1, 2, or 3) */}
      {scene.attemptNumber && (
        <div className="absolute top-4 left-4 z-40">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/90 backdrop-blur-md text-zinc-950 font-bold text-xs shadow-lg border border-amber-300">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
            <span>Attempt {scene.attemptNumber} of 3</span>
            <span className="text-zinc-800 text-[10px]">
              {scene.attemptNumber === 1 ? '(Learning!)' : scene.attemptNumber === 2 ? '(Almost!)' : '(Success!)'}
            </span>
          </div>
        </div>
      )}

      {/* 4K HDR Watermark */}
      <div className="absolute top-4 right-4 z-40 pointer-events-none">
        <div className="px-2.5 py-1 rounded-md bg-black/40 backdrop-blur-md text-[10px] font-bold text-amber-300 border border-amber-400/30 tracking-wider">
          4K HDR • PIXAR
        </div>
      </div>
    </div>
  );
};
