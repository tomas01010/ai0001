import { StoryAct, StoryScene, CharacterProfile } from '../types/story';

export const STORY_SCENES: StoryScene[] = [
  {
    id: 'scene-1',
    actId: 1,
    actNumber: 1,
    actTitle: 'The Quiet Garden',
    sceneNumber: 1,
    title: 'A Little Chick in a Big Garden',
    narration:
      'In a magical garden where morning dew sparkles like diamonds, a tiny yellow chick named Coco walked slowly along a flower-lined path. The garden was glowing with golden sunlight, yet Coco felt very small and very alone.',
    durationSeconds: 14,
    mood: 'Melancholic, gentle, peaceful',
    visualDescription:
      'Pixar 3D style. A lush whimsical garden at golden sunrise. Giant lavender blossoms, glowing bluebells, and morning dew drops. Coco, an ultra-fluffy yellow chick with oversized glossy eyes and tiny orange feet, walks with head tilted downward.',
    visualState: {
      cocoMood: 'sad',
      balloonVisible: false,
      balloonGlow: 0,
      appleReachable: false,
      weather: 'sunrise',
      petalCount: 16,
    },
    keyTakeaway: 'Sometimes we feel small, but every big journey begins with a single step.',
  },
  {
    id: 'scene-2',
    actId: 1,
    actNumber: 1,
    actTitle: 'The Quiet Garden',
    sceneNumber: 2,
    title: 'Butterflies That Dance Too High',
    narration:
      'Two painted butterflies fluttered playfully over the sweet pea trellises. Coco looked up, longing to jump and flutter alongside them, but Coco sighed softly: "My wings are so small... I cannot fly like they do."',
    dialogue: {
      speaker: 'Coco',
      text: 'My wings are so tiny... Can someone as little as me do something truly wonderful?',
      emotion: 'sad',
    },
    durationSeconds: 14,
    mood: 'Longing, gentle empathy',
    visualDescription:
      'Close-up on Coco sitting beside a mossy river stone. Delicate yellow down feathers ruffle in a warm breeze. Colorful butterflies swirl high above under volumetric god-rays.',
    visualState: {
      cocoMood: 'curious',
      balloonVisible: false,
      balloonGlow: 0,
      appleReachable: false,
      weather: 'dappled',
      petalCount: 22,
    },
    keyTakeaway: 'It is okay to feel doubtful, but our story has only just begun.',
  },
  {
    id: 'scene-3',
    actId: 2,
    actNumber: 2,
    actTitle: 'A Glowing Friend',
    sceneNumber: 3,
    title: 'The Descending Rainbow Light',
    narration:
      'Suddenly, a soft musical chiming filled the garden. Down through the emerald tree canopy drifted a wondrous, glowing Rainbow Balloon! Its translucent body sparkled with iridescent pinks, golds, and sky-blues, and two warm, friendly eyes blinked gently at Coco.',
    durationSeconds: 15,
    mood: 'Wonder, enchantment, warmth',
    visualDescription:
      'A luminous, spherical rainbow balloon slowly descends through sunlit tree leaves. It casts prismatic rainbow reflections onto the clover below. Its cartoon Pixar eyes beam with affectionate kindness.',
    visualState: {
      cocoMood: 'curious',
      balloonVisible: true,
      balloonGlow: 0.8,
      appleReachable: false,
      weather: 'sparkle',
      petalCount: 28,
    },
    keyTakeaway: 'When we least expect it, kindness appears to light our way.',
  },
  {
    id: 'scene-4',
    actId: 2,
    actNumber: 2,
    actTitle: 'A Glowing Friend',
    sceneNumber: 4,
    title: 'Words of Brave Encouragement',
    narration:
      'The magical balloon floated down until it was right beside Coco. In a voice as soothing as warm honey and gentle winds, it whispered: "Hello, little Coco! Do not worry if your wings feel tiny today. Bravery does not mean you are big—it means you never give up!"',
    dialogue: {
      speaker: 'Rainbow Balloon',
      text: 'Hello Coco! You have a mighty heart inside that soft yellow fluff. Be brave, little friend, and never give up!',
      emotion: 'encouraging',
    },
    durationSeconds: 16,
    mood: 'Inspiring, uplifting, heartwarming',
    visualDescription:
      'Eye-to-eye angle between Coco and the glowing Rainbow Balloon. Coco tilts head in surprise and wonder; feathers perk up. The balloon pulses softly with rainbow light ripples.',
    visualState: {
      cocoMood: 'hoping',
      balloonVisible: true,
      balloonGlow: 1.0,
      appleReachable: false,
      weather: 'sparkle',
      petalCount: 30,
    },
    keyTakeaway: 'Courage is not the absence of fear, but the decision to try anyway.',
  },
  {
    id: 'scene-5',
    actId: 3,
    actNumber: 3,
    actTitle: 'The Apple in the Tree',
    sceneNumber: 5,
    title: 'Attempt 1: The Tiny Flap',
    attemptNumber: 1,
    narration:
      'High up on the grand Apple Tree hung a shiny, ruby-red apple. "I want to reach it!" Coco chirped. Coco bent tiny knees and gave a brave hop—*WHOOSH!* But Coco only rose a few inches before tumbling gently into a patch of soft clover. Attempt one was a flop!',
    dialogue: {
      speaker: 'Coco',
      text: 'Oof! The branch is so high, and my hop was so little... Should I stop?',
      emotion: 'sad',
    },
    durationSeconds: 16,
    mood: 'Playful, comical tumble, compassionate',
    visualDescription:
      'Pixar comic timing. Coco crouches with funny determination, jumps with flailing little wings, and lands rear-first with a gentle bounce into plush green clover. Dandelions fluff around Coco.',
    visualState: {
      cocoMood: 'jumping1',
      balloonVisible: true,
      balloonGlow: 0.9,
      appleReachable: true,
      weather: 'sunlit',
      petalCount: 20,
    },
    keyTakeaway: 'Failing on the first try is just the first step of learning!',
  },
  {
    id: 'scene-6',
    actId: 3,
    actNumber: 3,
    actTitle: 'The Apple in the Tree',
    sceneNumber: 6,
    title: 'Attempt 2: Closer Than Before',
    attemptNumber: 2,
    narration:
      'The Rainbow Balloon smiled warmly: "You were closer this time! Take a deep breath, Coco. Flap with rhythm!" Coco shook off the dandelion seeds, ran with speedy little footsteps, and LEAPED! *SWISH!* Coco’s wingtip grazed a green apple leaf! But gravity tugged, and Coco slid down into the moss.',
    dialogue: {
      speaker: 'Rainbow Balloon',
      text: 'Look at that! You touched the leaf! One more breath, Coco—your wings are stronger than you think!',
      emotion: 'encouraging',
    },
    durationSeconds: 16,
    mood: 'Excitement, suspense, rising hope',
    visualDescription:
      'Dynamic low-angle slow motion. Coco leaping with outstretched wings; sunlight glowing through the translucent yellow feathers. The red apple is just inches away from Coco’s little beak.',
    visualState: {
      cocoMood: 'jumping2',
      balloonVisible: true,
      balloonGlow: 1.0,
      appleReachable: true,
      weather: 'sunlit',
      petalCount: 25,
    },
    keyTakeaway: 'Every mistake gets you one inch closer to your goal.',
  },
  {
    id: 'scene-7',
    actId: 4,
    actNumber: 4,
    actTitle: 'The Brave Triumph',
    sceneNumber: 7,
    title: 'Attempt 3: The Golden Leap!',
    attemptNumber: 3,
    narration:
      'Coco stood tall. Coco did not look down. Together with the Rainbow Balloon and friends cheering, Coco sprinted across the moss! With a mighty chirp and a whirlwind flap of brave wings, Coco launched skyward! A golden breeze swept beneath Coco—*SNAP!* Coco’s beak caught the golden stem of the red apple!',
    dialogue: {
      speaker: 'Coco',
      text: 'I did it! I held on! I really reached the red apple!',
      emotion: 'triumphant',
    },
    durationSeconds: 18,
    mood: 'Exhilarating, triumphant, pure joy',
    visualDescription:
      'Heroic cinematic camera swoop. Golden sunburst behind Coco holding the gorgeous ruby apple. Golden sparkles and confetti burst around the tree branch. Coco’s eyes beam with confidence.',
    visualState: {
      cocoMood: 'triumphant',
      balloonVisible: true,
      balloonGlow: 1.0,
      appleReachable: true,
      weather: 'golden_hour',
      petalCount: 40,
    },
    keyTakeaway: 'When you believe in yourself and refuse to quit, magic happens!',
  },
  {
    id: 'scene-8',
    actId: 5,
    actNumber: 5,
    actTitle: 'The Grand Celebration',
    sceneNumber: 8,
    title: 'Dancing in the Sunbeams',
    narration:
      'Coco floated gently down to earth with the prize. The Rainbow Balloon spun with glittering rainbows, the butterflies danced in figure eights, and all the garden friends gathered to celebrate. Coco was no longer sad or shy—Coco was proud, happy, and ready for whatever adventure tomorrow brings!',
    dialogue: {
      speaker: 'Rainbow Balloon',
      text: 'You did it, Coco! Always remember: you are braver than you believe and stronger than you seem!',
      emotion: 'joyful',
    },
    durationSeconds: 18,
    mood: 'Celebratory, euphoric, heartwarming, full of love',
    visualDescription:
      'Wide Pixar panoramic shot. Coco standing on a mossy boulder holding the apple, surrounded by glowing butterflies, dancing ladybugs, and the radiant Rainbow Balloon showering rainbow confetti in the afternoon sunlight.',
    visualState: {
      cocoMood: 'celebrating',
      balloonVisible: true,
      balloonGlow: 1.0,
      appleReachable: true,
      weather: 'sparkle',
      petalCount: 50,
    },
    keyTakeaway: 'Celebrate your victories with friends and carry your courage forever.',
  },
];

