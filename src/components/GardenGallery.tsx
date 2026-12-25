import React, { useState } from 'react';
import { Heart, Sparkles, Printer, Download, BookOpen, Star } from 'lucide-react';
import { CHARACTER_PROFILES } from '../data/storyScenes';
import { soundtrackEngine } from '../services/soundtrackEngine';

export const GardenGallery: React.FC = () => {
  const [selectedCharacter, setSelectedCharacter] = useState(CHARACTER_PROFILES[0]);
  const [selectedColoringPage, setSelectedColoringPage] = useState<'coco' | 'balloon'>('coco');

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadSVG = () => {
    const svgElement = document.getElementById('coloring-sheet-svg');
    if (!svgElement) return;
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `coco-coloring-${selectedColoringPage}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const LIFE_LESSONS = [
    {
      title: 'Perseverance (Never Giving Up)',
      tagline: 'Attempt 1 failed, Attempt 2 failed, Attempt 3 succeeded!',
      description:
        'When Coco fell into the soft clover, Coco did not stop. Every time you make a mistake, you are just learning how to fly better.',
      icon: '🌱',
      color: 'from-amber-400 to-yellow-500',
    },
    {
      title: 'Inner Courage',
      tagline: 'Bravery does not mean you are big—it means you have heart.',
      description:
        'Coco was the smallest chick in the whole garden, but with a mighty leap of faith, Coco touched the highest branch.',
      icon: '💖',
      color: 'from-rose-400 to-pink-500',
    },
    {
      title: 'The Magic of Encouraging Words',
      tagline: 'Kind words can lift anyone higher than gravity.',
      description:
        'The Rainbow Balloon did not reach the apple for Coco—it gave Coco the kind words that made Coco believe in their own wings.',
      icon: '🎈',
      color: 'from-sky-400 to-blue-500',
    },
    {
      title: 'Joy in Friendship',
      tagline: 'Celebrating together makes every victory sweet.',
      description:
        'At the grand garden celebration, Coco shared the prize with butterflies and ladybugs under warm golden sunlight.',
      icon: '🎉',
      color: 'from-emerald-400 to-teal-500',
    },
  ];

  return (
    <div className="flex flex-col w-full max-w-5xl mx-auto px-4 py-4 space-y-8">
      {/* Gallery Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold font-fun text-white flex items-center gap-2">
          <span>🌸 Garden Friends & Life Lessons</span>
        </h2>
        <p className="text-xs text-zinc-400">
          Meet the characters, discover the heartwarming lessons of the story, and print fun coloring pages!
        </p>
      </div>

      {/* Meet the Characters Row */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-400" />
          <span>Meet the Pixar Cast</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CHARACTER_PROFILES.map((char) => (
            <div
              key={char.id}
              onClick={() => {
                setSelectedCharacter(char);
                if (char.id === 'coco') soundtrackEngine.playCocoChirp('happy');
                else if (char.id === 'balloon') soundtrackEngine.playBalloonChime();
                else soundtrackEngine.playWingFlap();
              }}
              className={`p-5 rounded-3xl border cursor-pointer transition-all ${
                selectedCharacter.id === char.id
                  ? 'bg-zinc-800 border-amber-400 ring-2 ring-amber-400/30 shadow-xl'
                  : 'bg-zinc-900 border-zinc-800 hover:bg-zinc-850'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-4xl p-2 rounded-2xl bg-zinc-950 border border-zinc-800 shadow-sm">
                  {char.avatarEmoji}
                </span>
                <div>
                  <h4 className="text-base font-bold text-white font-fun">{char.name}</h4>
                  <span className="text-xs text-amber-400 font-medium">{char.role}</span>
                </div>
              </div>

              <p className="text-xs text-zinc-300 italic mb-2">"{char.tagline}"</p>
              <p className="text-xs text-zinc-400 leading-relaxed mb-3">{char.personality}</p>

              <div className="pt-2 border-t border-zinc-800 text-[11px] text-zinc-300 flex items-center gap-1.5 font-medium">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{char.lesson}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4 Core Life Lessons */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-pink-400" />
          <span>Educational Values for Kids</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {LIFE_LESSONS.map((lesson, idx) => (
            <div
              key={idx}
              className="p-5 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-2 hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{lesson.icon}</span>
                <div>
                  <h4 className="text-sm font-bold text-white font-fun">{lesson.title}</h4>
                  <p className="text-xs text-amber-300/90 font-medium">{lesson.tagline}</p>
                </div>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed pt-1">{lesson.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Printable Coloring Sheets Section */}
      <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
              <Printer className="w-4 h-4 text-emerald-400" />
              <span>Printable Kids Coloring Sheet</span>
            </h3>
            <p className="text-xs text-zinc-400">
              Download or print this black-and-white activity sheet for children to color with crayons!
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedColoringPage('coco')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedColoringPage === 'coco'
                  ? 'bg-amber-400 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              🐥 Coco Sheet
            </button>
            <button
              onClick={() => setSelectedColoringPage('balloon')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedColoringPage === 'balloon'
                  ? 'bg-pink-400 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              🎈 Rainbow Balloon Sheet
            </button>
            <button
              onClick={handleDownloadSVG}
              className="p-2 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700 transition-colors"
              title="Download Coloring SVG"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs flex items-center gap-1.5 shadow-md hover:bg-emerald-400 transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Clean Black & White Line Art SVG Coloring Canvas */}
        <div className="w-full flex justify-center bg-white rounded-2xl p-6 border-4 border-dashed border-zinc-400/40">
          <svg
            id="coloring-sheet-svg"
            width="340"
            height="340"
            viewBox="0 0 340 340"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-black"
          >
            {/* Sheet Title */}
            <text x="170" y="30" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#000" fontFamily="sans-serif">
              COCO'S BRAVE ADVENTURE
            </text>
            <text x="170" y="48" textAnchor="middle" fontSize="11" fill="#666" fontFamily="sans-serif">
              "Never give up on your dreams!"
            </text>

            {selectedColoringPage === 'coco' ? (
              // Coco Chick Line Art
              <g transform="translate(70, 70)">
                {/* Grass tufts */}
                <path d="M10,180 L20,165 L30,180 M170,180 L180,165 L190,180" stroke="#000" strokeWidth="2.5" />

                {/* Feet */}
                <path d="M80,160 L70,180 M80,160 L80,182 M80,160 L90,180" stroke="#000" strokeWidth="3" strokeLinecap="round" />
                <path d="M120,160 L110,180 M120,160 L120,182 M120,160 L130,180" stroke="#000" strokeWidth="3" strokeLinecap="round" />

                {/* Body */}
                <ellipse cx="100" cy="120" rx="55" ry="45" stroke="#000" strokeWidth="3.5" fill="#fff" />

                {/* Wings */}
                <ellipse cx="48" cy="115" rx="16" ry="24" transform="rotate(-15 48 115)" stroke="#000" strokeWidth="3" fill="#fff" />
                <ellipse cx="152" cy="115" rx="16" ry="24" transform="rotate(15 152 115)" stroke="#000" strokeWidth="3" fill="#fff" />

                {/* Head */}
                <circle cx="100" cy="65" r="42" stroke="#000" strokeWidth="3.5" fill="#fff" />

                {/* Head Tuft */}
                <path d="M100,23 Q94,5 102,2 Q108,5 102,23" stroke="#000" strokeWidth="2.5" fill="#fff" />

                {/* Big Eyes */}
                <ellipse cx="85" cy="60" rx="9" ry="12" stroke="#000" strokeWidth="3" fill="#fff" />
                <ellipse cx="115" cy="60" rx="9" ry="12" stroke="#000" strokeWidth="3" fill="#fff" />
                <circle cx="83" cy="56" r="4" fill="#000" />
                <circle cx="113" cy="56" r="4" fill="#000" />

                {/* Cheeks */}
                <ellipse cx="72" cy="72" rx="7" ry="5" stroke="#000" strokeWidth="1.5" strokeDasharray="3 3" />
                <ellipse cx="128" cy="72" rx="7" ry="5" stroke="#000" strokeWidth="1.5" strokeDasharray="3 3" />

                {/* Beak */}
                <polygon points="94,70 106,70 100,82" stroke="#000" strokeWidth="2.5" fill="#fff" />

                {/* Red Apple held by Coco */}
                <circle cx="100" cy="100" r="14" stroke="#000" strokeWidth="2.5" fill="#fff" />
                <path d="M100,86 C102,80 106,78 108,76" stroke="#000" strokeWidth="2" />
              </g>
            ) : (
              // Rainbow Balloon Line Art
              <g transform="translate(70, 70)">
                {/* String */}
                <path d="M100,160 Q105,180 95,200 T100,220" stroke="#000" strokeWidth="2" strokeDasharray="4 2" />
                <polygon points="95,155 105,155 102,162 98,162" stroke="#000" strokeWidth="2" fill="#fff" />

                {/* Balloon Body with Rainbow Stripe Sections to Color */}
                <ellipse cx="100" cy="85" rx="65" ry="75" stroke="#000" strokeWidth="4" fill="#fff" />
                <path d="M55,45 Q100,15 145,45" stroke="#000" strokeWidth="2" />
                <path d="M40,80 Q100,50 160,80" stroke="#000" strokeWidth="2" />
                <path d="M45,115 Q100,85 155,115" stroke="#000" strokeWidth="2" />

                {/* Cute Eyes & Smile */}
                <ellipse cx="85" cy="80" rx="8" ry="11" stroke="#000" strokeWidth="3" fill="#fff" />
                <ellipse cx="115" cy="80" rx="8" ry="11" stroke="#000" strokeWidth="3" fill="#fff" />
                <circle cx="83" cy="76" r="3.5" fill="#000" />
                <circle cx="113" cy="76" r="3.5" fill="#000" />
                <path d="M92,94 Q100,102 108,94" stroke="#000" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};
