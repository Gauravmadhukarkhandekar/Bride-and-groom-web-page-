/* ==========================================================================
   PHOTOS — Dr. Akshay & Dr. Prutha
   Replace the `src` paths below with your real wedding, engagement,
   pre-wedding, individual, and family photographs in `assets/img/`.
   ========================================================================== */
window.PHOTOS = {
  // Hero & featured portraits
  hero: {
    src: "assets/img/hero-couple.jpg",
    r: "3 / 4.15",
    c: "couple",
    alt: "Dr. Akshay and Dr. Prutha — wedding portrait",
  },
  bride: {
    src: "assets/img/bride.jpg",
    r: "3 / 4",
    c: "individual",
    alt: "Dr. Prutha Prakash Kalyani — The Bride",
  },
  groom: {
    src: "assets/img/groom.jpg",
    r: "3 / 4",
    c: "individual",
    alt: "Dr. Akshay Appasaheb Patil — The Groom",
  },
  together: {
    src: "assets/img/hero-couple.jpg",
    r: "3 / 4.1",
    c: "couple",
    alt: "Dr. Akshay and Dr. Prutha together",
  },
  footer: {
    src: "assets/img/prewedding.jpg",
    r: "3 / 4",
    c: "couple",
    alt: "Dr. Akshay and Dr. Prutha smiling together",
  },

  // Story chapters (How We Met & Engagement on 3 Nov 2026)
  story1: {
    src: "assets/img/prewedding.jpg",
    r: "3 / 4",
    c: "couple",
    alt: "Where two strangers became each other's favourite person",
  },
  story2: {
    src: "assets/img/hero-couple.jpg",
    r: "3 / 4",
    c: "prewedding",
    alt: "Growing closer with every conversation and shared smile",
  },
  story3: {
    src: "assets/img/engagement.jpg",
    r: "3 / 4",
    c: "engagement",
    alt: "Engagement ceremony on 3rd November 2026",
  },
  story4: {
    src: "assets/img/prewedding.jpg",
    r: "3 / 4",
    c: "engagement",
    alt: "A lifelong promise surrounded by family blessings",
  },

  // Gallery frames (swap with your real photos & add more keys as desired!)
  // Categories (c): "individual" | "couple" | "engagement" | "prewedding" | "family"
  g_bride_1: {
    src: "assets/img/bride.jpg",
    r: "3 / 4",
    c: "individual",
    alt: "Dr. Prutha — Bridal portrait",
    caption: "The Bride · Dr. Prutha",
  },
  g_groom_1: {
    src: "assets/img/groom.jpg",
    r: "3 / 4",
    c: "individual",
    alt: "Dr. Akshay — Groom portrait",
    caption: "The Groom · Dr. Akshay",
  },
  g_couple_1: {
    src: "assets/img/hero-couple.jpg",
    r: "3 / 4",
    c: "couple",
    alt: "Dr. Akshay & Dr. Prutha under the floral arch",
    caption: "Together Forever",
  },
  g_eng_1: {
    src: "assets/img/engagement.jpg",
    r: "3 / 4",
    c: "engagement",
    alt: "Sakharpuda ring exchange — 3 November 2026",
    caption: "The Ring · 3 Nov 2026",
  },
  g_pre_1: {
    src: "assets/img/prewedding.jpg",
    r: "4 / 3",
    c: "prewedding",
    alt: "Golden hour pre-wedding stroll",
    caption: "Golden Hour Walk",
  },
  g_couple_2: {
    src: "assets/img/prewedding.jpg",
    r: "3 / 4",
    c: "couple",
    alt: "Hand in hand into forever",
    caption: "Every Shared Smile",
  },
  g_eng_2: {
    src: "assets/img/hero-couple.jpg",
    r: "4 / 5",
    c: "engagement",
    alt: "Engagement celebration with warm lights",
    caption: "Sakharpuda Evening",
  },
  g_family_1: {
    src: "assets/img/engagement.jpg",
    r: "4 / 3",
    c: "family",
    alt: "Patil & Kalyani families celebrating together",
    caption: "With Family Blessings",
  },
};

// Order of frames in the filterable Photo Gallery
window.GALLERY = [
  "g_couple_1",
  "g_bride_1",
  "g_eng_1",
  "g_groom_1",
  "g_pre_1",
  "g_couple_2",
  "g_eng_2",
  "g_family_1",
];

// Order of frames in the Golden Hour horizontal reel
window.REEL = [
  "g_pre_1",
  "g_couple_1",
  "g_bride_1",
  "g_eng_1",
  "g_groom_1",
  "g_couple_2",
];
