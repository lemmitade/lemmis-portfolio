export interface MediaSlot {
  src?: string;
  alt: string;
  caption?: string;
  slotTitle: string;
  slotHint: string;
  intakeFolder: string;
  aspect?: '16x9' | '4x3';
  isMockup?: boolean;
}

export interface ColorSwatch {
  name: string;
  hex: string;
  role: string;
}

export interface TypographySpec {
  role: string;
  family: string;
  notes: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  mode?: string;
}

export type DisciplineFilter =
  | 'All'
  | 'Brand Identity'
  | 'Packaging'
  | 'Art Direction'
  | 'Campaign Design'
  | 'Visual Communication';

export interface ProjectCaseStudy {
  slug: string;
  title: string;
  client: string;
  category: string;
  disciplineTags: DisciplineFilter[];
  year?: string;
  role?: string;
  scope?: string;
  accentColor: string;
  isDraft: boolean;
  featured?: boolean;
  shortDescriptor: string;
  coverMedia: MediaSlot;
  background?: string;
  challenge: string;
  strategy?: string;
  concept: string;
  identitySystem: {
    primaryLogo: MediaSlot;
    secondaryLogo: MediaSlot;
    clearSpaceNote: string;
    colors: ColorSwatch[];
    typography: TypographySpec[];
    graphicElements: MediaSlot;
  };
  applications: MediaSlot[];
  closingGallery: MediaSlot[];
  missingAssets: string[];
}

export interface DisciplineArchive {
  id: string;
  title: string;
  folder: string;
  description: string;
  items: string[];
}

export const SITE_META = {
  brand: 'LEMMI.',
  name: 'Lemmi Tadesse',
  role: 'Brand Designer / Creative Professional',
  location: 'Addis Ababa, Ethiopia',
  availability: 'Available for work',
  heroHeadline: 'Building brands with clarity, character & purpose.',
  positioning:
    "I'm Lemmi, a brand designer shaping identities and visual experiences through strategic thinking and creative execution.",
  philosophy:
    "Good design is not just about how something looks. It's about what it communicates, how it connects, and what it makes possible.",
  introductionLead:
    'A multidisciplinary brand designer with nearly four years of experience combining strategic thinking, visual storytelling, and creative execution to build meaningful brand identities and digital experiences.',
  pillars: [
    {
      title: '01 / Brand Identity & Visual Systems',
      description:
        'Distinctive marks, typography systems, and brand guidelines tailored to communicate with clarity and permanence.',
    },
    {
      title: '02 / Art Direction & Campaigns',
      description:
        'Marketing campaigns, digital content, and bilingual (Amharic & English) visual storytelling built to connect.',
    },
    {
      title: '03 / Packaging, Print & Strategy',
      description:
        'Company profiles, editorial publications, retail packaging, and studio photography art direction.',
    },
  ],
  about: {
    bio: [
      'Lemmi Tadesse is a Brand Designer and Creative Strategist based in Addis Ababa, Ethiopia, with 4+ years of experience across freelance and onsite agency/in-house roles.',
      'Specializing in logo design, brand identity, social media campaigns, and print collateral, my style balances vibrant energy with minimal clarity—adapting each visual system to the character of the brand.',
    ],
    experience: [
      {
        role: 'Senior Graphics Designer',
        company: 'BLIH MC',
        period: 'July 2025 – Present',
        mode: 'Onsite',
      },
      {
        role: 'Designer',
        company: 'Amatista LLC',
        period: 'March 2025 – Present',
      },
      {
        role: 'Graphic Designer',
        company: 'GM Furniture',
        period: 'July 2024 – July 2025',
        mode: 'Onsite',
      },
      {
        role: 'Freelance Designer',
        company: 'Independent Practice',
        period: 'March 2022 – July 2024',
      },
    ] as ExperienceItem[],
    services: [
      'Brand Identity & Logo Design',
      'Social Media & Campaign Assets',
      'Company Profiles & Editorial Print',
      'Packaging & Promotional Collateral',
      'Studio Product & Lifestyle Photography Direction',
    ],
    tools: [
      'Adobe Illustrator',
      'Adobe Photoshop',
      'Editorial & Print Production',
      'Studio Art Direction',
    ],
  },
  contact: {
    headline: 'Available for brand identity commissions and creative direction.',
    email: 'lemmitade20@gmail.com',
    phone: '+251967800953',
    socials: [
      { label: 'Portfolio PDF (16:9)', value: '/Lemmi-Brand-Portfolio.pdf' },
      { label: 'Instagram', value: '[Awaiting handle]' },
      { label: 'Behance', value: '[Awaiting profile link]' },
      { label: 'LinkedIn', value: '[Awaiting profile link]' },
    ],
    cvNote: 'Landscape 16:9 Portfolio PDF available at /Lemmi-Brand-Portfolio.pdf.',
  },
};

