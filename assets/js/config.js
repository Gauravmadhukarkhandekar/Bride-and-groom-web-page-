/* ==========================================================================
   WEDDING DETAILS — Dr. Akshay & Dr. Prutha
   Edit this file to update names, dates, venue, events, or RSVP settings.
   Times are India Standard Time (+05:30). Guests abroad still see IST.
   ========================================================================== */
window.WEDDING = {
  groom: {
    firstName: "Akshay",
    fullName: "Dr. Akshay Appasaheb Patil",
    relation: "Son of",
    parents: "Dr. Appasaheb Patil & Dr. Sharmila Patil",
    intro:
      "Meet Dr. Akshay — a dedicated physician by profession, an athlete at heart, and a true sports enthusiast! A loving son, and a wonderful human being, and now all set to embark on the most beautiful journey of his life — a lifetime of love, laughter and togetherness!",
  },
  bride: {
    firstName: "Prutha",
    fullName: "Dr. Prutha Prakash Kalyani",
    relation: "Daughter of",
    parents: "Dr. Prakash Kalyani & Dr. Parinita Kalyani",
    intro:
      "Meet Dr. Prutha Kalyani — a gynecologist by profession, artist by passion and a dancer at heart! A loving daughter, and a girl who believes in finding joy in the little things. With dreams in her eyes, love in her heart, and a beautiful new chapter waiting to unfold, she's all set to begin her forever!",
  },

  // Vivah muhurt — drives the countdown and every date on the page
  muhurt: "2027-01-29T12:37:00+05:30",

  // Engagement / Sakharpuda date
  engagement: "2026-11-03",

  hashtag: "#AkshayWedsPrutha",

  venue: {
    name: "Aamrai Resort",
    city: "Kondigre, Maharashtra",
    address: "Aamrai Resort, Ichalkaranji Sangli Road, Kondigre, Maharashtra 416121",
    maps: "https://maps.app.goo.gl/MefdBGUzu6DEgX5D6?g_st=ac",
    embed:
      "https://www.google.com/maps?q=Aamrai%20Resort%2C%20Ichalkaranji%20Sangli%20Road%2C%20Kondigre%2C%20Maharashtra%20416121&z=15&output=embed",
  },

  hosts: "The Patil & Kalyani Families",

  // Optional: path to your own song, e.g. "assets/audio/song.mp3".
  // Leave empty ("") to use the built-in ambient tanpura drone instead.
  music: "",

  // RSVP configuration
  // Optional: add a WhatsApp number (with country code, digits only, e.g. "919876543210")
  // or a Formspree / Google Apps Script endpoint URL to collect RSVPs online.
  rsvp: {
    whatsappNumber: "",
    endpoint: "",
  },

  // Admin Photo Manager PIN (open admin.html to upload & arrange photos)
  adminPin: "2901",

  // Functions shown in the Events section (all at the main venue unless overridden).
  // icon: kalash | diya | leaf | music | bowl | star | steps
  events: [
    {
      id: "vida-poojan",
      en: "Vida Poojan",
      sub: "Auspicious beginning & blessings",
      icon: "diya",
      swatch: "#d97706",
      start: "2027-01-28T15:00:00+05:30",
      end: "2027-01-28T17:00:00+05:30",
      note: "A sacred traditional ritual invoking blessings of the elders and deities as the wedding festivities begin.",
    },
    {
      id: "sangeet",
      en: "Sangeet",
      sub: "Music, dance & celebration",
      icon: "music",
      swatch: "#a3172f",
      start: "2027-01-28T18:00:00+05:30",
      end: "2027-01-28T21:30:00+05:30",
      note: "An unforgettable evening of melodies, lively performances, and dancing with family and friends.",
    },
    {
      id: "haldi",
      en: "Haldi",
      sub: "The golden turmeric ceremony",
      icon: "bowl",
      swatch: "#eab308",
      start: "2027-01-28T22:00:00+05:30",
      end: "2027-01-28T23:45:00+05:30",
      note: "Turmeric, marigold petals, laughter and heartfelt blessings for a radiant glow.",
    },
    {
      id: "wedding",
      en: "The Wedding",
      sub: "Vivah Muhurt · Mangalashtak",
      icon: "kalash",
      main: true,
      start: "2027-01-29T12:37:00+05:30",
      end: "2027-01-29T15:30:00+05:30",
      note: "Antarpat, Mangalashtak, Saptapadi and blessings at the auspicious Vivah Muhurt.",
    },
    {
      id: "reception",
      en: "Reception",
      sub: "Evening gala & dinner",
      icon: "star",
      swatch: "#135148",
      start: "2027-01-29T19:00:00+05:30",
      end: "2027-01-29T22:30:00+05:30",
      note: "Join us for an elegant evening of celebration, warm conversations, and dining to honour the newlyweds.",
    },
  ],
};