export const STORY_ACTS: StoryAct[] = [
  {
    id: 1,
    actNumber: 1,
    title: 'Act I: The Quiet Garden',
    tagline: 'Little Coco walks sadly, feeling too small for the world.',
    scenes: STORY_SCENES.filter((s) => s.actId === 1),
  },
  {
    id: 2,
    actNumber: 2,
    title: 'Act II: The Magical Balloon',
    tagline: 'A glowing rainbow friend arrives with gentle words of courage.',
    scenes: STORY_SCENES.filter((s) => s.actId === 2),
  },
  {
    id: 3,
    actNumber: 3,
    title: 'Act III: The Apple in the Tree',
    tagline: 'Attempt 1 and Attempt 2: Learning that falling is part of flying.',
    scenes: STORY_SCENES.filter((s) => s.actId === 3),
  },
  {
    id: 4,
    actNumber: 4,
    title: 'Act IV: The Brave Triumph',
    tagline: 'Attempt 3: Flapping with heart and soaring to the high branch!',
    scenes: STORY_SCENES.filter((s) => s.actId === 4),
  },
  {
    id: 5,
    actNumber: 5,
    title: 'Act V: Garden Celebration',
    tagline: 'Friends rejoice together in golden sunlight and rainbow confetti.',
    scenes: STORY_SCENES.filter((s) => s.actId === 5),
  },
];