export const PROJECTS: ProjectCaseStudy[] = [
  {
    slug: 'bekur-general-trading',
    title: 'Bekur General Trading',
    client: 'Bekur General Trading PLC',
    category: 'Brand Identity & Company Profile',
    disciplineTags: ['Brand Identity', 'Visual Communication'],
    year: '2026',
    scope: 'Brand Identity System, Logo Usage, 22-Page Company Profile (Sept 2026)',
    accentColor: '#C09020',
    isDraft: false,
    featured: true,
    shortDescriptor:
      'Complete brand identity system and 22-page corporate profile for Bekur General Trading PLC—spanning smart technologies, lighting systems, and sustainable development.',
    coverMedia: {
      src: '/images/projects/bekur-general-trading/hero.png',
      alt: 'Bekur General Trading Company Profile booklet cover and open spread mockup',
      slotTitle: 'Company Profile Booklet Mockup',
      slotHint: 'Generated from BEKUR CPv1.pdf',
      intakeFolder: 'editorial/bekur genraltrading/',
      aspect: '16x9',
      isMockup: true,
    },
    background:
      'Bekur General Trading PLC is a diversified business group operating across infrastructure development, smart technologies, lighting systems, and sustainable partnerships including SA Bamboo and Green Soul.',
    challenge:
      'Present a diversified business group—spanning smart technologies, lighting systems, SA Bamboo, and Green Soul sustainable partnerships—with cohesive executive authority across print and brand guidelines.',
    strategy:
      'Unify the corporate identity around a disciplined brand guide before extending it into a structured 22-page company profile that balances executive messaging with clear sector overviews.',
    concept:
      'Anchor the identity in a geometric "B" monogram paired with deep navy, metallic gold, and cool grey, carried consistently from logo usage rules through the 22-page September 2026 Company Profile.',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/bekur-general-trading/stationery.png',
        alt: 'Bekur General Trading stationery and brand identity system',
        slotTitle: 'Stationery & Brand Identity Suite',
        slotHint: 'Business cards and brand color system',
        intakeFolder: 'branding/bekur general trading/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/bekur-general-trading/spreads.png',
        alt: 'Bekur General Trading company profile interior spreads',
        slotTitle: 'Company Profile Interior Spreads',
        slotHint: 'Overview, Vision, Mission & Core Values',
        intakeFolder: 'editorial/bekur genraltrading/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote:
        'Logo usage guidelines documented in bekur general trading.pdf (4-page brand guide): consistent proportions and clear-space across light and dark navy grounds.',
      colors: [
        { name: 'Bekur Gold', hex: '#C09020', role: 'Primary Brand Accent' },
        { name: 'Executive Navy', hex: '#0D2238', role: 'Primary Ground & Authority' },
        { name: 'Architectural Grey', hex: '#E5E7EB', role: 'Editorial & Print Surface' },
      ],
      typography: [
        {
          role: 'Brand & Editorial System',
          family: 'Documented in Brand Guide',
          notes: 'High-contrast geometric sans-serif headings with structured tabular body copy.',
        },
      ],
      graphicElements: {
        src: '/images/projects/bekur-general-trading/spreads.png',
        alt: 'Bekur General Trading editorial layout system',
        slotTitle: 'Editorial Grid & Infographics',
        slotHint: 'Interior spreads from BEKUR CPv1.pdf',
        intakeFolder: 'editorial/bekur genraltrading/',
        aspect: '16x9',
        isMockup: true,
      },
    },
    applications: [
      {
        src: '/images/projects/bekur-general-trading/mockups/mockup_01.jpg',
        alt: 'Bekur General Trading branded packaging box and tape mockup',
        slotTitle: 'Brand Mockup 01',
        slotHint: 'Packaging & tape',
        intakeFolder: 'branding/bekur general trading/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/bekur-general-trading/mockups/mockup_02.jpg',
        alt: 'Bekur General Trading brand mockup 02',
        slotTitle: 'Brand Mockup 02',
        slotHint: 'Stationery & collateral',
        intakeFolder: 'branding/bekur general trading/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/bekur-general-trading/mockups/mockup_03.jpg',
        alt: 'Bekur General Trading frosted glass plaque and cards mockup 03',
        slotTitle: 'Brand Mockup 03',
        slotHint: 'Frosted plaque & business cards',
        intakeFolder: 'branding/bekur general trading/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/bekur-general-trading/mockups/mockup_04.jpg',
        alt: 'Bekur General Trading brand mockup 04',
        slotTitle: 'Brand Mockup 04',
        slotHint: 'Brand application',
        intakeFolder: 'branding/bekur general trading/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/bekur-general-trading/mockups/mockup_05.jpg',
        alt: 'Bekur General Trading brand mockup 05',
        slotTitle: 'Brand Mockup 05',
        slotHint: 'Brand application',
        intakeFolder: 'branding/bekur general trading/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/bekur-general-trading/mockups/mockup_06.jpg',
        alt: 'Bekur General Trading brand mockup 06',
        slotTitle: 'Brand Mockup 06',
        slotHint: 'Brand application',
        intakeFolder: 'branding/bekur general trading/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/bekur-general-trading/mockups/mockup_07.jpg',
        alt: 'Bekur General Trading brand mockup 07',
        slotTitle: 'Brand Mockup 07',
        slotHint: 'Brand application',
        intakeFolder: 'branding/bekur general trading/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/bekur-general-trading/mockups/mockup_08.jpg',
        alt: 'Bekur General Trading brand mockup 08',
        slotTitle: 'Brand Mockup 08',
        slotHint: 'Brand application',
        intakeFolder: 'branding/bekur general trading/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/bekur-general-trading/mockups/mockup_09.jpg',
        alt: 'Bekur General Trading brand mockup 09',
        slotTitle: 'Brand Mockup 09',
        slotHint: 'Brand application',
        intakeFolder: 'branding/bekur general trading/',
        aspect: '4x3',
        isMockup: true,
      },
    ],
    closingGallery: [],
    missingAssets: [],
  },
  {
    slug: 'enku-coffee',
    title: 'Enku Coffee',
    client: 'Enku Coffee',
    category: 'Brand Guidelines & Social Campaign',
    disciplineTags: ['Brand Identity', 'Campaign Design', 'Art Direction'],
    year: '2024',
    scope: 'Mini Brand Guidelines (2024), Logo System & 14-Asset Social Campaign',
    accentColor: '#0B4624',
    isDraft: false,
    featured: true,
    shortDescriptor:
      '2024 Mini Brand Guidelines and origin-focused social media campaign for Ethiopian specialty coffee exporter Enku Coffee.',
    coverMedia: {
      src: '/images/projects/enku-coffee/mockups/mockup_01.jpg',
      alt: 'Enku Coffee exhibition booth and brand identity mockup',
      slotTitle: 'Enku Coffee Brand Exhibition',
      slotHint: 'Enku Coffee brand booth',
      intakeFolder: 'branding/Enku coffee/',
      aspect: '16x9',
      isMockup: true,
    },
    background:
      'Enku Coffee is an Ethiopian specialty coffee exporter focused on origin quality, sample evaluation, and transparent sourcing.',
    challenge:
      'Establish a unified visual language for Enku Coffee that communicates precision in sample evaluation, Ethiopian origin heritage, and consistency across partner applications.',
    strategy:
      'Document core logo variations, typography, and color rules in a concise 2024 guideline, then translate that system into educational origin and harvest social campaigns.',
    concept:
      'Pair deep forest green and warm parchment tones with editorial Tenor Sans headlines, bridging formal brand guidelines with educational social storytelling ("Quality at Origin", "Precision in Every Sample").',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/enku-coffee/hero.png',
        alt: 'Enku Coffee brand guidelines and logo variations',
        slotTitle: 'Brand Guidelines & Logo Variations',
        slotHint: 'Cover & interior spreads',
        intakeFolder: 'branding/Enku coffee/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/enku-coffee/social.png',
        alt: 'Enku Coffee social media campaign mockup',
        slotTitle: 'Origin & Harvest Social Series',
        slotHint: 'Smartphone & Instagram feed preview',
        intakeFolder: 'social media/enku/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote:
        'Logo variations and brand color usage rules defined in mini gudeline enku.pdf (2024).',
      colors: [
        { name: 'Forest Origin Green', hex: '#0B4624', role: 'Primary Brand Color' },
        { name: 'Parchment Cream', hex: '#E8DFD1', role: 'Editorial Surface' },
        { name: 'Roasted Espresso', hex: '#2D1E14', role: 'Warm Accent' },
      ],
      typography: [
        {
          role: 'Headline Display',
          family: 'Tenor Sans',
          notes: 'Documented in Mini Brand Guidelines 2024 (p. 4).',
        },
      ],
      graphicElements: {
        src: '/images/projects/enku-coffee/social.png',
        alt: 'Enku Coffee social campaign graphics',
        slotTitle: 'Social Media Visual System',
        slotHint: '14 campaign assets',
        intakeFolder: 'social media/enku/',
        aspect: '16x9',
        isMockup: true,
      },
    },
    applications: [
      {
        src: '/images/projects/enku-coffee/mockups/mockup_02.jpg',
        alt: 'Enku Coffee mockup 02',
        slotTitle: 'Brand Mockup 02',
        slotHint: 'Enku Coffee application',
        intakeFolder: 'branding/Enku coffee/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/enku-coffee/mockups/mockup_03.jpg',
        alt: 'Enku Coffee mockup 03',
        slotTitle: 'Brand Mockup 03',
        slotHint: 'Enku Coffee application',
        intakeFolder: 'branding/Enku coffee/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/enku-coffee/mockups/mockup_04.jpg',
        alt: 'Enku Coffee mockup 04',
        slotTitle: 'Brand Mockup 04',
        slotHint: 'Enku Coffee application',
        intakeFolder: 'branding/Enku coffee/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/enku-coffee/mockups/mockup_05.jpg',
        alt: 'Enku Coffee smartphone mockup 05',
        slotTitle: 'Brand Mockup 05',
        slotHint: 'Enku Coffee social feed',
        intakeFolder: 'branding/Enku coffee/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/enku-coffee/mockups/mockup_06.jpg',
        alt: 'Enku Coffee mockup 06',
        slotTitle: 'Brand Mockup 06',
        slotHint: 'Enku Coffee application',
        intakeFolder: 'branding/Enku coffee/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/enku-coffee/mockups/mockup_07.jpg',
        alt: 'Enku Coffee storefront mockup 07',
        slotTitle: 'Brand Mockup 07',
        slotHint: 'Enku Coffee storefront',
        intakeFolder: 'branding/Enku coffee/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/enku-coffee/mockups/mockup_08.jpg',
        alt: 'Enku Coffee mockup 08',
        slotTitle: 'Brand Mockup 08',
        slotHint: 'Enku Coffee application',
        intakeFolder: 'branding/Enku coffee/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/enku-coffee/mockups/mockup_09.jpg',
        alt: 'Enku Coffee mockup 09',
        slotTitle: 'Brand Mockup 09',
        slotHint: 'Enku Coffee application',
        intakeFolder: 'branding/Enku coffee/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/enku-coffee/mockups/mockup_10.jpg',
        alt: 'Enku Coffee mockup 10',
        slotTitle: 'Brand Mockup 10',
        slotHint: 'Enku Coffee application',
        intakeFolder: 'branding/Enku coffee/',
        aspect: '4x3',
        isMockup: true,
      },
    ],
    closingGallery: [],
    missingAssets: [],
  },
  {
    slug: 'giftycof',
    title: 'Giftycof',
    client: 'Giftycof Coffee (ESTD 2021)',
    category: 'Brand Identity & Packaging',
    disciplineTags: ['Brand Identity', 'Packaging'],
    year: '2025',
    scope: 'Logo Design & Brand Identity V1.0 (9 Pages) + 250g Filter Coffee Packaging',
    accentColor: '#5A381E',
    isDraft: false,
    featured: true,
    shortDescriptor:
      'Brand identity ("Forest To Cup, Naturally") and 250g semi-forest Ethiopian Arabica coffee packaging for Giftycof (ESTD 2021).',
    coverMedia: {
      src: '/images/projects/giftycof/cover.png',
      alt: 'Giftycof — Forest To Cup, Naturally (ESTD 2021) cover',
      slotTitle: 'Giftycof Brand Identity Cover',
      slotHint: 'Giftycof ESTD 2021 — Forest To Cup, Naturally',
      intakeFolder: 'branding/gifty/',
      aspect: '16x9',
      isMockup: false,
    },
    background:
      'Established in 2021, Giftycof processes and markets wild-grown semi-forest Ethiopian Arabica coffee, supporting biodiversity-friendly production.',
    challenge:
      'Translate Giftycof’s biodiversity-friendly, semi-forest Ethiopian coffee story into a distinctive emblem and retail-ready 250g filter coffee package.',
    strategy:
      'Anchor the brand in its "Forest To Cup, Naturally" ethos—building an emblem that fuses forest origin with craft packaging clarity.',
    concept:
      'A stylized circular "G" enclosing a mountain silhouette symbolizes the forest-to-cup journey, paired with botanical patterns and earthy craft tones on the 250g Medium Roast packaging.',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/giftycof/identity.png',
        alt: 'Giftycof logo concept and visual identity spreads',
        slotTitle: 'Logo Concept & Identity Spreads',
        slotHint: 'Pages from gifty.pdf',
        intakeFolder: 'branding/gifty/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/giftycof/hero.png',
        alt: 'Giftycof 250g packaging pouch mockup',
        slotTitle: '250g Filter Coffee Pouch',
        slotHint: 'Medium Roast / Arabica Washed Natural',
        intakeFolder: 'packaging/giftycof/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote:
        'Logo construction and "Forest To Cup, Naturally" lockup documented in gifty.pdf (V1.0, 2025).',
      colors: [
        { name: 'Roasted Umber', hex: '#5A381E', role: 'Primary Packaging Ink' },
        { name: 'Warm Craft Peach', hex: '#EED6BE', role: 'Pouch Base Ground' },
        { name: 'Deep Plum', hex: '#683142', role: 'Variant Packaging Ground' },
      ],
      typography: [
        {
          role: 'Script Wordmark & Packaging Sans',
          family: 'Custom Script + Geometric Sans',
          notes: 'Paired script signature with clean uppercase origin & roast specs.',
        },
      ],
      graphicElements: {
        src: '/images/projects/giftycof/identity.png',
        alt: 'Giftycof brand identity presentation spreads',
        slotTitle: 'Brand Identity Proposal',
        slotHint: '9-page brand presentation',
        intakeFolder: 'branding/gifty/',
        aspect: '16x9',
        isMockup: true,
      },
    },
    applications: [
      {
        src: '/images/projects/giftycof/mockups/mockup_01.jpg',
        alt: 'Giftycof packaging mockup 1',
        slotTitle: 'Brand Mockup 01',
        slotHint: 'Giftycof packaging',
        intakeFolder: 'branding/gifty/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/giftycof/mockups/mockup_03.jpg',
        alt: 'Giftycof packaging mockup 3',
        slotTitle: 'Brand Mockup 03',
        slotHint: 'Giftycof branding',
        intakeFolder: 'branding/gifty/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/giftycof/mockups/mockup_04.jpg',
        alt: 'Giftycof storefront mockup 4',
        slotTitle: 'Brand Mockup 04',
        slotHint: 'Giftycof storefront',
        intakeFolder: 'branding/gifty/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/giftycof/mockups/mockup_05.jpg',
        alt: 'Giftycof mockup 5',
        slotTitle: 'Brand Mockup 05',
        slotHint: 'Giftycof branding',
        intakeFolder: 'branding/gifty/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/giftycof/mockups/mockup_06.jpg',
        alt: 'Giftycof coffee cups mockup 6',
        slotTitle: 'Brand Mockup 06',
        slotHint: 'Giftycof cups',
        intakeFolder: 'branding/gifty/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/giftycof/mockups/mockup_07.jpg',
        alt: 'Giftycof barista apron, cap, and 250g filter coffee pouch mockup',
        slotTitle: 'Apron & Packaging Mockup',
        slotHint: 'Giftycof apparel & pouch',
        intakeFolder: 'branding/gifty/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/giftycof/mockups/mockup_08.jpg',
        alt: 'Giftycof espresso machine drip tray with cups and 250g coffee bag',
        slotTitle: 'Espresso Bar & Bag Mockup',
        slotHint: 'Giftycof cups & filter bag',
        intakeFolder: 'branding/gifty/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/giftycof/mockups/mockup_09.jpg',
        alt: 'Giftycof branded burlap coffee sacks',
        slotTitle: 'Burlap Coffee Sacks',
        slotHint: 'Giftycof origin sacks',
        intakeFolder: 'branding/gifty/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/giftycof/mockups/mockup_10.jpg',
        alt: 'Giftycof stacked teal takeaway cups on espresso machine',
        slotTitle: 'Teal Cups & Espresso Bar',
        slotHint: 'Giftycof takeaway cups',
        intakeFolder: 'branding/gifty/',
        aspect: '4x3',
        isMockup: true,
      },
    ],
    closingGallery: [],
    missingAssets: [],
  },
  {
    slug: 'gm-furniture',
    title: 'GM Furniture — "Live Simple."',
    client: 'GM Furniture',
    category: 'Brand Rollout, Print & Photography',
    disciplineTags: ['Art Direction', 'Campaign Design', 'Visual Communication'],
    year: '2024–2025',
    role: 'Graphic Designer (Onsite)',
    scope: 'Print Collateral, Notebooks, Banners, 25 Social Campaigns & Studio Photography',
    accentColor: '#B8332A',
    isDraft: false,
    featured: true,
    shortDescriptor:
      'Comprehensive visual rollout for GM Furniture: "Live Simple." hardcover notebook, seasonal print, 25 social product launches, and studio furniture photography.',
    coverMedia: {
      src: '/images/projects/gm-furniture/mockups/mockup_01.jpg',
      alt: 'GM Furniture Instagram carousel and social media campaign cover',
      slotTitle: 'GM Furniture Campaign Cover',
      slotHint: 'Instagram carousel & social media grid',
      intakeFolder: 'social media/gm furniture/',
      aspect: '16x9',
      isMockup: true,
    },
    background:
      'GM Furniture is a contemporary home and office furniture retailer in Addis Ababa operating under the brand promise "Live Simple."',
    challenge:
      'Maintain a cohesive, recognizable "Live Simple." brand presence across corporate print (notebooks, job fair & seasonal flyers, partnership banners), daily social product launches, and studio photography.',
    strategy:
      'Unify print collateral, bilingual (Amharic & English) social campaigns, and in-house studio product photography under one disciplined crimson-and-charcoal visual system.',
    concept:
      'Anchor every touchpoint in bold typographic hierarchy, deep crimson brand accents, and clean product staging—pairing English and Amharic headlines with studio-lit furniture photography.',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/gm-furniture/hero.png',
        alt: 'GM Furniture print collateral',
        slotTitle: '"Live Simple." Print Collateral',
        slotHint: 'Notebook, Postcard & Leaflet',
        intakeFolder: 'editorial/gm furniture/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/gm-furniture/social.png',
        alt: 'GM Furniture social media product launches',
        slotTitle: 'Product Launch Social Series',
        slotHint: 'Phoenix, Calxy, Azalea, Linea & Eclipse',
        intakeFolder: 'social media/gm furniture/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote:
        'Consistent GM oval mark and "Live Simple." lockup applied across crimson and white surfaces.',
      colors: [
        { name: 'GM Crimson', hex: '#B8332A', role: 'Primary Brand Accent' },
        { name: 'Studio Charcoal', hex: '#181817', role: 'Headlines & Dark Ground' },
        { name: 'Warm Paper', hex: '#F2EFE9', role: 'Print & Editorial Ground' },
      ],
      typography: [
        {
          role: 'Display & Product Titles',
          family: 'Bold Geometric Sans & Amharic Display',
          notes: 'Used across Phoenix, Azalea, Linea, Eclipse, and Dashen Bank "ዱቤ አለን!" campaigns.',
        },
      ],
      graphicElements: {
        src: '/images/projects/gm-furniture/photography.png',
        alt: 'GM Furniture studio product photography',
        slotTitle: 'Studio Product & Lifestyle Photography',
        slotHint: '11 studio photographs',
        intakeFolder: 'photography/gm furniture/',
        aspect: '16x9',
        isMockup: false,
      },
    },
    applications: [
      {
        src: '/images/projects/gm-furniture/mockups/mockup_01.jpg',
        alt: 'GM Furniture Instagram carousel and social media grid mockup',
        slotTitle: 'Social Media Campaign Grid',
        slotHint: 'GM Furniture Instagram grid',
        intakeFolder: 'social media/gm furniture/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/gm-furniture/mockups/mockup_02.jpg',
        alt: 'GM Furniture Live Simple crimson hardcover notebook mockup',
        slotTitle: '"Live Simple." Branded Notebook',
        slotHint: 'Hardcover notebook spread',
        intakeFolder: 'editorial/gm furniture/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/gm-furniture/mockups/mockup_03.png',
        alt: 'GM Furniture 2024 Company Profile booklet mockup',
        slotTitle: '2024 Company Profile Booklet',
        slotHint: 'Multi-spread corporate profile',
        intakeFolder: 'editorial/gm furniture/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/gm-furniture/mockups/mockup_04.jpg',
        alt: 'GM Furniture Merry Christmas postcard and Job Fair leaflet mockup',
        slotTitle: 'Holiday Card & Job Fair Leaflet',
        slotHint: 'Print collateral mockups',
        intakeFolder: 'editorial/gm furniture/',
        aspect: '4x3',
        isMockup: true,
      },
    ],
    closingGallery: [],
    missingAssets: [],
  },
  {
    slug: 'global-bank-birtuagar',
    title: 'Global Bank Ethiopia — Birtuagar',
    client: 'Global Bank Ethiopia',
    category: 'Editorial & Corporate Publication',
    disciplineTags: ['Visual Communication', 'Art Direction'],
    year: '2024–2025',
    scope: '36-Page Bilingual Corporate Magazine (ሐምሌ 2017 / July 2024 – July 2025)',
    accentColor: '#005A2B',
    isDraft: false,
    featured: true,
    shortDescriptor:
      '36-page Amharic and English corporate editorial publication for Global Bank Ethiopia, structured in emerald green with clear typographic hierarchy.',
    coverMedia: {
      src: '/images/projects/global-bank-birtuagar/hero.png',
      alt: 'Global Bank Ethiopia Birtuagar 36-page editorial magazine cover and open spread mockup',
      slotTitle: 'Editorial Magazine Cover & Spread',
      slotHint: 'Generated from GLOBAL BANK BIRTUAGAR 5.4 FINAL.pdf',
      intakeFolder: 'editorial/global bank/',
      aspect: '16x9',
      isMockup: true,
    },
    challenge:
      'Organize 36 pages of annual banking milestones, branch expansions, digital banking initiatives, and executive features into an approachable bilingual publication.',
    concept:
      'Use Global Bank Ethiopia’s signature emerald green as an architectural grid anchor, balancing Amharic editorial typography, photography, and structured contents navigation.',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/global-bank-birtuagar/hero.png',
        alt: 'Birtuagar magazine cover and table of contents',
        slotTitle: 'Cover & Contents Spread',
        slotHint: 'Pages 1–3 of 36',
        intakeFolder: 'editorial/global bank/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/global-bank-birtuagar/spreads.png',
        alt: 'Birtuagar interior feature spreads',
        slotTitle: 'Interior Feature Spreads',
        slotHint: 'Pages 4–7 editorial layouts',
        intakeFolder: 'editorial/global bank/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote: 'Editorial grid system maintained across all 36 pages.',
      colors: [
        { name: 'Global Emerald', hex: '#005A2B', role: 'Primary Institutional Color' },
        { name: 'Editorial White', hex: '#FFFFFF', role: 'Page Ground' },
        { name: 'Warm Gold Accent', hex: '#D4A024', role: 'Folio & Section Highlights' },
      ],
      typography: [
        {
          role: 'Bilingual Editorial',
          family: 'Amharic Ethiopic + Clean Sans',
          notes: 'Structured multi-column layout for Amharic and English articles.',
        },
      ],
      graphicElements: {
        src: '/images/projects/global-bank-birtuagar/spreads.png',
        alt: 'Global Bank Ethiopia magazine spreads',
        slotTitle: 'Editorial Layout Grid',
        slotHint: 'Feature spreads',
        intakeFolder: 'editorial/global bank/',
        aspect: '16x9',
        isMockup: true,
      },
    },
    applications: [
      {
        src: '/images/projects/global-bank-birtuagar/hero.png',
        alt: 'Global Bank Ethiopia Birtuagar cover mockup',
        slotTitle: 'Magazine Cover & Contents',
        slotHint: 'Issue 2 / July 2024 – July 2025',
        intakeFolder: 'editorial/global bank/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/global-bank-birtuagar/spreads.png',
        alt: 'Global Bank Ethiopia Birtuagar feature spreads',
        slotTitle: 'Feature Article Spreads',
        slotHint: 'Pages 4–7',
        intakeFolder: 'editorial/global bank/',
        aspect: '4x3',
        isMockup: true,
      },
    ],
    closingGallery: [
      {
        src: '/images/projects/global-bank-birtuagar/hero.png',
        alt: 'Global Bank Ethiopia Birtuagar editorial overview',
        slotTitle: 'Publication Showcase',
        slotHint: '16:9 studio presentation',
        intakeFolder: 'editorial/global bank/',
        aspect: '16x9',
        isMockup: true,
      },
    ],
    missingAssets: [],
  },
  {
    slug: 'long-tea',
    title: 'Long Tea',
    client: 'Long Tea',
    category: 'Event Branding & Social Media',
    disciplineTags: ['Campaign Design', 'Visual Communication'],
    year: '2025',
    scope: '38 Event Branding & Sticker Assets + 17 Social Media Campaign Posts',
    accentColor: '#D95D39',
    isDraft: false,
    shortDescriptor:
      'Playful beverage identity rollout for Long Tea, spanning die-cut event stickers ("What’s the Tea", "Shakin’", "Love Chewy") and 17 social media graphics.',
    coverMedia: {
      src: '/images/projects/long-tea/hero.png',
      alt: 'Long Tea die-cut event sticker collection mockup',
      slotTitle: 'Event Sticker Collection',
      slotHint: 'Generated from event branding/long tea/',
      intakeFolder: 'event branding/long tea/',
      aspect: '16x9',
      isMockup: true,
    },
    challenge:
      'Create an expressive, youth-oriented visual voice for bubble tea brand Long Tea across live event activations and monthly social calendars.',
    concept:
      'Combine tactile illustrated sticker badges with vibrant, appetite-driven social media layouts.',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/long-tea/hero.png',
        alt: 'Long Tea event sticker collection',
        slotTitle: 'Die-Cut Event Stickers',
        slotHint: 'Sticker series from event branding/long tea/',
        intakeFolder: 'event branding/long tea/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/long-tea/social-grid.jpg',
        alt: 'Long Tea social media campaign mockup',
        slotTitle: 'Social Media Campaign',
        slotHint: 'Smartphone & feed presentation',
        intakeFolder: 'social media/long tea/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote: 'Sticker and social lockups adapted for beverage cups, events, and Instagram.',
      colors: [
        { name: 'Terracotta Tea', hex: '#D95D39', role: 'Primary Brand Accent' },
        { name: 'Cream Milk', hex: '#FAF3E8', role: 'Warm Background' },
        { name: 'Boba Charcoal', hex: '#1E1C1A', role: 'Typography & Outlines' },
      ],
      typography: [
        {
          role: 'Campaign & Sticker Display',
          family: 'Expressive Display & Rounded Sans',
          notes: 'Playful badge lettering for stickers paired with clean social captions.',
        },
      ],
      graphicElements: {
        src: '/images/projects/long-tea/social-grid.jpg',
        alt: 'Long Tea social media campaign',
        slotTitle: 'Social Campaign Grid',
        slotHint: '17 social assets',
        intakeFolder: 'social media/long tea/',
        aspect: '16x9',
        isMockup: true,
      },
    },
    applications: [
      {
        src: '/images/projects/long-tea/hero.png',
        alt: 'Long Tea sticker pack mockup',
        slotTitle: 'Event Sticker Pack',
        slotHint: 'Die-cut event collateral',
        intakeFolder: 'event branding/long tea/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/long-tea/social-grid.jpg',
        alt: 'Long Tea social media mockup',
        slotTitle: 'Monthly Social Series',
        slotHint: 'Jan–Feb & Adwa campaign graphics',
        intakeFolder: 'social media/long tea/',
        aspect: '4x3',
        isMockup: true,
      },
    ],
    closingGallery: [
      {
        src: '/images/projects/long-tea/social-grid.jpg',
        alt: 'Long Tea campaign overview',
        slotTitle: 'Campaign Showcase',
        slotHint: '16:9 presentation',
        intakeFolder: 'social media/long tea/',
        aspect: '16x9',
        isMockup: true,
      },
    ],
    missingAssets: [],
  },
  {
    slug: 'pizzahut-et',
    title: 'Pizza Hut Ethiopia',
    client: 'Pizza Hut Ethiopia',
    category: 'Event Activation & Social Media',
    disciplineTags: ['Campaign Design', 'Art Direction'],
    year: '2026',
    scope: 'Bethel Branch Grand Opening Backdrop, Gate/Standing Signage (45 Files) & Social Media',
    accentColor: '#C8102E',
    isDraft: false,
    shortDescriptor:
      'Large-format event branding (5m × 2.7m Bethel Branch Grand Opening backdrop, Belayab gate banners, standing totems) and social campaigns for Pizza Hut Ethiopia.',
    coverMedia: {
      src: '/images/projects/pizzahut-et/hero.png',
      alt: 'Pizza Hut Ethiopia Bethel Branch Grand Opening backdrop and standing display mockup',
      slotTitle: 'Event Activation & Signage',
      slotHint: 'Generated from event branding/pizzahut/',
      intakeFolder: 'event branding/pizzahut/',
      aspect: '16x9',
      isMockup: true,
    },
    challenge:
      'Deliver high-visibility spatial branding for branch openings and outdoor activations while keeping seasonal social campaigns culturally resonant in Ethiopia.',
    concept:
      'Pair bold Pizza Hut red architectural backdrops and directional gate signage with localized holiday and product-focus social campaigns (Half & Half, Adwa, Gena, New Year).',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/pizzahut-et/hero.png',
        alt: 'Pizza Hut Ethiopia event backdrop and signage',
        slotTitle: 'Grand Opening & Gate Signage',
        slotHint: '5×2.7m backdrop + standing & gate banners',
        intakeFolder: 'event branding/pizzahut/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/pizzahut-et/social-grid.jpg',
        alt: 'Pizza Hut Ethiopia social media campaign',
        slotTitle: 'Seasonal & Product Social Series',
        slotHint: '7 social campaign designs',
        intakeFolder: 'social media/pizzahut et/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote: 'Global Pizza Hut brand standards adapted for Ethiopian print and digital formats.',
      colors: [
        { name: 'Hut Red', hex: '#C8102E', role: 'Primary Brand Color' },
        { name: 'Charcoal', hex: '#1A1A1A', role: 'Signage & Contrast Ground' },
        { name: 'Crisp White', hex: '#FFFFFF', role: 'Typography & Highlights' },
      ],
      typography: [
        {
          role: 'Headline & Campaign',
          family: 'Bold Condensed Display',
          notes: 'High-impact outdoor legibility and social headlines.',
        },
      ],
      graphicElements: {
        src: '/images/projects/pizzahut-et/social-grid.jpg',
        alt: 'Pizza Hut Ethiopia social media grid',
        slotTitle: 'Social Media Feed',
        slotHint: 'Digital campaign suite',
        intakeFolder: 'social media/pizzahut et/',
        aspect: '16x9',
        isMockup: true,
      },
    },
    applications: [
      {
        src: '/images/projects/pizzahut-et/hero.png',
        alt: 'Pizza Hut Ethiopia event signage mockup',
        slotTitle: 'Bethel Branch Grand Opening',
        slotHint: 'Backdrop, standing totem & gate banner',
        intakeFolder: 'event branding/pizzahut/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/pizzahut-et/social-grid.jpg',
        alt: 'Pizza Hut Ethiopia social media mockup',
        slotTitle: 'Social Media Campaign',
        slotHint: 'Half & Half, Adwa & Holiday posts',
        intakeFolder: 'social media/pizzahut et/',
        aspect: '4x3',
        isMockup: true,
      },
    ],
    closingGallery: [
      {
        src: '/images/projects/pizzahut-et/hero.png',
        alt: 'Pizza Hut Ethiopia activation overview',
        slotTitle: 'Activation Overview',
        slotHint: '16:9 presentation',
        intakeFolder: 'event branding/pizzahut/',
        aspect: '16x9',
        isMockup: true,
      },
    ],
    missingAssets: [],
  },
  {
    slug: 'coldstone-et',
    title: 'Cold Stone Creamery Ethiopia',
    client: 'Cold Stone Creamery Ethiopia',
    category: 'Event Branding & Social Media',
    disciplineTags: ['Campaign Design', 'Visual Communication'],
    year: '2025',
    scope: 'Gate Banners, Standing & Outdoor Floor Signage (13 Files) + Social Media',
    accentColor: '#8C1D40',
    isDraft: false,
    shortDescriptor:
      'Outdoor event signage, standing displays, and social media campaign visuals for Cold Stone Creamery Ethiopia.',
    coverMedia: {
      src: '/images/projects/coldstone-et/hero.png',
      alt: 'Cold Stone Creamery Ethiopia standing display and gate banner mockup',
      slotTitle: 'Event Signage & Displays',
      slotHint: 'Generated from event branding/coldstone/',
      intakeFolder: 'event branding/coldstone/',
      aspect: '16x9',
      isMockup: true,
    },
    challenge:
      'Maintain appetite appeal and brand recognition across outdoor event gates, floor decals, and social media promotions.',
    concept:
      'Pair rich berry-magenta brand grounds with high-contrast product photography and clean promotional messaging.',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/coldstone-et/hero.png',
        alt: 'Cold Stone Creamery event displays',
        slotTitle: 'Event Signage Suite',
        slotHint: 'Standing totem, gate banner & floor graphic',
        intakeFolder: 'event branding/coldstone/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/coldstone-et/social-grid.jpg',
        alt: 'Cold Stone Creamery social media campaign',
        slotTitle: 'Social Media Campaign',
        slotHint: 'Smartphone & feed grid',
        intakeFolder: 'social media/coldstone et/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote: 'Adapted to Cold Stone Creamery brand guidelines.',
      colors: [
        { name: 'Creamery Berry', hex: '#8C1D40', role: 'Primary Brand Color' },
        { name: 'Soft Cream', hex: '#F8E9EE', role: 'Secondary Surface' },
      ],
      typography: [
        {
          role: 'Campaign Display',
          family: 'Bold Sans & Script Accents',
          notes: 'High-impact seasonal and product promotions.',
        },
      ],
      graphicElements: {
        src: '/images/projects/coldstone-et/social-grid.jpg',
        alt: 'Cold Stone Creamery social media posts',
        slotTitle: 'Social Media Series',
        slotHint: '4 campaign graphics',
        intakeFolder: 'social media/coldstone et/',
        aspect: '16x9',
        isMockup: true,
      },
    },
    applications: [
      {
        src: '/images/projects/coldstone-et/hero.png',
        alt: 'Cold Stone Creamery event branding',
        slotTitle: 'Event Branding & Signage',
        slotHint: 'Outdoor & gate activations',
        intakeFolder: 'event branding/coldstone/',
        aspect: '4x3',
        isMockup: true,
      },
      {
        src: '/images/projects/coldstone-et/social-grid.jpg',
        alt: 'Cold Stone Creamery social media',
        slotTitle: 'Social Media Series',
        slotHint: 'Campaign posts',
        intakeFolder: 'social media/coldstone et/',
        aspect: '4x3',
        isMockup: true,
      },
    ],
    closingGallery: [
      {
        src: '/images/projects/coldstone-et/hero.png',
        alt: 'Cold Stone Creamery overview',
        slotTitle: 'Brand Activation Overview',
        slotHint: '16:9 presentation',
        intakeFolder: 'event branding/coldstone/',
        aspect: '16x9',
        isMockup: true,
      },
    ],
    missingAssets: [],
  },
  {
    slug: 'golden-tulip',
    title: 'Golden Tulip Addis Ababa',
    client: 'Golden Tulip Addis Ababa',
    category: 'Hospitality Social Media',
    disciplineTags: ['Campaign Design', 'Art Direction'],
    year: '2025',
    scope: '8-Asset Hospitality Social Media & Seasonal Campaign',
    accentColor: '#B58E3D',
    isDraft: false,
    shortDescriptor:
      'Refined hospitality social media and seasonal greeting campaigns for Golden Tulip Addis Ababa.',
    coverMedia: {
      src: '/images/projects/golden-tulip/social-grid.jpg',
      alt: 'Golden Tulip Addis Ababa smartphone social media campaign mockup',
      slotTitle: 'Hospitality Social Campaign',
      slotHint: 'Generated from social media/goldentulip/',
      intakeFolder: 'social media/goldentulip/',
      aspect: '16x9',
      isMockup: true,
    },
    challenge:
      'Elevate hospitality promotions and Ethiopian/international holiday greetings with understated luxury.',
    concept:
      'Balance warm gold accents, dark slate photography frames, and clean typographic hierarchy across feed posts and stories.',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/golden-tulip/social-grid.jpg',
        alt: 'Golden Tulip social campaign',
        slotTitle: 'Smartphone & Feed Presentation',
        slotHint: '8 campaign assets',
        intakeFolder: 'social media/goldentulip/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/golden-tulip/social-grid.jpg',
        alt: 'Golden Tulip campaign board',
        slotTitle: 'Seasonal & Monthly Posts',
        slotHint: 'New Year, Gena, Feb & March series',
        intakeFolder: 'social media/goldentulip/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote: 'Hospitality brand standards maintained across feed and story aspect ratios.',
      colors: [
        { name: 'Tulip Gold', hex: '#B58E3D', role: 'Primary Hospitality Accent' },
        { name: 'Midnight Slate', hex: '#16202A', role: 'Dark Ground' },
      ],
      typography: [
        {
          role: 'Editorial Headlines',
          family: 'Serif & Clean Sans Pairing',
          notes: 'Used for seasonal greetings and hospitality offers.',
        },
      ],
      graphicElements: {
        src: '/images/projects/golden-tulip/social-grid.jpg',
        alt: 'Golden Tulip visual system',
        slotTitle: 'Campaign Visual System',
        slotHint: 'Feed & story templates',
        intakeFolder: 'social media/goldentulip/',
        aspect: '16x9',
        isMockup: true,
      },
    },
    applications: [
      {
        src: '/images/projects/golden-tulip/social-grid.jpg',
        alt: 'Golden Tulip smartphone campaign',
        slotTitle: 'Social Media Campaign',
        slotHint: 'Instagram feed & story assets',
        intakeFolder: 'social media/goldentulip/',
        aspect: '4x3',
        isMockup: true,
      },
    ],
    closingGallery: [
      {
        src: '/images/projects/golden-tulip/social-grid.jpg',
        alt: 'Golden Tulip campaign overview',
        slotTitle: 'Campaign Showcase',
        slotHint: '16:9 presentation',
        intakeFolder: 'social media/goldentulip/',
        aspect: '16x9',
        isMockup: true,
      },
    ],
    missingAssets: [],
  },
  {
    slug: 'radbest',
    title: 'Radbest',
    client: 'Radbest',
    category: 'Brand Social Campaign',
    disciplineTags: ['Campaign Design'],
    year: '2025',
    scope: '12-Asset Social Media Campaign Series',
    accentColor: '#1E4D8C',
    isDraft: false,
    shortDescriptor:
      'Product and seasonal social media campaign series ("Feel the Quality", Adwa, New Year) designed for Radbest.',
    coverMedia: {
      src: '/images/projects/radbest/hero.png',
      alt: 'Radbest social media campaign smartphone and grid mockup',
      slotTitle: 'Brand Social Campaign',
      slotHint: 'Generated from social media/radbest/',
      intakeFolder: 'social media/radbest/',
      aspect: '16x9',
      isMockup: true,
    },
    challenge:
      'Build consistent brand recognition across monthly product spotlights and cultural calendar moments.',
    concept:
      'Structured blue-and-white graphic framing with clear product messaging and bold seasonal visuals.',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/radbest/hero.png',
        alt: 'Radbest social campaign',
        slotTitle: 'Smartphone & Campaign Grid',
        slotHint: '12 campaign assets',
        intakeFolder: 'social media/radbest/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/radbest/hero.png',
        alt: 'Radbest campaign series',
        slotTitle: 'Monthly Content Series',
        slotHint: 'July – Dec & New Year',
        intakeFolder: 'social media/radbest/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote: 'Consistent Radbest mark placement across all 12 campaign posts.',
      colors: [
        { name: 'Radbest Blue', hex: '#1E4D8C', role: 'Primary Brand Color' },
        { name: 'Ice White', hex: '#F4F6F9', role: 'Clean Surface' },
      ],
      typography: [
        {
          role: 'Campaign Headlines',
          family: 'Bold Geometric Sans',
          notes: 'Clear hierarchy for "Feel the Quality" and seasonal campaigns.',
        },
      ],
      graphicElements: {
        src: '/images/projects/radbest/hero.png',
        alt: 'Radbest campaign overview',
        slotTitle: 'Campaign Visuals',
        slotHint: '12 social assets',
        intakeFolder: 'social media/radbest/',
        aspect: '16x9',
        isMockup: true,
      },
    },
    applications: [
      {
        src: '/images/projects/radbest/hero.png',
        alt: 'Radbest smartphone mockup',
        slotTitle: 'Social Media Campaign',
        slotHint: 'Feel the Quality & seasonal posts',
        intakeFolder: 'social media/radbest/',
        aspect: '4x3',
        isMockup: true,
      },
    ],
    closingGallery: [
      {
        src: '/images/projects/radbest/hero.png',
        alt: 'Radbest campaign overview',
        slotTitle: 'Campaign Showcase',
        slotHint: '16:9 presentation',
        intakeFolder: 'social media/radbest/',
        aspect: '16x9',
        isMockup: true,
      },
    ],
    missingAssets: [],
  },
  {
    slug: 'lewis',
    title: 'Lewis',
    client: 'Lewis',
    category: 'Social Media Series',
    disciplineTags: ['Campaign Design'],
    year: '2025',
    scope: 'October Social Media Content Series (4 Assets)',
    accentColor: '#2E3A46',
    isDraft: false,
    shortDescriptor:
      'Cohesive October social media content series for Lewis, balancing clean product staging with editorial framing.',
    coverMedia: {
      src: '/images/projects/lewis/social-grid.jpg',
      alt: 'Lewis October social media campaign smartphone mockup',
      slotTitle: 'October Social Series',
      slotHint: 'Generated from social media/lewis/',
      intakeFolder: 'social media/lewis/',
      aspect: '16x9',
      isMockup: true,
    },
    challenge:
      'Deliver a tight, visually unified 4-part October content series for social channels.',
    concept:
      'Clean slate-toned compositions with balanced negative space and consistent campaign framing.',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/lewis/social-grid.jpg',
        alt: 'Lewis social campaign',
        slotTitle: 'Smartphone & Grid Preview',
        slotHint: '4 October content assets',
        intakeFolder: 'social media/lewis/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/lewis/social-grid.jpg',
        alt: 'Lewis 4-post series',
        slotTitle: 'Content Series',
        slotHint: 'lewis oct content rev (1–4)',
        intakeFolder: 'social media/lewis/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote: 'Consistent layout grid across all 4 October posts.',
      colors: [
        { name: 'Slate Charcoal', hex: '#2E3A46', role: 'Primary Ground' },
        { name: 'Warm Sand', hex: '#EFECE6', role: 'Secondary Surface' },
      ],
      typography: [
        {
          role: 'Campaign Typography',
          family: 'Modern Sans-Serif',
          notes: 'Clean legible hierarchy optimized for mobile feeds.',
        },
      ],
      graphicElements: {
        src: '/images/projects/lewis/social-grid.jpg',
        alt: 'Lewis campaign overview',
        slotTitle: 'Campaign Series',
        slotHint: '4 social posts',
        intakeFolder: 'social media/lewis/',
        aspect: '16x9',
        isMockup: true,
      },
    },
    applications: [
      {
        src: '/images/projects/lewis/social-grid.jpg',
        alt: 'Lewis social media mockup',
        slotTitle: 'October Content Series',
        slotHint: '4 campaign graphics',
        intakeFolder: 'social media/lewis/',
        aspect: '4x3',
        isMockup: true,
      },
    ],
    closingGallery: [
      {
        src: '/images/projects/lewis/social-grid.jpg',
        alt: 'Lewis campaign overview',
        slotTitle: 'Campaign Showcase',
        slotHint: '16:9 presentation',
        intakeFolder: 'social media/lewis/',
        aspect: '16x9',
        isMockup: true,
      },
    ],
    missingAssets: [],
  },
  {
    slug: 'logofolio',
    title: 'Logofolio — Selected Marks',
    client: 'Selected Clients (9 Marks)',
    category: 'Logo & Mark Design',
    disciplineTags: ['Brand Identity'],
    year: '2022–2026',
    scope: '9 Brand Marks Across Mining, Trading, Coffee, Food, Fintech & Entertainment',
    accentColor: '#141413',
    isDraft: false,
    featured: true,
    shortDescriptor:
      'A curated collection of 9 original brand marks: Amapiano, Bekur General Trading, EFE Trading, Enku Coffee, Giftycof, Kegnumam, Taap Cards, Tommy Mining, and Wub Enjera.',
    coverMedia: {
      src: '/images/projects/logofolio/hero.png',
      alt: 'Logofolio 9 selected brand marks editorial specimen grid',
      slotTitle: '9-Mark Specimen Grid',
      slotHint: 'Generated from logo folio/',
      intakeFolder: 'logo folio/',
      aspect: '16x9',
      isMockup: true,
    },
    challenge:
      'Distill each business’s core industry—from mining and construction inputs to fintech NFC cards, specialty coffee, and Ethiopian culinary heritage—into a memorable, scalable mark.',
    concept:
      'Geometric precision, clever negative-space symbolism (e.g., Tommy Mining pickaxe/M, Taap NFC waves, Giftycof mountain-in-G, Wub Enjera silhouette), and versatile monochrome reproduction.',
    identitySystem: {
      primaryLogo: {
        src: '/images/projects/logofolio/hero.png',
        alt: '9 selected brand marks grid',
        slotTitle: 'Complete 9-Mark Specimen Grid',
        slotHint: 'All 9 marks from logo folio/',
        intakeFolder: 'logo folio/',
        aspect: '16x9',
        isMockup: true,
      },
      secondaryLogo: {
        src: '/images/projects/logofolio/applications.png',
        alt: 'Logofolio business card presentation',
        slotTitle: 'Mark Application Cards',
        slotHint: 'Tommy Mining, Taap Cards, Wub Enjera, EFE Trading',
        intakeFolder: 'logo folio/',
        aspect: '16x9',
        isMockup: true,
      },
      clearSpaceNote:
        'Each mark is engineered for high contrast on dark and light applications, from small digital favicons to signage.',
      colors: [
        { name: 'Specimen Charcoal', hex: '#1A1A18', role: 'Primary Showcase Ground' },
        { name: 'Warm Off-White', hex: '#F7F5F0', role: 'Editorial Surface' },
      ],
      typography: [
        {
          role: 'Custom Wordmarks & Monograms',
          family: 'Bespoke Lettering & Geometric Construction',
          notes: 'Tailored per brand across 9 distinct industries.',
        },
      ],
      graphicElements: {
        src: '/images/projects/logofolio/applications.png',
        alt: 'Logofolio application cards',
        slotTitle: 'Application Pairings',
        slotHint: 'Card & stationery mockups',
        intakeFolder: 'logo folio/',
        aspect: '16x9',
        isMockup: true,
      },
    },
    applications: [],
    closingGallery: [],
    missingAssets: [],
  },
];

