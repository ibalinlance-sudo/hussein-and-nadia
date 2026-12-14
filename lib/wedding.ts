import { DEFAULT_ORDER } from "./sections";
import type { CustomFont, FontRole, Sizes } from "./theme";
// ─────────────────────────────────────────────────────────────
//  ALL INVITATION CONTENT LIVES HERE — edit this file per client.
//  Anything saved from the dashboard (Google Sheet) wins over these defaults.
// ─────────────────────────────────────────────────────────────

export const defaultWedding = {
  groom: "Hussein",
  bride: "Nadia",
  groomFull: "Hussein Mohammed Hamad",
  brideFull: "Nadia Alcala Calipayan",
  monogram: ["H", "N"] as [string, string],
  // the couple's wreath monogram: a shape-only image used as a CSS mask, so it takes the theme colour
  // ("" = typeset initials; components/Monogram.tsx). Source: public/monogram/monogram.png
  monogramImage: "/monogram/monogram.webp",
  // the couple's script name lettering, on light paper ("" = typeset names). Source: public/monogram/couplename.png
  nameImage: "/monogram/couplename.webp",
  nameImageLight: "",
  hashtag: "", // the couple's wedding hashtag ("" hides it)

  // ISO date with Philippine timezone offset (+08:00). The ceremony time is not set yet: until it is, the date
  // starts at midnight and no time is shown anywhere (set it in the dashboard → Couple & Date, and Venues).
  dateISO: "2026-12-27T00:00:00+08:00",
  dateLabel: "December 27, 2026",
  endISO: "", // end of the reception, for search engines ("" = not given)

  meta: {
    title: "Hussein & Nadia · December 27, 2026 · Wedding Invitation",
    description: "Together with their families, Hussein & Nadia joyfully invite you to celebrate their wedding on Sunday, December 27, 2026 — ceremony at Caza Iyang Resorts, reception at Hamad Residence. Open your invitation and kindly RSVP.",
    // link preview shown in Messenger, Viber, WhatsApp, iMessage… (a typeset card in the site's colours)
    image: "/og/hussein-nadia.png",
    imageWidth: 1200, // the real size of the picture above, sent with the preview so apps can lay it out before loading it
    imageHeight: 630,
  },

  // Background music (starts when the guest opens the envelope, then loops): "Beautiful in White" (wedding rendition,
  // acoustic cover by Andre Valdez) — public/audio. Can be replaced in the dashboard (Music). "" = no music.
  music: "/audio/Beautiful%20in%20White%20-%20Wedding%20Rendition%20Soulful%20Acoustic%20Cover%20by%20Andre%20Valdez.mp3",

  ceremony: {
    label: "Ceremony",
    name: "Caza Iyang Resorts",
    address: "Poblacion, Concepcion, 5014 Iloilo",
    time: "",
    image: "ceremony",
    images: [
      "/images/details/ceremony-and-reception.png",
      "/images/details/ceremony-and-reception2.png",
      "/images/details/ceremony-and-reception3.png",
    ] as string[],
    mapUrl: "https://maps.app.goo.gl/Dk2Ugb3SExrfcqRm8",
  },
  reception: {
    label: "Reception",
    name: "Hamad Residence",
    address: "",
    time: "",
    image: "reception",
    images: [] as string[],
    mapUrl: "",
  },

  // Save the Date film (YouTube). Paste any YouTube link in the dashboard ("" hides the section).
  video: {
    url: "",
    thumbnail: "",
    eyebrow: "A little film for you",
    title: "Save the Date",
  },

  // Love story timeline. Each chapter: when, title, text and (optional) photo. The section hides itself while empty.
  // These chapters are starting words for the couple to make their own in the dashboard (Love Story).
  loveStory: {
    eyebrow: "Our love story",
    title: "Our Story",
    intro: "Every love story is beautiful, but ours is our favourite.",
    chapters: [
      { when: "The beginning", title: "Two Paths Crossed", text: "What began as a simple hello became the conversation neither of us wanted to end. Somewhere between the laughter and the long talks, we found a friend we could not imagine life without.", image: "" },
      { when: "Growing together", title: "Hand in Hand", text: "Through ordinary days and unforgettable ones, we learned each other's hearts — the quiet comforts, the shared dreams, and the little things that made home feel like a person.", image: "" },
      { when: "The question", title: "A Forever Yes", text: "With a hopeful heart and a question years in the making, one of us asked, and the other said yes — the easiest answer either of us has ever given.", image: "" },
      { when: "December 27, 2026", title: "Our Next Chapter", text: "Now, surrounded by the people we love most, we begin the greatest adventure of all. We are so grateful you are part of our story.", image: "" },
    ] as StoryChapter[],
  },

  // Order of the day (edit in the dashboard → Ceremony & Reception). Empty = not shown.
  // Times are left blank until they are confirmed; a programme without times is shown as a simple sequence.
  schedule: [
    { time: "", label: "Arrival of Guests", place: "Caza Iyang Resorts" },
    { time: "", label: "Wedding Ceremony", place: "Caza Iyang Resorts" },
    { time: "", label: "Photos with Family & Friends" },
    { time: "", label: "Reception & Dinner", place: "Hamad Residence" },
    { time: "", label: "First Dance & Celebration", place: "Hamad Residence" },
  ] as { time: string; label: string; place?: string; note?: string; icon?: string }[],

  // Where to Stay: recommended hotels for out-of-town guests (the section hides itself when the list is empty)
  accommodation: {
    eyebrow: "For Our Out-of-Town Guests",
    title: "Where to Stay",
    intro: "Travelling from afar to celebrate with us? We are so grateful, and we want you to rest well.",
    note: "Rooms may fill up around the wedding date, so we suggest booking early.",
    hotels: [] as Hotel[],
  },

  // "Explore": sights near the ceremony and reception, for guests staying a day or two.
  explore: {
    eyebrow: "While You’re in Town",
    title: "Explore",
    intro: "Staying a little longer? Here are a few places we love nearby.",
    spots: [] as Spot[],
  },

  // Color motif: Sage, Champagne & Ivory
  motif: [
    { name: "Sage", hex: "#A7B59A" },
    { name: "Champagne", hex: "#E6D5B5" },
    { name: "Ivory", hex: "#F8F3E7" },
  ],

  dressCode: {
    subtitle: "Sage, Champagne & Ivory", // under the title; "" = none
    guideImage: "/images/details/attire-guide.webp", // attire illustration (a sage suit, a champagne gown); "" = none
    showGuide: true,
    kind: "Formal Attire", // heading above the color circles; "" = none
    showMotif: true, // the color circles
    intro: "We would love to see you in soft shades of sage, champagne and ivory.", // "" = none
    showGroups: true, // the dress groups (tap to open); none are set yet
    groups: [] as DressGroup[],
  },

  // Personal letter shown when the link has ?to=<slug> (slug = full name, lowercased, dashes).
  // See /invites for every guest's personal link. The Entourage section is built from the invites
  // (role → group) and shows only Approved people.
  letter: {
    lines: [
      "Yes, you read that right!",
      "As we count down the days to saying “I do,” we keep thinking about the people who have loved us, guided us and cheered us on — the ones we want closest to us when that moment comes.",
      "You are one of them.",
    ],
    // a short paragraph for each kind of role, shown just before the question ({nickname} works here too)
    notes: {
      sponsors: "Our day would not be complete without you walking down the aisle with us.",
      honor: "You have been there through every chapter of our story. There is no one we would rather have standing right beside us when we say “I do.”",
      squad: "You have filled our lives with laughter, support and so many memories. Our day would not be complete without you walking down the aisle with us.",
      little: "We have a very special job for you on our wedding day, and we can’t wait to see you walk down the aisle!",
      special: "You hold a special place in our hearts, and we would be honored to have you play a part in our ceremony.",
    },
    signoff: "With love,",
    // message the dashboard pre-fills when you share someone's link. {nickname} {name} {role} {couple} {link}
    shareMessage:
      "Hi {nickname}! 💌\n\n{couple} have a special question for you. Open your personal invitation here:\n{link}",
  },
  // Roles you add in the dashboard (Personal Invites → Roles), each with its own heading in the Entourage.
  customRoles: [] as CustomRole[],
  // the line under "The Entourage" heading: the two families' surnames ("" = none)
  entourageFamilies: "Hamad & Calipayan",
  // The approved Entourage comes from the "Invites" tab of the Google Sheet (lib/content.ts). Empty here:
  // the section stays hidden until someone with a role is Approved.
  invites: [] as Invite[],
  // Shown under the Entourage, each person with their part (not personal invites: some also have a role above).
  crew: [] as CrewGroup[],

  invitation:
    "Together with our families, we joyfully invite you to share in our happiness as we unite in marriage and begin our new life together.",

  rsvp: {
    deadline: "December 20, 2026",
    // "A note on guests"
    message:
      "Kindly confirm your attendance through this website on or before December 20, 2026. For questions, please reach out to Hussein or Nadia.",
    maxGuests: 1,
    // "input": guests type their own name. "search": guests find their name in the guest list below
    // (encoded in the dashboard) and confirm pax, phone number and message. The list never reaches the browser.
    mode: "input" as RsvpMode,
    guestList: [] as GuestEntry[],
    // wishes wall below the RSVP: guests' messages, newest first
    showWishes: true,
    hiddenWishes: [] as string[], // submittedAt of messages hidden from the dashboard
  },

  // Reception seating, set in the dashboard (RSVP Responses). Guests look themselves up at /table
  // (the QR code at the venue door). Keyed by the guest's name, slugified, so a re-sent RSVP keeps its table.
  seating: {
    tables: {} as Record<string, string>,
    note: "Our ushers will be happy to help you find your seat.",
  },

  // The FAQs / reminders section: short titled notes. Add, edit and reorder them in the dashboard (Reminders).
  reminders: {
    title: "Gentle Reminders",
    intro: "A few notes to help everyone enjoy our celebration.",
    photos: [] as string[],
    items: [
      { title: "RSVP", text: "Kindly confirm your attendance through our website on or before December 20, 2026." },
      { title: "Attire", text: "Formal attire in soft shades of sage, champagne and ivory." },
    ] as { title: string; text: string }[],
  },

  thanks: {
    title: ["Thank You,", "from the bottom of our hearts."],
    body:
      "Thank you for being part of our special day and for celebrating this beautiful milestone with us. Your presence and love mean so much to us and are truly the greatest gifts we could ask for.",
  },

  gifts: {
    intro:
      "Your presence at our wedding is already the greatest gift we could ask for. However, should you wish to give us something more, a monetary gift would be greatly appreciated as we begin this new chapter of our lives together.",
    // accountNumber may be masked ("****7060"): it is then shown as is, without a "Copy number" button
    accounts: [] as { bank: string; accountName: string; accountNumber: string; qr: string }[], // the section hides itself until an account is added
  },

  // Wedding playlist: a few favourite songs (YouTube links). The section hides itself until a valid link is added.
  playlist: {
    intro: "A few of the songs that carried us here. Press play — the background music will wait for you.",
    songs: [] as { title: string; artist: string; url: string }[],
  },

  // Snap & Share: page QR, share buttons and guest photo uploads (saved privately to a "Guest Photos" Drive folder).
  // albumUrl (optional): a shared album link (Google Photos / Drive) shown as "Open the shared album".
  snap: {
    eyebrow: "Snap & Share",
    title: "Capture the Moments",
    intro: "Scan to open our invitation, share it with family and friends, and send us the photos you take on our day.",
    albumUrl: "",
    scan: true, // QR code + "Save QR"
    share: true, // share buttons, copy link, hashtag
    uploads: true, // guests send their photos
  },

  // "Shared Moments": photos guests sent from Snap & Share, shown on the site (dashboard → Snap & Share).
  moments: {
    enabled: true, // false = never on the site
    approval: false, // true = only photos marked "Show" appear; false = every upload appears unless marked "Hide"
    eyebrow: "From our guests",
    title: "Shared Moments",
    intro: "Our day through your eyes — thank you for every photo you sent us.",
    count: "{n} photos shared", // the little badge under the intro ({n} = number of photos; empty = hidden)
    byLabel: "Shared by", // above the guest's name on each print (empty = just the name)
    cta: "Share your photos", // button under the wall, to Snap & Share's upload (empty = no button)
  },

  // Page layout: order of the sections between the hero and the footer, and which are switched off.
  // The minimalist design reads like a printed invitation: the formal invitation first, then the date, the venues…
  layout: {
    order: ["letter", "invitation", "savedate", "story", "venues", "dresscode", "entourage", "video", "playlist", "stay", "explore",
      "gallery", "snap", "moments", "rsvp", "wishes", "reminders", "gifts", "thanks"].filter((k) => (DEFAULT_ORDER as string[]).includes(k)) as string[],
    // photo-led sections start switched off (turn them on in the dashboard → Page Layout); Snap & Share stays on
    hidden: ["stay", "explore", "gallery"] as string[],
    // sections left out on personal invite links (?to=…). RSVP by default: their Yes/No on the letter is their reply.
    inviteHidden: ["rsvp"] as string[],
  },

  // Fonts & colours (dashboard → Fonts & Colors). Empty = the original design. See lib/theme.ts.
  theme: {
    fonts: { display: "", body: "", script: "" } as Partial<Record<FontRole, string>>,
    customFonts: [] as CustomFont[],
    colors: {} as Record<string, string>,
    sizes: {} as Sizes, // text sizes per part of the site, in % (Fonts & Colors → Text sizes)
  },

  // Opening screen (the cover guests see first). Dashboard → Opening. Names, date and venue come from the other tabs.
  opening: {
    eyebrow: "Together with their families",
    hint: "Tap to open",
    invited: "You are invited",
    to: "to the wedding of",
    showTime: true,
    showVenue: true,
    cardNote: "",
    showReception: false,
    cardClosing: "We can't wait to celebrate with you",
    showHashtag: true,
    button: "Open Invitation",
    countdown: true,
    countText: "to go", // "12 days to go"
    todayText: "Today is the day",
    // (envelope design only — not used by the minimalist cover)
    captions: Array.from({ length: 12 }, () => "") as string[],
    bouquet: "",
    bouquetSide: "left" as "left" | "right",
    liner: "",
    seal: "/monogram/seal.webp", // the wax seal on the envelope (public/monogram/seal.png); "" = a plain drawn seal
    dust: false,
    colors: {} as Record<string, string>,
  },

  // Every photo on the site. The minimalist design is typographic: photos only appear in sections switched on
  // in the dashboard (gallery, love story…). Dashboard uploads become /api/photo/<driveId>.
  // m = portrait crop for phones, d = landscape crop for desktop (either may be missing).
  photos: {
    slots: {
      hero: {}, savedate: {}, ceremony: {}, reception: {}, stay: {}, dresscode: {}, entourage: {}, rsvp: {}, thanks: {},
      card: {}, envLeft: {}, envRight: {}, envCenter: {},
    } as Record<PhotoSlotKey, PhotoSlot>,
    savedateSlides: [] as string[],
    gallery: [] as string[],
    heroSlides: [] as { m?: string; d?: string }[],
    collage: [] as string[],
  },
};