export const CHARACTER_PROFILES: CharacterProfile[] = [
  {
    id: 'coco',
    name: 'Coco the Chick',
    role: 'Our Brave Little Hero',
    avatarEmoji: '🐥',
    tagline: 'Small wings, giant heart.',
    personality: 'Curious, sensitive, determined, cuddly, and deeply resilient.',
    lesson: 'Never give up when things feel high or hard. Every try makes you stronger.',
    voiceStyle: 'Adorable, sweet, tender, expressive chirps and giggles.',
    colorScheme: {
      primary: '#FDE047',
      secondary: '#F59E0B',
      accent: '#EF4444',
    },
  },
  {
    id: 'balloon',
    name: 'The Rainbow Balloon',
    role: 'Magical Mentor & Friend',
    avatarEmoji: '🎈',
    tagline: 'Floating courage with a smile.',
    personality: 'Patient, warm, empathetic, glowing with infinite positive encouragement.',
    lesson: 'Kind words can lift anyone higher than gravity can pull them down.',
    voiceStyle: 'Soothing, gentle, melodic chime overtones, friendly storybook guide.',
    colorScheme: {
      primary: '#38BDF8',
      secondary: '#A855F7',
      accent: '#EC4899',
    },
  },
  {
    id: 'bella',
    name: 'Bella Butterfly',
    role: 'Garden Cheerleader',
    avatarEmoji: '🦋',
    tagline: 'Dancing on sunbeams.',
    personality: 'Playful, fluttery, energetic, loves celebrating every little victory.',
    lesson: 'Friends who cheer for each other make the whole garden bloom.',
    voiceStyle: 'Light, breezy, cheerful giggles.',
    colorScheme: {
      primary: '#F472B6',
      secondary: '#818CF8',
      accent: '#34D399',
    },
  },
];

export const CREATOR_PRESETS = [
  {
    title: 'Coco & Butterfly Friends',
    prompt:
      '4K Pixar 3D animation of cute little yellow chick Coco laughing and chasing sparkling blue and orange butterflies across a field of giant sunlit daisies, morning dew, ultra fluffy feathers, cinematic lighting.',
    tags: ['Garden', 'Playful', 'Butterflies'],
  },
  {
    title: 'Rainbow Balloon Night Glow',
    prompt:
      'Pixar style magical evening garden, glowing translucent rainbow balloon floating gently among glowing fireflies, casting pastel iridescent light on sleepy Coco nestled in a soft clover flower bed.',
    tags: ['Magical', 'Bedtime', 'Fireflies'],
  },
  {
    title: 'The Great Apple Feast',
    prompt:
      'Cute yellow chick Coco sharing juicy red apple slices with tiny garden bunny rabbits and ladybugs on a mossy picnic log, warm golden hour sunshine, Pixar 3D family friendly.',
    tags: ['Friendship', 'Celebration', 'Wholesome'],
  },
  {
    title: 'Coco Learns to Glide',
    prompt:
      'Coco the fluffy chick gliding on a giant maple leaf surfboard across a crystal-clear garden pond, Rainbow Balloon floating beside waving happily, water ripples with rainbow caustics, Pixar Disney 3D.',
    tags: ['Adventure', 'Action', 'Water'],
  },
];
