export const INVITATION_TEMPLATES = [
  {
    id: 'royal-wedding',
    title: 'Royal Wedding Website Suite',
    description: 'Complete bespoke wedding portal with RSVP & guest logistics',
    theme: 'gold',
    items: [
      {
        description: 'Bespoke Wedding Invitation Website (Couple story, itinerary, countdown, photo gallery)',
        quantity: 1,
        rate: 8000
      },
      {
        description: 'Interactive RSVP System with Google Sheets & WhatsApp guest confirmation',
        quantity: 1,
        rate: 2500
      },
      {
        description: 'Interactive Event Venue Maps & One-Tap Calendar Sync (.ics)',
        quantity: 1,
        rate: 1500
      },
      {
        description: 'Custom Domain Setup (e.g. rahulwedsananya.com) & 1-Year Fast Cloud Hosting',
        quantity: 1,
        rate: 2000
      }
    ]
  },
  {
    id: 'save-the-date',
    title: 'Minimalist Save-The-Date',
    description: 'Clean, elegant single-page announcement with animated invites',
    theme: 'rose',
    items: [
      {
        description: 'Animated Save-the-Date Digital Invite Webpage',
        quantity: 1,
        rate: 3500
      },
      {
        description: 'Countdown Timer & Add-to-Calendar integration',
        quantity: 1,
        rate: 1000
      },
      {
        description: 'Digital PDF & Mobile WhatsApp Card companion',
        quantity: 1,
        rate: 1000
      }
    ]
  },
  {
    id: 'luxury-multievent',
    title: 'Luxury Multi-Event Invitation Experience',
    description: 'Sangeet, Mehendi, Haldi & Reception comprehensive website with background music',
    theme: 'emerald',
    items: [
      {
        description: 'Multi-Day Event Portal with Dress Codes, Venue Guides & Schedules',
        quantity: 1,
        rate: 12000
      },
      {
        description: 'Custom Ambient Audio Player / Background Music Integration',
        quantity: 1,
        rate: 1500
      },
      {
        description: 'Guest Photo Upload Wall / Live Reception Stream Link',
        quantity: 1,
        rate: 3000
      },
      {
        description: 'Priority Rush Delivery & Unlimited Minor Content Revisions',
        quantity: 1,
        rate: 2500
      }
    ]
  },
  {
    id: 'birthday-anniversary',
    title: 'Anniversary / Milestone Celebration Site',
    description: 'Commemorative interactive site with timeline & party RSVP',
    theme: 'slate',
    items: [
      {
        description: 'Celebration Invitation Website with Interactive Memory Lane Timeline',
        quantity: 1,
        rate: 4500
      },
      {
        description: 'RSVP Management + Dietary Preference Collection',
        quantity: 1,
        rate: 1500
      },
      {
        description: 'Venue Directions & Dress Code Guide',
        quantity: 1,
        rate: 1000
      }
    ]
  }
];

export const INVOICE_THEMES = {
  gold: {
    id: 'gold',
    name: 'Royal Champagne & Gold',
    primary: 'from-amber-700 to-amber-900',
    accent: 'bg-amber-600',
    textAccent: 'text-amber-800',
    borderAccent: 'border-amber-300',
    badgeBg: 'bg-amber-100 text-amber-900',
    bannerGradient: 'bg-gradient-to-r from-amber-900 via-stone-900 to-amber-950',
    headerFont: 'font-serif',
    cardBorder: 'border-amber-200'
  },
  rose: {
    id: 'rose',
    name: 'Blush & Rose Gold',
    primary: 'from-rose-600 to-rose-900',
    accent: 'bg-rose-500',
    textAccent: 'text-rose-700',
    borderAccent: 'border-rose-200',
    badgeBg: 'bg-rose-100 text-rose-800',
    bannerGradient: 'bg-gradient-to-r from-rose-900 via-stone-900 to-rose-950',
    headerFont: 'font-serif',
    cardBorder: 'border-rose-200'
  },
  emerald: {
    id: 'emerald',
    name: 'Imperial Emerald',
    primary: 'from-emerald-700 to-emerald-950',
    accent: 'bg-emerald-600',
    textAccent: 'text-emerald-800',
    borderAccent: 'border-emerald-300',
    badgeBg: 'bg-emerald-100 text-emerald-900',
    bannerGradient: 'bg-gradient-to-r from-emerald-900 via-stone-900 to-teal-950',
    headerFont: 'font-serif',
    cardBorder: 'border-emerald-200'
  },
  slate: {
    id: 'slate',
    name: 'Modern Studio Minimalist',
    primary: 'from-zinc-800 to-zinc-950',
    accent: 'bg-zinc-800',
    textAccent: 'text-zinc-800',
    borderAccent: 'border-zinc-300',
    badgeBg: 'bg-zinc-100 text-zinc-800',
    bannerGradient: 'bg-gradient-to-r from-zinc-900 via-stone-900 to-zinc-950',
    headerFont: 'font-sans',
    cardBorder: 'border-zinc-200'
  }
};
