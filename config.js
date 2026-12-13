/**
 * NOCTIS — Site Configuration
 * Tune section heights, scroll chapter ranges, frame counts/paths,
 * dismantle callout coordinates, and lineup models here.
 */
window.NOCTIS_CONFIG = {
  // Pinned and standard section heights (vh)
  sections: {
    heroHeightVh: 600,
    statementHeightVh: 100,
    dismantleHeightVh: 350,
    lineupHeightVh: 100,
    reserveHeightVh: 100
  },

  // Motion & interaction constants
  motion: {
    frameLerp: 0.15,
    cursorLerp: 0.18,
    cursorClickFlashMs: 120,
    lineupHoverDebounceMs: 80,
    grainFps: 8,
    mobileBreakpoint: 768,
    maxDpr: 2,
    reducedMotionHeroProgress: [0, 0.35, 0.65, 1]
  },

  // WebP image sequence settings (auto-populated from converted assets)
  sequences: {
    hero: {
      count: 303,
      preloadInitial: 40,
      pad: 4,
      ext: '.webp',
      desktopBase: 'assets/frames/hero/frame_',
      mobileBase: 'assets/frames/hero-mobile/frame_'
    },
    dismantle: {
      count: 101,
      pad: 4,
      ext: '.webp',
      desktopBase: 'assets/frames/dismantle/frame_',
      mobileBase: 'assets/frames/dismantle-mobile/frame_'
    }
  },

  // Section 1 — Hero scroll chapters (progress 0..1)
  hero: {
    canvasFadeStart: 0.95,
    hud: {
      speedMaxKmh: 118,
      distanceMaxKm: 4.2
    },
    chapters: [
      {
        id: '01',
        start: 0.00,
        end: 0.12,
        fadeOutEnd: 0.17,
        display: 'NOCTIS',
        subtitle: 'The city is asleep.',
        hint: 'SCROLL TO WAKE IT',
        isMainTitle: true
      },
      {
        id: '02',
        start: 0.22,
        end: 0.40,
        fadeOutEnd: 0.45,
        display: "It doesn't need the city's light."
      },
      {
        id: '03',
        start: 0.50,
        end: 0.68,
        fadeOutEnd: 0.74,
        display: 'It brings its own.'
      },
      {
        id: '04',
        start: 0.80,
        end: 1.00,
        fadeOutEnd: 1.01,
        display: 'GT-E',
        specs: '0–100 KM/H 3.1S · 640 KM RANGE · DUAL MOTOR',
        ctaLabel: 'Discover the GT-E',
        ctaHref: '#lineup'
      }
    ]
  },

  // Section 2 — Statement
  statement: {
    eyebrow: '02 — ENGINEERING',
    text: 'Every part was designed to disappear into one line of light.'
  },

  // Section 3 — Dismantle callouts (revealed sequentially after 70% progress)
  // x / y are percentage coordinates relative to the 16:9 car image area.
  dismantle: {
    eyebrow: '03 — ARCHITECTURE',
    title: 'Look closer.',
    calloutRevealStart: 0.70,
    calloutRevealStep: 0.055,
    callouts: [
      {
        id: 'body',
        label: 'BODY',
        detail: 'Carbon composite monocoque',
        x: 52,
        y: 28,
        align: 'left',
        labelX: 59,
        labelY: 13
      },
      {
        id: 'battery',
        label: 'BATTERY',
        detail: '110 kWh structural pack',
        x: 54,
        y: 68,
        align: 'right',
        labelX: 64,
        labelY: 82
      },
      {
        id: 'drive',
        label: 'DRIVE',
        detail: 'Dual axial-flux motors, 680 kW',
        x: 27,
        y: 63,
        align: 'left',
        labelX: 10,
        labelY: 81
      },
      {
        id: 'light',
        label: 'LIGHT',
        detail: 'Single-line LED signature',
        x: 91,
        y: 39,
        align: 'right',
        labelX: 83,
        labelY: 17
      }
    ]
  },

  // Section 4 — Lineup hover accordion
  lineup: {
    eyebrow: '03 — THE LINEUP',
    title: 'Five ways to drive the night.',
    defaultOpenIndex: 0,
    models: [
      {
        number: '01',
        id: 'gt-e',
        name: 'GT-E',
        tagline: 'The grand tourer.',
        image: 'assets/cars/gt-e.webp',
        alt: 'NOCTIS GT-E matte graphite grand tourer coupe in side profile',
        closedObjectPosition: '82% 58%',
        specs: [
          { label: 'RANGE', value: '640 KM' },
          { label: '0–100 KM/H', value: '3.1 S' },
          { label: 'POWER', value: '680 KW' }
        ],
        swatches: [
          { name: 'Matte Graphite', hex: '#3B3F46' },
          { name: 'Obsidian', hex: '#14161A' },
          { name: 'Satin Bone', hex: '#D8D4CC' },
          { name: 'Night Slate', hex: '#28303D' }
        ]
      },
      {
        number: '02',
        id: 's',
        name: 'S',
        tagline: 'Four doors, no compromise.',
        image: 'assets/cars/s.webp',
        alt: 'NOCTIS S satin bone white four-door sport sedan in side profile',
        closedObjectPosition: '82% 58%',
        specs: [
          { label: 'RANGE', value: '600 KM' },
          { label: '0–100 KM/H', value: '3.6 S' },
          { label: 'POWER', value: '520 KW' }
        ],
        swatches: [
          { name: 'Satin Bone', hex: '#EDEAE4' },
          { name: 'Graphite', hex: '#2C3037' },
          { name: 'Xenon Silver', hex: '#9BA5B4' },
          { name: 'Asphalt', hex: '#16181D' }
        ]
      },
      {
        number: '03',
        id: 'x',
        name: 'X',
        tagline: 'Higher, never heavier.',
        image: 'assets/cars/x.webp',
        alt: 'NOCTIS X midnight blue coupe SUV in side profile',
        closedObjectPosition: '82% 56%',
        specs: [
          { label: 'RANGE', value: '560 KM' },
          { label: '0–100 KM/H', value: '4.2 S' },
          { label: 'POWER', value: '480 KW' }
        ],
        swatches: [
          { name: 'Midnight Blue', hex: '#182438' },
          { name: 'Matte Graphite', hex: '#383C42' },
          { name: 'Satin Bone', hex: '#DCD8D0' },
          { name: 'Charcoal', hex: '#1B1D22' }
        ]
      },
      {
        number: '04',
        id: 'r',
        name: 'R',
        tagline: 'Built for the track.',
        image: 'assets/cars/r.webp',
        alt: 'NOCTIS R satin black track coupe with fixed rear wing in side profile',
        closedObjectPosition: '82% 59%',
        specs: [
          { label: 'RANGE', value: '420 KM' },
          { label: '0–100 KM/H', value: '2.4 S' },
          { label: 'POWER', value: '900 KW' }
        ],
        swatches: [
          { name: 'Satin Black / Crimson', hex: '#141518' },
          { name: 'Signal Red', hex: '#E1251B' },
          { name: 'Raw Titanium', hex: '#6F747D' },
          { name: 'Xenon White', hex: '#DCE4EE' }
        ]
      },
      {
        number: '05',
        id: 'one',
        name: 'ONE',
        tagline: 'The future, early.',
        image: 'assets/cars/one.webp',
        alt: 'NOCTIS ONE liquid silver concept hypercar in side profile',
        closedObjectPosition: '82% 60%',
        specs: [
          { label: 'CLASS', value: 'CONCEPT' },
          { label: 'DRIVETRAIN', value: 'TRI-MOTOR' },
          { label: 'STATUS', value: '2027' }
        ],
        swatches: [
          { name: 'Liquid Silver', hex: '#B4B9C2' },
          { name: 'Dark Chrome', hex: '#4B5059' },
          { name: 'Deep Asphalt', hex: '#111317' },
          { name: 'Xenon Ice', hex: '#CFE3FF' }
        ]
      }
    ]
  }
};
