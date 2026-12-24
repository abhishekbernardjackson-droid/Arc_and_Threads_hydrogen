/**
 * Non-product brand storytelling content (editorial craft steps, store info).
 * All product, collection, price, image, and availability data comes strictly from Shopify Storefront API.
 */

export const HERO_VIDEOS = [
  {
    id: 'HERO-001',
    num: '01',
    label: 'Fleece',
    category: 'Sweatshirt',
    video_url:
      'https://res.cloudinary.com/gg4v5ywy/video/upload/f_auto,q_auto:good,w_1280,c_limit/Sweatshirts/model_wearing_sweatshirt_in_video_1095a5f5_1080p.mp4',
  },
  {
    id: 'HERO-002',
    num: '02',
    label: 'Heavyweight',
    category: 'Sweatshirt',
    video_url:
      'https://res.cloudinary.com/gg4v5ywy/video/upload/f_auto,q_auto:good,w_1280,c_limit/Sweatshirts/4c17dfcca8776063b21372af37ae4c80_720w_f092b673_1080p.mp4',
  },
];

export const MOBILE_HERO_VIDEO_URL =
  'https://res.cloudinary.com/gg4v5ywy/video/upload/f_auto,q_auto:good,w_1080,c_limit/Sweatshirts/4c17dfcca8776063b21372af37ae4c80_720w_f092b673_1080p.mp4';

export const CRAFT_STEPS = [
  {
    step: '01',
    title: 'Sketch',
    subtitle: 'Architectural Proportion',
    copy: 'Every silhouette begins as a single continuous line on heavy cotton vellum—balancing negative space, posture, and quiet restraint.',
    image:
      'https://res.cloudinary.com/gg4v5ywy/image/upload/f_auto,q_auto:good,w_1200,c_limit/Sweatshirts/black_sweathsirt.png',
  },
  {
    step: '02',
    title: 'Cut',
    subtitle: 'Precision Patterning',
    copy: '480gsm French terry, full-grain hides, and brushed steel components are hand-marked and cut to millimeter tolerances.',
    image:
      'https://res.cloudinary.com/gg4v5ywy/image/upload/f_auto,q_auto:good,w_1200,c_limit/Sweatshirts/biege_sweathsirt.png',
  },
  {
    step: '03',
    title: 'Stitch',
    subtitle: 'The Thread Motif',
    copy: 'High-tensile waxed thread binds each panel with reinforced lockstitching—built to soften with age without losing structure.',
    image:
      'https://res.cloudinary.com/gg4v5ywy/image/upload/f_auto,q_auto:good,w_1200,c_limit/Sweatshirts/burgundy_sweathsirt.png',
  },
  {
    step: '04',
    title: 'Finish',
    subtitle: 'Numbered & Inspected',
    copy: 'Each garment, pair, and timepiece undergoes a 14-point quality inspection before receiving its champagne-gold seal.',
    image:
      'https://res.cloudinary.com/gg4v5ywy/image/upload/f_auto,q_auto:good,w_1200,c_limit/Sweatshirts/purple_sweatshirt.png',
  },
];

export const STORES = [
  {
    city: 'New Delhi',
    name: 'Flagship Atelier — Mehrauli',
    address: '14 Ambawatta One, Mehrauli, New Delhi 110030',
    hours: 'Tue – Sun · 11:00 AM – 8:00 PM',
    phone: '+91 11 4100 8820',
  },
  {
    city: 'Mumbai',
    name: 'Kala Ghoda Salon',
    address: '28 Rope Walk Lane, Fort, Mumbai 400001',
    hours: 'Mon – Sun · 11:30 AM – 8:30 PM',
    phone: '+91 22 4902 3310',
  },
  {
    city: 'Bengaluru',
    name: 'Lavelle Road Studio',
    address: '9 Lavelle Road, Shanthala Nagar, Bengaluru 560001',
    hours: 'Tue – Sun · 11:00 AM – 8:00 PM',
    phone: '+91 80 4122 7740',
  },
];