export const DISCIPLINE_ARCHIVES: DisciplineArchive[] = [
  {
    id: 'branding',
    title: 'Brand Identity & Guidelines',
    folder: 'branding/',
    description:
      'Bekur General Trading, Enku Coffee (Mini Brand Guidelines 2024), and Giftycof (Brand Identity V1.0).',
    items: ['3 Brand Systems', 'Guidelines & Logos'],
  },
  {
    id: 'logo-folio',
    title: 'Logo Folio',
    folder: 'logo folio/',
    description:
      'Amapiano, Bekur General Trading, EFE Trading, Enku Coffee, Giftycof, Kegnumam, Taap Cards, Tommy Mining, and Wub Enjera.',
    items: ['9 Brand Marks', 'Monograms & Wordmarks'],
  },
  {
    id: 'packaging',
    title: 'Packaging Design',
    folder: 'packaging/',
    description:
      'Giftycof 250g Filter Coffee Packaging (Medium Roast, Arabica Washed Natural, semi-forest Ethiopian coffee).',
    items: ['Giftycof 250g Pouch', 'Print Dielines'],
  },
  {
    id: 'editorial',
    title: 'Editorial & Company Profiles',
    folder: 'editorial/',
    description:
      'Bekur General Trading 22-page Company Profile, Global Bank Ethiopia Birtuagar (36 pages), and GM Furniture print collateral.',
    items: ['Company Profiles', '36-Page Magazine', 'Print Collateral'],
  },
  {
    id: 'social-media',
    title: 'Social Media & Campaigns',
    folder: 'social media/',
    description:
      '87+ campaign graphics across GM Furniture, Enku Coffee, Long Tea, Radbest, Golden Tulip, Pizza Hut ET, Cold Stone ET, and Lewis.',
    items: ['8 Brand Accounts', '87+ Campaign Posts'],
  },
  {
    id: 'event-branding',
    title: 'Event Branding & Signage',
    folder: 'event branding/',
    description:
      '96 files across Pizza Hut Ethiopia (Bethel Grand Opening), Cold Stone Creamery (gate & floor signage), and Long Tea (stickers & event assets).',
    items: ['Backdrops & Gates', 'Standing Displays & Stickers'],
  },
  {
    id: 'photography',
    title: 'Photography & Art Direction',
    folder: 'photography/',
    description:
      '11 studio product and lifestyle photographs for GM Furniture.',
    items: ['Studio Product', 'Lifestyle Direction'],
  },
];