export type PhotoSlot = { m?: string; d?: string };
/** A recommended place to stay (Where to Stay section). credit/creditUrl: photo attribution, shown on the card. */
export type Hotel = { name: string; address: string; mapUrl: string; note?: string; images: string[]; credit?: string; creditUrl?: string; hidden?: boolean };
/** A place worth visiting near the venues (Explore section). credit/creditUrl: photo attribution, shown on the card. */
export type Spot = { name: string; kind?: string; distance?: string; address?: string; note?: string; images: string[]; mapUrl?: string; credit?: string; creditUrl?: string; hidden?: boolean };
/** One dropdown in the Dress Code section (Principal Sponsors, Guests, …). */
export type DressGroup = { title: string; gentlemen: string; ladies: string; colors: string[]; note?: string; image?: string; hidden?: boolean };
export type StoryChapter = { when: string; title: string; text: string; image: string; side?: "auto" | "left" | "right" };
/** Which side a chapter's photo sits on: alternating, unless the chapter sets it. */
export const photoSide = (c: StoryChapter, i: number): "left" | "right" =>
  c.side === "left" || c.side === "right" ? c.side : i % 2 ? "right" : "left";
export type RsvpMode = "input" | "search";
/** A name the couple encoded for the RSVP search, with the number of seats reserved for them. */
export type GuestEntry = { name: string; pax: number };
export type InviteStatus = "pending" | "approved" | "declined";
export type CustomRole = { label: string; ask: string };
/** People listed under the Entourage with their part (singers, musicians, coordinators). */
export type CrewGroup = { title: string; people: { name: string; part?: string }[] };
export type Invite = { name: string; nickname: string; role: string; status?: InviteStatus; respondedAt?: string };
export const photoSlotInfo = {
  hero: "Hero (top of the page)",
  savedate: "Save the Date background",
  ceremony: "Ceremony venue",
  reception: "Reception venue",
  stay: "Where to Stay banner",
  dresscode: "Dress Code banner",
  entourage: "Entourage banner",
  rsvp: "RSVP background",
  thanks: "Thank You background",
  card: "Invitation card (inside the envelope)",
  envLeft: "Envelope photo — left of the card",
  envRight: "Envelope photo — right of the card",
  envCenter: "Envelope photo — center, in front",
} as const;
export type PhotoSlotKey = keyof typeof photoSlotInfo;

export type Wedding = typeof defaultWedding;

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function findInvite(w: Wedding, slug: string | null) {
  if (!slug) return undefined;
  return w.invites.find((i) => slugify(i.name) === slugify(slug));
}

/** Content for the browser: the RSVP guest list stays on the server (guests search it through /api/rsvp). */
export const forClient = <T extends Wedding>(w: T): T => ({ ...w, rsvp: { ...w.rsvp, guestList: [] } });

// Saved content wins; objects merge key by key so fields added later still get their defaults.
export function mergeContent<T>(base: T, saved: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(saved) ? saved : base) as T;
  if (base && typeof base === "object") {
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(saved as Record<string, unknown>)) {
      out[k] = k in out ? mergeContent(out[k], v) : v;
    }
    return out as T;
  }
  return (saved === undefined || saved === null ? base : saved) as T;
}
