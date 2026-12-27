export const PORTFOLIO_DATA = {
  name: "Vivek Bhatt",
  wordmark: "vivek bhatt",
  monogram: "VB",
  roleLine: "VIDEO EDITOR • VIDEOGRAPHER • PHOTOGRAPHER",
  heroWord: "PORTFOLIO",
  aboutQuote: "I turn everyday moments into stories worth remembering.",
  aboutBio:
    "I’m Vivek Bhatt, a Video Editor, Videographer, and Photographer based in India. I focus on turning raw footage and candid moments into cohesive visual stories — blending intentional framing, rhythmic editing, clean sound design, and natural film-inspired colour grading for weddings, brands, and creators.",
  aboutMeta: [
    {
      index: "01",
      label: "GEAR & WORKFLOW",
      value: "Premiere Pro · After Effects · DaVinci Resolve · Lightroom · Photoshop",
    },
    {
      index: "02",
      label: "SPECIALITIES",
      value: "Wedding Films · Vertical Reels · Product Showcases · Colour Grading",
    },
    {
      index: "03",
      label: "BASED IN",
      value: "India (Available Worldwide)",
    },
  ],
  portrait: "/images/profile/vivek-portrait.png",
  portraitAlt: "Grayscale portrait of Vivek Bhatt",
  locationTag: "INDIA · AVAILABLE WORLDWIDE",
  handImage: "/images/hero/hand-phone.png",
  contact: {
    headlineLine1: "LET'S MAKE",
    headlineLine2: "SOMETHING.",
    email: "vivekBhatt0809@gmail.com",
    cards: [
      {
        id: "whatsapp",
        label: "WHATSAPP",
        value: "Chat Directly",
        sub: "Fastest for reel, wedding & edit enquiries",
        href: "https://wa.me/919313119830",
        external: true,
      },
      {
        id: "instagram",
        label: "INSTAGRAM",
        value: "@v_b_vlog",
        sub: "Latest reels & behind the scenes",
        href: "https://www.instagram.com/v_b_vlog/",
        external: true,
      },
      {
        id: "call",
        label: "DIRECT CALL",
        value: "+91 7069497723",
        sub: "Available for project discussions",
        href: "tel:+917069497723",
        external: false,
      },
      {
        id: "location",
        label: "LOCATION",
        value: "India",
        sub: "On-location shoots & remote editing",
        href: "https://www.google.com/maps/search/?api=1&query=Ahmedabad%2C+Gujarat%2C+India",
        external: true,
      },
    ],
  },
  footer: {
    rightText: "VIDEO EDITOR • VIDEOGRAPHER • PHOTOGRAPHER · INDIA",
  },
} as const;
