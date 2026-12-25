import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Video,
  Image as ImageIcon,
  Download,
  Play,
  RotateCw,
  Wand2,
  Film,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { AspectRatio, GeneratedVideoClip } from '../types/story';
import { CREATOR_PRESETS } from '../data/storyScenes';
import { soundtrackEngine } from '../services/soundtrackEngine';

interface CreatorStudioProps {
  aspectRatio: AspectRatio;
  onToggleAspectRatio: () => void;
}

export const CreatorStudio: React.FC<CreatorStudioProps> = ({
  aspectRatio,
  onToggleAspectRatio,
}) => {
  const [activeTab, setActiveTab] = useState<'text-to-video' | 'animate-photo'>('text-to-video');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [videoDuration, setVideoDuration] = useState<'5s' | '10s'>('5s');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  // Animate Photo states
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [motionStyle, setMotionStyle] = useState<string>(
    'Gentle playful breeze and sparkling rainbow light'
  );

  // Clips state
  const [clips, setClips] = useState<GeneratedVideoClip[]>([]);
  const [selectedClip, setSelectedClip] = useState<GeneratedVideoClip | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Initialize with initial preset
  useEffect(() => {
    setCustomPrompt(CREATOR_PRESETS[0].prompt);
  }, []);

  // Fetch existing clips from server
  useEffect(() => {
    fetch('/api/video/clips')
      .then((res) => res.json())
      .then((data) => {
        if (data.clips && data.clips.length > 0) {
          setClips(data.clips);
          setSelectedClip(data.clips[0]);
        }
      })
      .catch(() => {});
  }, []);

  const handleSelectPreset = (index: number) => {
    setSelectedPresetIndex(index);
    setCustomPrompt(CREATOR_PRESETS[index].prompt);
    soundtrackEngine.playBalloonChime();
  };

  // Text-to-Video generation handler
  const handleGenerateTextVideo = async () => {
    if (!customPrompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setGenerationProgress(10);
    setErrorNotice(null);
    soundtrackEngine.playWingFlap();

    const progressMessages = [
      'Calling Gemini Omni Flash...',
      'Painting vibrant Pixar colors...',
      'Polishing yellow chick feathers...',
      'Adding volumetric golden sunbeams...',
      'Assembling 4K animation frames...',
    ];

    let step = 0;
    setStatusMessage(progressMessages[0]);
    const progressTimer = setInterval(() => {
      setGenerationProgress((prev) => {
        const next = Math.min(92, prev + 12);
        step = (step + 1) % progressMessages.length;
        setStatusMessage(progressMessages[step]);
        return next;
      });
    }, 1800);

    try {
      const res = await fetch('/api/video/generate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: customPrompt,
          aspectRatio,
          duration: videoDuration,
        }),
      });

      clearInterval(progressTimer);
      const data = await res.json();

      if (data.clip) {
        setGenerationProgress(100);
        setStatusMessage('Generation Complete! ✨');
        setClips((prev) => [data.clip, ...prev]);
        setSelectedClip(data.clip);
        soundtrackEngine.playVictoryCelebration();
      } else {
        throw new Error(data.error || 'Failed to generate clip');
      }
    } catch (err: unknown) {
      clearInterval(progressTimer);
      const msg = err instanceof Error ? err.message : 'Video generation failed';
      setErrorNotice(msg);
      console.warn('Text-to-video error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle Photo upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedImage(reader.result as string);
        soundtrackEngine.playBalloonChime();
      };
      reader.readAsDataURL(file);
    }
  };

  // Animate photo / drawing handler
  const handleAnimateImage = async () => {
    if (!uploadedImage || isGenerating) return;

    setIsGenerating(true);
    setGenerationProgress(15);
    setErrorNotice(null);
    soundtrackEngine.playWingFlap();

    setStatusMessage('Omni Flash is breathing magical motion into your artwork...');
    const progressTimer = setInterval(() => {
      setGenerationProgress((prev) => Math.min(90, prev + 14));
    }, 1800);

    try {
      const res = await fetch('/api/video/animate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: uploadedImage,
          motionPrompt: motionStyle,
          aspectRatio,
        }),
      });

      clearInterval(progressTimer);
      const data = await res.json();

      if (data.clip) {
        setGenerationProgress(100);
        setStatusMessage('Animation Complete! ✨');
        setClips((prev) => [data.clip, ...prev]);
        setSelectedClip(data.clip);
        soundtrackEngine.playVictoryCelebration();
      } else {
        throw new Error(data.error || 'Failed to animate artwork');
      }
    } catch (err: unknown) {
      clearInterval(progressTimer);
      const msg = err instanceof Error ? err.message : 'Animation failed';
      setErrorNotice(msg);
      console.warn('Image animation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col w-full max-w-5xl mx-auto px-4 py-4 space-y-6">
      {/* Studio Header & Aspect Ratio Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-fun text-white flex items-center gap-2">
            <span>✨ Kids Creator Studio</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold">
              gemini-omni-1.1-flash
            </span>
          </h2>
          <p className="text-xs text-zinc-400">
            Generate new 4K Pixar video scenes from your imagination or animate your drawings!
          </p>
        </div>

        {/* Framing & Model Config */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleAspectRatio}
            className="px-3 py-1.5 rounded-xl bg-zinc-800 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors border border-zinc-700"
          >
            {aspectRatio === '9:16' ? '📱 9:16 Shorts' : '🖥️ 16:9 Landscape'}
          </button>
        </div>
      </div>

      {/* Mode Navigation Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-zinc-900 rounded-2xl border border-zinc-800">
        <button
          onClick={() => setActiveTab('text-to-video')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs md:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            activeTab === 'text-to-video'
              ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-zinc-950 shadow-md'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
          }`}
        >
          <Film className="w-4 h-4" />
          <span>Story Idea to Video (Text-to-Video)</span>
        </button>
        <button
          onClick={() => setActiveTab('animate-photo')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs md:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            activeTab === 'animate-photo'
              ? 'bg-gradient-to-r from-pink-400 to-rose-400 text-zinc-950 shadow-md'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Animate My Drawing / Photo</span>
        </button>
      </div>

      {/* Main Studio Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Generator Controls */}
        <div className="lg:col-span-7 space-y-4">
          {activeTab === 'text-to-video' ? (
            <div className="p-5 rounded-3xl bg-zinc-900/90 border border-zinc-800 space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-2">
                  Choose a Story Inspiration Card:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CREATOR_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectPreset(idx)}
                      className={`p-3 rounded-2xl text-left border transition-all ${
                        selectedPresetIndex === idx
                          ? 'bg-amber-400/10 border-amber-400/60 ring-2 ring-amber-400/30'
                          : 'bg-zinc-800/60 border-zinc-700/60 hover:bg-zinc-800'
                      }`}
                    >
                      <h4 className="text-xs font-bold text-white mb-1">{preset.title}</h4>
                      <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                        {preset.prompt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Prompt Box */}
              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1.5">
                  Scene Prompt & Details:
                </label>
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  rows={3}
                  placeholder="Describe your magical scene with Coco and friends..."
                  className="w-full p-3.5 rounded-2xl bg-zinc-950 border border-zinc-700 text-zinc-100 text-xs md:text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 resize-none"
                />
              </div>

              {/* Duration & Generate Button */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400">Duration:</span>
                  {(['5s', '10s'] as const).map((dur) => (
                    <button
                      key={dur}
                      onClick={() => setVideoDuration(dur)}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                        videoDuration === dur
                          ? 'bg-amber-400 text-zinc-950 font-bold'
                          : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {dur}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleGenerateTextVideo}
                  disabled={isGenerating || !customPrompt.trim()}
                  className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-zinc-950 font-bold text-xs md:text-sm flex items-center gap-2 shadow-lg shadow-amber-400/20 hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {isGenerating ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>Generating 4K Video...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      <span>Generate Scene</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* Animate Drawing / Photo Panel */
            <div className="p-5 rounded-3xl bg-zinc-900/90 border border-zinc-800 space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-2">
                  Upload a Child’s Drawing or Photo:
                </label>
                <div className="relative border-2 border-dashed border-zinc-700 hover:border-pink-400 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-zinc-950/60">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  {uploadedImage ? (
                    <div className="flex flex-col items-center gap-2">
                      <img
                        src={uploadedImage}
                        alt="Uploaded preview"
                        className="max-h-36 rounded-xl object-contain shadow-md"
                      />
                      <span className="text-xs text-pink-300 font-semibold">
                        Artwork uploaded! Tap to choose a different image.
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-zinc-400">
                      <ImageIcon className="w-8 h-8 text-pink-400" />
                      <span className="text-xs font-semibold text-zinc-200">
                        Click or drag a drawing of Coco, flowers, or friends
                      </span>
                      <span className="text-[11px] text-zinc-500">PNG, JPG up to 10MB</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Motion Style Selection */}
              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-2">
                  Choose Motion Style:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { title: 'Gentle Breeze', prompt: 'Gentle breeze rippling flowers and falling petals' },
                    { title: 'Joyful Hop', prompt: 'Playful bouncy hopping animation with fluttering wings' },
                    { title: 'Rainbow Flight', prompt: 'Floating up into the sunlit sky with glowing sparkles' },
                  ].map((style, idx) => (
                    <button
                      key={idx}
                      onClick={() => setMotionStyle(style.prompt)}
                      className={`p-2.5 rounded-xl text-left border text-xs transition-all ${
                        motionStyle === style.prompt
                          ? 'bg-pink-400/15 border-pink-400 text-pink-200 font-bold'
                          : 'bg-zinc-800/60 border-zinc-700 text-zinc-300 hover:bg-zinc-800'
                      }`}
                    >
                      {style.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={handleAnimateImage}
                  disabled={isGenerating || !uploadedImage}
                  className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-xs md:text-sm flex items-center gap-2 shadow-lg shadow-pink-500/20 hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {isGenerating ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>Animating Artwork...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Animate Artwork</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Progress Bar & Status Message */}
          {isGenerating && (
            <div className="p-4 rounded-2xl bg-zinc-900 border border-amber-400/30 space-y-2 animate-pulse">
              <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                <span>{statusMessage}</span>
                <span>{generationProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 transition-all duration-300"
                  style={{ width: `${generationProgress}%` }}
                />
              </div>
            </div>
          )}

          {errorNotice && (
            <div className="p-3.5 rounded-2xl bg-rose-950/50 border border-rose-800/60 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorNotice}</span>
            </div>
          )}
        </div>

        {/* Right Column: Video Preview & Saved Clips */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-3">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
              <Film className="w-4 h-4 text-amber-400" />
              <span>Video Output Screen</span>
            </h3>

            {/* Video Player Box */}
            <div
              className={`relative w-full rounded-2xl overflow-hidden bg-black border border-zinc-800 flex items-center justify-center ${
                aspectRatio === '9:16' ? 'aspect-[9/16] max-w-[280px] mx-auto' : 'aspect-[16/9]'
              }`}
            >
              {selectedClip?.videoData ? (
                <video
                  src={selectedClip.videoData}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="p-6 text-center space-y-3 flex flex-col items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-400 to-rose-400 flex items-center justify-center shadow-lg shadow-amber-400/20">
                    <Video className="w-6 h-6 text-zinc-950" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-zinc-200">Ready to Render</h4>
                    <p className="text-xs text-zinc-400 max-w-[200px]">
                      Select a prompt card and click "Generate Scene" to create your clip!
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Clip Information & Download Button */}
            {selectedClip && (
              <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                <div className="truncate max-w-[180px]">
                  <span className="text-zinc-200 font-bold block truncate">{selectedClip.title}</span>
                  <span className="text-zinc-400 text-[10px]">{selectedClip.duration} • 4K Pixar</span>
                </div>

                {selectedClip.videoData && (
                  <a
                    href={selectedClip.videoData}
                    download={`coco-pixar-clip-${selectedClip.id}.mp4`}
                    className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Saved Clips History */}
          {clips.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Generated Scene Reel ({clips.length}):
              </h4>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {clips.map((clip) => (
                  <button
                    key={clip.id}
                    onClick={() => setSelectedClip(clip)}
                    className={`shrink-0 w-28 p-2 rounded-xl text-left border transition-all ${
                      selectedClip?.id === clip.id
                        ? 'bg-amber-400/20 border-amber-400 ring-2 ring-amber-400/30'
                        : 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800'
                    }`}
                  >
                    <div className="w-full h-14 rounded-lg bg-gradient-to-br from-amber-400 via-rose-400 to-sky-400 flex items-center justify-center mb-1.5 shadow-xs">
                      <Play className="w-4 h-4 text-zinc-950 fill-current opacity-80" />
                    </div>
                    <span className="text-[11px] font-bold text-zinc-200 block truncate">
                      {clip.title}
                    </span>
                    <span className="text-[10px] text-zinc-400">{clip.duration}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
