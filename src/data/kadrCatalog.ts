export interface CastMember {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
}

export interface CatalogMovie {
  id: string;
  title: string;
  originalTitle: string;
  russianTitle?: string;
  bilingualSubtitle: string;
  year: number;
  rating: number;
  runtime?: number;
  tier: 'OBUNA' | 'BEPUL';
  isFree?: boolean;
  access?: 'free' | 'premium';
  genres: string[];
  description: string;
  posterBg: string;
  backdropBg: string;
  heroCutoutUrl?: string;
  accentColor: string;
  cast: CastMember[];
  director: string;
  type?: 'movie' | 'series';
}

export const KNOWN_ACTOR_AVATARS: Record<string, { avatar: string; defaultRole?: string }> = {
  'timothée chalamet': {
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBaLa0BIKPCkugqxrfbhKV7SHVtbTEQ0A98iN91xKCK4j_602CZ1OtciR98qhgscK00TS7QZUz6MOruLjypbQgWHDP0Om0TbbeHp5DYwimnzqkHlPNPggBeN8GZoQ4rA66pJu-J24trBI0SmLQntSVLkx2-8v3P63o2BBAuVlOWBczscsyGHqR9YyC2DyBf1t6Nej4ph9CBT8tQAWZzN-DUnJic1g9_9mSGhhjWrenh',
    defaultRole: 'Pol Atreydes',
  },
  'zendaya': {
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCZ80biEU1CN0gmGRt6fbHpR7S5w5wrJqHeZ241zTIAc-b_LqiwMZlKrruAp_S4KN8Qwh1Kjvi-_4skiFprgIPcm7finafMZD_vyFDqZpzbrHhadsgC64Uzk7lSh1GRLWWj6paHhfbWvSErlaqv7xyyOW2nO6FibX64wLOKArh9mENRu3kFlYUJv8b52SpYHoDgagIBTcSvj5PEEIGiaubMpKE8Mkf5MPuG8h4TOdul',
    defaultRole: 'Chani',
  },
  'rebecca ferguson': {
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBedg01xOS4jKT6YKwlxFhUqYM2s1KowFtnGBLSBz88fY-6r0_EJzSZaUS712Zbz7j1m2ls8mf5eKben5wQSt8NyAlNN666npG_6NfuFR75zz4_iSnx2DNd1UlfiIbIX8keXUEiWwPxWNUSrEabXc_h31ODc8PMEH2qH0LfF9nxT-yVgf1Qy6flMab0RsSlvsTykM2fXOQRBg2aCYkpG5VhwuKVuTeUe66w-8670mVc',
    defaultRole: 'Ledi Jessica',
  },
  'javier bardem': {
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBafsqCsJOCp2gA_7e99lT3baDz7GnS3xE8dSfjb9MgOSbjI85zJuupFFRcIfFyYtsHXZgOwbEcJwTEVsv--KZ3znloNj5Nc1aKAqASpmLq5ZUxPrrE8_l1e6oKvwTOcYqhQdH-H2pHXM1zdQjyzFZUrYQrL4vJiQu8nf_BdoE9jR3H_AfemodJLqoGk1XG4nVF-gmQ5b9RHOcbWbsE53Erauh1XNGwGJuyNkwEFksU',
    defaultRole: 'Stilgar',
  },
  'austin butler': {
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDhSEaTaePrUk2_o0i7S_ZTMeZvpc3KhRXErmenS-K9wAoTKJXdbnPNcy6SPBxCEJAtI37VzGrBhh7Y3rEyvStyulkBf0_9VDowSeee0feN2XH8Y4R-Ez0MlAeMkcKYzne_NU1hJlV0_Qk68DhhDKDrqV9PHEc7ZR0T8GoUPgQ9wkiRRv7QjJdhdDsmPu24gV_5H-c17Xwg6N9pmb5x8ULP8IcOeDT1xz92bunCwxgg',
    defaultRole: 'Feyd-Rauta',
  },
  'matthew mcconaughey': {
    avatar:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Kuper',
  },
  'anne hathaway': {
    avatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Brand',
  },
  'jessica chastain': {
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Murph',
  },
  'paul mescal': {
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Lucius',
  },
  'pedro pascal': {
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Markus Akatsiy',
  },
  'cillian murphy': {
    avatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'J. Robert Oppenheimer',
  },
  'ryan gosling': {
    avatar:
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Afitser K',
  },
  'leonardo dicaprio': {
    avatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Dom Cobb',
  },
  'christian bale': {
    avatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Bryus Ueyn (Betmen)',
  },
  'heath ledger': {
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Joker',
  },
  'russell crowe': {
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Maksimus',
  },
  'tom mison': {
    avatar:
      'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Ichabod Crane',
  },
  'josh brolin': {
    avatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Gurni Xallik',
  },
  'florence pugh': {
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Malika Irulan',
  },
  'dave bautista': {
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Rabban',
  },
  'denis villeneuve': {
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Rejissyor',
  },
  'deni vilnyov': {
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Rejissyor',
  },
  'christopher nolan': {
    avatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Rejissyor',
  },
  'kristofer nolan': {
    avatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Rejissyor',
  },
  'ridley scott': {
    avatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Rejissyor',
  },
  'metin gunay': {
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Rejissyor',
  },
  'len wiseman': {
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    defaultRole: 'Rejissyor',
  },
};

export function getActorAvatar(key: string): string {
  const norm = key.toLowerCase().trim();
  const found = KNOWN_ACTOR_AVATARS[norm];
  return found?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400';
}

export function getDirectorAvatar(directorName: string): string {
  const norm = (directorName || '').toLowerCase().trim();
  const found = KNOWN_ACTOR_AVATARS[norm];
  if (found?.avatar) return found.avatar;

  if (norm.includes('villeneuve') || norm.includes('vilnyov')) {
    return 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80';
  }
  if (norm.includes('nolan')) {
    return 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80';
  }
  if (norm.includes('scott')) {
    return 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80';
  }
  if (norm.includes('gunay')) {
    return 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80';
  }
  return 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80';
}

export const KADR_CATALOG: CatalogMovie[] = [
  {
    id: 'kadr-gladiator2',
    title: 'Gladiator II',
    originalTitle: 'Gladiator II',
    russianTitle: 'Гладиатор 2',
    bilingualSubtitle: 'Гладиатор 2 • Gladiator II',
    year: 2024,
    rating: 8.9,
    runtime: 148,
    tier: 'OBUNA',
    isFree: false,
    access: 'premium',
    genres: ['Tarixiy', 'Jangari', 'Drama'],
    description:
      'Rim imperiyasining shafqatsiz imperatorlari hukmronligi ostida Lucius oʻz xalqi va sha’ni uchun Kolizey maydonida afsonaviy jangga kiradi.',
    posterBg: 'https://image.tmdb.org/t/p/w1280/2cxhvwyEwRlysAmRH4iodkvo0z5.jpg',
    backdropBg:
      'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=1280&auto=format&fit=crop&q=80',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'g1',
        name: 'Paul Mescal',
        role: 'Lucius',
        imageUrl: getActorAvatar('paul mescal'),
      },
      {
        id: 'g2',
        name: 'Pedro Pascal',
        role: 'Markus Akatsiy',
        imageUrl: getActorAvatar('pedro pascal'),
      },
      {
        id: 'g3',
        name: 'Denzel Washington',
        role: 'Makrinus',
        imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
      },
      {
        id: 'g4',
        name: 'Connie Nielsen',
        role: 'Lusilla',
        imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
      },
    ],
    director: 'Ridley Scott',
    type: 'movie',
  },
  {
    id: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    originalTitle: 'Dune: Part Two',
    russianTitle: 'Дюна: Часть вторая',
    bilingualSubtitle: 'Дюна 2 • Dune: Part Two',
    year: 2024,
    rating: 8.8,
    runtime: 166,
    tier: 'OBUNA',
    isFree: false,
    access: 'premium',
    genres: ['Fantastika', 'Sarguzasht', 'Drama'],
    description:
      'Pol Atreydes Chani va Fremenlar bilan birlashib, uning oilasini yoʻq qilgan fitnachilarga qarshi qasos yoʻliga chiqadi. U oʻz hayotidagi muhabbat va koinot taqdiri oʻrtasida tanlov qilishi shart.',
    posterBg: 'https://image.tmdb.org/t/p/w1280/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    backdropBg:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB_Low_rw3-O10WrQtmkWv1cHveWq6xmBG_Nva8vUZsuWe3rDH1GBkkb0Ddd3dyWbgWDAe14nGe_-ncw75d4pmFuURJ2flU94Q49tsz2t76YgEa0HeZAOjSVPazb146N3Dr5RG_ZLVUrfh_WXtl6FFfHvdH70V8aYQ16Gk_rjfuF_fb0ysHA1Bh8wKXsSiEs_ISPRIEVRzgt38Wi6dQ4QrLyXlIw_eaffXJu1Mu2nju',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'c1',
        name: 'Timothée Chalamet',
        role: 'Pol Atreydes',
        imageUrl: getActorAvatar('timothée chalamet'),
      },
      {
        id: 'c2',
        name: 'Zendaya',
        role: 'Chani',
        imageUrl: getActorAvatar('zendaya'),
      },
      {
        id: 'c3',
        name: 'Rebecca Ferguson',
        role: 'Ledi Jessica',
        imageUrl: getActorAvatar('rebecca ferguson'),
      },
      {
        id: 'c4',
        name: 'Javier Bardem',
        role: 'Stilgar',
        imageUrl: getActorAvatar('javier bardem'),
      },
      {
        id: 'c5',
        name: 'Austin Butler',
        role: 'Feyd-Rauta',
        imageUrl: getActorAvatar('austin butler'),
      },
      {
        id: 'c6',
        name: 'Josh Brolin',
        role: 'Gurni Xallik',
        imageUrl: getActorAvatar('josh brolin'),
      },
      {
        id: 'c7',
        name: 'Florence Pugh',
        role: 'Malika Irulan',
        imageUrl: getActorAvatar('florence pugh'),
      },
    ],
    director: 'Denis Villeneuve',
    type: 'movie',
  },
  {
    id: 'kadr-interstellar',
    title: 'Interstellar',
    originalTitle: 'Interstellar',
    russianTitle: 'Интерстеллар',
    bilingualSubtitle: 'Интерстеллар • Interstellar',
    year: 2014,
    rating: 8.9,
    runtime: 169,
    tier: 'OBUNA',
    isFree: false,
    access: 'premium',
    genres: ['Kosmos', 'Drama', 'Ilmiy-fantastika'],
    description:
      'Insoniyat halokat yoqasida turganda fazogirlar guruhi yangi yashash makonini topish uchun qurt tuynugi orqali koinot qaʼriga yoʻl oladi.',
    posterBg: 'https://image.tmdb.org/t/p/w1280/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    backdropBg:
      'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1280&auto=format&fit=crop&q=80',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'int1',
        name: 'Matthew McConaughey',
        role: 'Kuper',
        imageUrl: getActorAvatar('matthew mcconaughey'),
      },
      {
        id: 'int2',
        name: 'Anne Hathaway',
        role: 'Brand',
        imageUrl: getActorAvatar('anne hathaway'),
      },
      {
        id: 'c1',
        name: 'Timothée Chalamet',
        role: 'Tom (Yosh)',
        imageUrl: getActorAvatar('timothée chalamet'),
      },
      {
        id: 'int3',
        name: 'Jessica Chastain',
        role: 'Murph',
        imageUrl: getActorAvatar('jessica chastain'),
      },
    ],
    director: 'Christopher Nolan',
    type: 'movie',
  },
  {
    id: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    originalTitle: 'Blade Runner 2049',
    russianTitle: 'Бегущий по лезвию 2049',
    bilingualSubtitle: 'Бегущий по лезвию 2049 • Blade Runner 2049',
    year: 2017,
    rating: 8.8,
    runtime: 164,
    tier: 'BEPUL',
    isFree: true,
    access: 'free',
    genres: ['Kiberpank', 'Ilmiy-fantastika', 'Triller'],
    description:
      'O‘ttiz yildan so‘ng yangi pichoqchi K jamiyat qoldiqlarini xaosga g‘arq qilishi mumkin bo‘lgan uzoq vaqt yashirilgan sirni ochadi.',
    posterBg: 'https://image.tmdb.org/t/p/w1280/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg',
    backdropBg:
      'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1280&auto=format&fit=crop&q=80',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'br1',
        name: 'Ryan Gosling',
        role: 'Afitser K',
        imageUrl: getActorAvatar('ryan gosling'),
      },
      {
        id: 'br2',
        name: 'Harrison Ford',
        role: 'Rick Deckard',
        imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
      },
      {
        id: 'br3',
        name: 'Ana de Armas',
        role: 'Joi',
        imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      },
    ],
    director: 'Denis Villeneuve',
    type: 'movie',
  },
  {
    id: 'kadr-oppenheimer',
    title: 'Oppenheimer',
    originalTitle: 'Oppenheimer',
    russianTitle: 'Оппенгеймер',
    bilingualSubtitle: 'Оппенгеймер • Oppenheimer',
    year: 2023,
    rating: 8.9,
    runtime: 180,
    tier: 'OBUNA',
    isFree: false,
    access: 'premium',
    genres: ['Biografiya', 'Tarixiy', 'Drama'],
    description:
      'Ikkinchi jahon urushida Manxetten loyihasiga rahbarlik qilgan va atom bombasini yaratgan fizik J. Robert Oppenxaymerning murakkab hayot yoʻli.',
    posterBg: 'https://image.tmdb.org/t/p/w1280/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    backdropBg:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1280&auto=format&fit=crop&q=80',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'op1',
        name: 'Cillian Murphy',
        role: 'J. Robert Oppenheimer',
        imageUrl: getActorAvatar('cillian murphy'),
      },
      {
        id: 'op2',
        name: 'Emily Blunt',
        role: 'Kitti Oppenxaymer',
        imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
      },
      {
        id: 'op3',
        name: 'Robert Downey Jr.',
        role: 'Lyuis Strauss',
        imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
      },
      {
        id: 'op4',
        name: 'Florence Pugh',
        role: 'Jan Tatlock',
        imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      },
    ],
    director: 'Christopher Nolan',
    type: 'movie',
  },
  {
    id: 'kadr-inception',
    title: 'Inception',
    originalTitle: 'Inception',
    russianTitle: 'Начало',
    bilingualSubtitle: 'Начало • Inception',
    year: 2010,
    rating: 8.8,
    runtime: 148,
    tier: 'BEPUL',
    isFree: true,
    access: 'free',
    genres: ['Triller', 'Ilmiy-fantastika', 'Jangari'],
    description:
      'Tushlar olamiga kirib sirlarni oʻgʻirlovchi mohir mutaxassisga imkonsiz tuyulgan vazifa yuklanadi: inson miyasiga begona gʻoyani ekish.',
    posterBg: 'https://image.tmdb.org/t/p/w1280/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    backdropBg:
      'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=1280&auto=format&fit=crop&q=80',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'inc1',
        name: 'Leonardo DiCaprio',
        role: 'Dom Cobb',
        imageUrl: getActorAvatar('leonardo dicaprio'),
      },
      {
        id: 'inc2',
        name: 'Joseph Gordon-Levitt',
        role: 'Artur',
        imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
      },
      {
        id: 'op1',
        name: 'Cillian Murphy',
        role: 'Robert Fisher',
        imageUrl: getActorAvatar('cillian murphy'),
      },
    ],
    director: 'Christopher Nolan',
    type: 'movie',
  },
  {
    id: 'kadr-sleepyhollow',
    title: 'Uyqudagi vodiy',
    originalTitle: 'Sleepy Hollow',
    russianTitle: 'Сонная Лощина',
    bilingualSubtitle: 'Сонная Лощина • Sleepy Hollow',
    year: 2023,
    rating: 8.2,
    runtime: 45,
    tier: 'BEPUL',
    isFree: true,
    access: 'free',
    genres: ['Qo‘rqinchli', 'Triller', 'Drama'],
    description:
      'Ikabod Kreyn 250 yildan so‘ng zamonaviy Uyqudagi vodiy shahrida uyg‘onadi va qonxo‘r Boshsiz Chavandoz bilan to‘qnash keladi.',
    posterBg: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1280&auto=format&fit=crop&q=80',
    backdropBg:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1280&auto=format&fit=crop&q=80',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'sh1',
        name: 'Tom Mison',
        role: 'Ichabod Crane',
        imageUrl: getActorAvatar('tom mison'),
      },
      {
        id: 'sh2',
        name: 'Nicole Beharie',
        role: 'Abbie Mills',
        imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      },
    ],
    director: 'Len Wiseman',
    type: 'series',
  },
  {
    id: 'kadr-darkknight',
    title: 'Qora Ritsar: Tungi soyalar',
    originalTitle: 'The Dark Knight',
    russianTitle: 'Тёмный рыцарь',
    bilingualSubtitle: 'Тёмный рыцарь • The Dark Knight',
    year: 2008,
    rating: 9.0,
    runtime: 152,
    tier: 'OBUNA',
    isFree: false,
    access: 'premium',
    genres: ['Jangari', 'Kriminal', 'Drama', 'Triller'],
    description:
      'Betmen, leytenant Jeyms Gordon va prokuror Xarvi Dent Gotemda uyushgan jinoyatchilikka qarshi kurashadi. Ammo ularning yoʻlida anarxist Joker paydo boʻladi.',
    posterBg: 'https://image.tmdb.org/t/p/w1280/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    backdropBg:
      'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1280&auto=format&fit=crop&q=80',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'dk1',
        name: 'Christian Bale',
        role: 'Bryus Ueyn (Betmen)',
        imageUrl: getActorAvatar('christian bale'),
      },
      {
        id: 'dk2',
        name: 'Heath Ledger',
        role: 'Joker',
        imageUrl: getActorAvatar('heath ledger'),
      },
      {
        id: 'dk3',
        name: 'Aaron Eckhart',
        role: 'Xarvi Dent',
        imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
      },
      {
        id: 'dk4',
        name: 'Gary Oldman',
        role: 'Jeyms Gordon',
        imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
      },
    ],
    director: 'Christopher Nolan',
    type: 'movie',
  },
  {
    id: 'kadr-dune1',
    title: 'Dune: 1-Qism',
    originalTitle: 'Dune: Part One',
    russianTitle: 'Дюна',
    bilingualSubtitle: 'Дюна • Dune: Part One',
    year: 2021,
    rating: 8.5,
    runtime: 155,
    tier: 'BEPUL',
    isFree: true,
    access: 'free',
    genres: ['Fantastika', 'Sarguzasht', 'Drama'],
    description:
      'Pol Atreydes koinotdagi eng qimmatbaho resurs joylashgan xavfli Arrakis cho‘l sayyorasiga safar qiladi.',
    posterBg: 'https://image.tmdb.org/t/p/w1280/d5NXSklXo0qyIYkgV94XAgMIckC.jpg',
    backdropBg:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB_Low_rw3-O10WrQtmkWv1cHveWq6xmBG_Nva8vUZsuWe3rDH1GBkkb0Ddd3dyWbgWDAe14nGe_-ncw75d4pmFuURJ2flU94Q49tsz2t76YgEa0HeZAOjSVPazb146N3Dr5RG_ZLVUrfh_WXtl6FFfHvdH70V8aYQ16Gk_rjfuF_fb0ysHA1Bh8wKXsSiEs_ISPRIEVRzgt38Wi6dQ4QrLyXlIw_eaffXJu1Mu2nju',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'c1',
        name: 'Timothée Chalamet',
        role: 'Pol Atreydes',
        imageUrl: getActorAvatar('timothée chalamet'),
      },
      {
        id: 'c3',
        name: 'Rebecca Ferguson',
        role: 'Ledi Jessica',
        imageUrl: getActorAvatar('rebecca ferguson'),
      },
      {
        id: 'c2',
        name: 'Zendaya',
        role: 'Chani',
        imageUrl: getActorAvatar('zendaya'),
      },
      {
        id: 'c4',
        name: 'Javier Bardem',
        role: 'Stilgar',
        imageUrl: getActorAvatar('javier bardem'),
      },
    ],
    director: 'Denis Villeneuve',
    type: 'movie',
  },
  {
    id: 'kadr-gladiator1',
    title: 'Gladiator',
    originalTitle: 'Gladiator',
    russianTitle: 'Гладиатор',
    bilingualSubtitle: 'Гладиатор • Gladiator',
    year: 2000,
    rating: 8.5,
    runtime: 155,
    tier: 'BEPUL',
    isFree: true,
    access: 'free',
    genres: ['Tarixiy', 'Jangari', 'Drama'],
    description:
      'Rim sarkardasi Maksimus xiyonat qurboniga aylanib, qulga va gladiatorga aylanadi. U imperatordan qasos olish uchun Kolizey maydoniga chiqadi.',
    posterBg: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=1280&auto=format&fit=crop&q=80',
    backdropBg:
      'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=1280&auto=format&fit=crop&q=80',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'gl1',
        name: 'Russell Crowe',
        role: 'Maksimus',
        imageUrl: getActorAvatar('russell crowe'),
      },
      {
        id: 'gl2',
        name: 'Joaquin Phoenix',
        role: 'Kommodus',
        imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
      },
      {
        id: 'g4',
        name: 'Connie Nielsen',
        role: 'Lusilla',
        imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
      },
    ],
    director: 'Ridley Scott',
    type: 'movie',
  },
  {
    id: 'kadr-spiderman-spiderverse',
    title: "Spider-Man: O'rgimchak-to'ri bo'ylab",
    originalTitle: 'Spider-Man: Across the Spider-Verse',
    russianTitle: 'Человек-паук: Паутина вселенных',
    bilingualSubtitle: 'Паутина вселенных • Across the Spider-Verse',
    year: 2023,
    rating: 8.9,
    runtime: 140,
    tier: 'BEPUL',
    isFree: true,
    access: 'free',
    genres: ['Animatsiya', 'Jangari', 'Fantastika', 'Oilaviy'],
    description:
      'Miles Morales boshqa oʻlchamlarga sayohat qilib, koʻplab Oʻrgimchak-odamlar bilan toʻqnashadi.',
    posterBg: 'https://image.tmdb.org/t/p/w1280/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
    backdropBg: 'https://image.tmdb.org/t/p/w1280/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'sm1',
        name: 'Shameik Moore',
        role: 'Miles Morales',
        imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
      },
      {
        id: 'sm2',
        name: 'Hailee Steinfeld',
        role: 'Gwen Stacy',
        imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400',
      },
    ],
    director: 'Joaquim Dos Santos',
    type: 'movie',
  },
  {
    id: 'kadr-spirited-away',
    title: 'Ruhlar olami',
    originalTitle: 'Spirited Away',
    russianTitle: 'Унесённые призраками',
    bilingualSubtitle: 'Унесённые призраками • Spirited Away',
    year: 2001,
    rating: 8.6,
    runtime: 125,
    tier: 'BEPUL',
    isFree: true,
    access: 'free',
    genres: ['Animatsiya', 'Fantaziya', 'Oilaviy'],
    description:
      'Chihiro sehrli ruhlar olamiga tushib qoladi va ota-onasini qutqarish uchun jasorat koʻrsatadi.',
    posterBg: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1280&auto=format&fit=crop&q=80',
    backdropBg: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1280',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'sa1',
        name: 'Rumi Hiiragi',
        role: 'Chihiro',
        imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400',
      },
    ],
    director: 'Hayao Miyazaki',
    type: 'movie',
  },
  {
    id: 'kadr-lion-king',
    title: 'Qirol Sher',
    originalTitle: 'The Lion King',
    russianTitle: 'Король Лев',
    bilingualSubtitle: 'Король Лев • The Lion King',
    year: 2019,
    rating: 8.5,
    runtime: 118,
    tier: 'OBUNA',
    isFree: false,
    access: 'premium',
    genres: ['Animatsiya', 'Drama', 'Oilaviy'],
    description:
      'Kichik sher Simba taqdir sinovlariga dosh berib, magʻrur Pride Lands qiroliga aylanadi.',
    posterBg: 'https://image.tmdb.org/t/p/w1280/2bXbqYdUdNVa8VIWXVfclP2ICtT.jpg',
    backdropBg: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=1280',
    accentColor: '#85CED1',
    cast: [
      {
        id: 'lk1',
        name: 'Donald Glover',
        role: 'Simba',
        imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
      },
    ],
    director: 'Jon Favreau',
    type: 'movie',
  },
];

/**
 * Get catalog movie by ID
 */
export function getCatalogMovie(id?: string): CatalogMovie | undefined {
  if (!id) return undefined;
  const cleanId = id.trim().toLowerCase();
  return KADR_CATALOG.find(
    m =>
      m.id.toLowerCase() === cleanId ||
      m.id.toLowerCase().replace(/-/g, '') === cleanId.replace(/-/g, '')
  );
}

/**
 * Return formatted bilingual subtitle e.g. "Интерстеллар • Interstellar"
 */
export function getBilingualSubtitle(movie?: {
  title?: string;
  originalTitle?: string;
  russianTitle?: string;
  bilingualSubtitle?: string;
}): string {
  if (!movie) return '';
  if (movie.bilingualSubtitle) return movie.bilingualSubtitle;
  if (movie.russianTitle && movie.originalTitle) {
    return `${movie.russianTitle} • ${movie.originalTitle}`;
  }
  return movie.originalTitle || movie.title || '';
}

/**
 * Filter ONLY platform-available movies for the clicked actor or director
 */
export function getMoviesByActor(actorName: string): CatalogMovie[] {
  if (!actorName) return [];
  const normalized = actorName.trim().toLowerCase();

  const aliases = [normalized];
  if (normalized.includes('villeneuve') || normalized.includes('vilnyov')) {
    aliases.push('villeneuve', 'vilnyov');
  }
  if (normalized.includes('nolan')) {
    aliases.push('nolan');
  }
  if (normalized.includes('scott')) {
    aliases.push('scott');
  }

  return KADR_CATALOG.filter(movie => {
    const inCast = movie.cast.some(person => {
      const pName = (typeof person === 'string' ? person : person.name).toLowerCase();
      return aliases.some(alias => pName.includes(alias));
    });

    const dir = movie.director.toLowerCase();
    const isDirector = aliases.some(alias => dir.includes(alias));
    return inCast || isDirector;
  });
}

/**
 * Filter platform movies by genre
 */
export function getMoviesByGenre(genre: string): CatalogMovie[] {
  if (!genre) return KADR_CATALOG;
  const norm = genre.trim().toLowerCase();
  return KADR_CATALOG.filter(m =>
    m.genres.some(g => g.toLowerCase().includes(norm) || norm.includes(g.toLowerCase()))
  );
}

/**
 * Return Top 10 Weekly ranked movies
 */
export function getTop10WeeklyMovies(): CatalogMovie[] {
  return KADR_CATALOG.slice(0, 10);
}

/**
 * Filter catalog movies by search query & filter criteria
 */
export function filterCatalogMovies(filters: {
  query?: string;
  type?: string;
  genre?: string;
  tier?: string;
  yearRange?: string;
}): CatalogMovie[] {
  let list = [...KADR_CATALOG];

  if (filters.query && filters.query.trim().length > 0) {
    const q = filters.query.trim().toLowerCase();
    list = list.filter(m => {
      const inTitle = m.title.toLowerCase().includes(q);
      const inOrig = m.originalTitle.toLowerCase().includes(q);
      const inRus = m.russianTitle ? m.russianTitle.toLowerCase().includes(q) : false;
      const inDir = m.director.toLowerCase().includes(q);
      const inCast = m.cast.some(c => c.name.toLowerCase().includes(q));
      const inGenre = m.genres.some(g => g.toLowerCase().includes(q));
      return inTitle || inOrig || inRus || inDir || inCast || inGenre;
    });
  }

  if (filters.type && filters.type !== 'Barchasi') {
    const t = filters.type.toLowerCase();
    if (t === 'film') list = list.filter(m => m.type !== 'series');
    if (t === 'serial') list = list.filter(m => m.type === 'series');
    if (t === 'multfilm') list = list.filter(m => m.genres.some(g => g.toLowerCase().includes('anim')));
  }

  if (filters.genre && filters.genre !== 'Barchasi') {
    const gNorm = filters.genre.toLowerCase();
    list = list.filter(m => m.genres.some(g => g.toLowerCase().includes(gNorm)));
  }

  if (filters.tier && filters.tier !== 'Barchasi') {
    const tierNorm = filters.tier.toUpperCase();
    if (tierNorm === 'BEPUL') list = list.filter(m => m.tier === 'BEPUL' || m.isFree);
    if (tierNorm === 'OBUNA') list = list.filter(m => m.tier === 'OBUNA' && !m.isFree);
  }

  if (filters.yearRange && filters.yearRange !== 'Barchasi') {
    if (filters.yearRange === '2024–2026') {
      list = list.filter(m => m.year >= 2024);
    } else if (filters.yearRange === '2020–2023') {
      list = list.filter(m => m.year >= 2020 && m.year <= 2023);
    } else if (filters.yearRange === 'Klassika') {
      list = list.filter(m => m.year < 2020);
    }
  }

  return list;
}

/**
 * Get profile avatar and role for actor
 */
export function getActorInfo(actorName: string): { name: string; avatar: string; role: string } {
  const norm = actorName.trim().toLowerCase();
  const known = KNOWN_ACTOR_AVATARS[norm];

  for (const movie of KADR_CATALOG) {
    for (const member of movie.cast) {
      if (typeof member !== 'string' && member.name.toLowerCase().includes(norm)) {
        return {
          name: member.name,
          avatar:
            member.imageUrl ||
            known?.avatar ||
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
          role: member.role || known?.defaultRole || 'Aktyor',
        };
      }
    }
  }

  return {
    name: actorName,
    avatar: known?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
    role: known?.defaultRole || 'Aktyor',
  };
}

/**
 * Get human-readable title for a section/category key
 */
export function getCategoryTitle(key: string, fallback?: string): string {
  if (fallback && fallback.trim().length > 0) return fallback.trim();
  const norm = (key || '').toLowerCase().trim();
  switch (norm) {
    case 'top-10':
    case 'top-10-hafta':
      return 'TOP-10 hafta';
    case 'trending':
    case 'hozir-trendda':
      return 'Hozir trendda';
    case 'new-releases':
    case 'yangi-premyeralar':
      return 'Yangi premyeralar';
    case 'top-rated':
    case 'yuqori-reytingli':
    case 'durdonalar':
      return 'Yuqori reytingli durdonalar';
    case 'kids':
    case 'bolalar-uchun':
    case 'bolalar':
      return 'Bolalar uchun';
    case 'continue-watching':
    case 'davom-ettirish':
      return 'Davom ettirish';
    case 'similar':
    case 'oxshash-kinolar':
      return "O'xshash kinolar";
    default:
      return key.charAt(0).toUpperCase() + key.slice(1);
  }
}

/**
 * Return filtered full movie list for a specific category / section (Matching video_2.mp4)
 */
export function getMoviesByCategory(categoryKey: string, movieId?: string): CatalogMovie[] {
  const norm = (categoryKey || '').toLowerCase().trim();
  switch (norm) {
    case 'top-10':
    case 'top-10-hafta': {
      return getTop10WeeklyMovies();
    }
    case 'trending':
    case 'hozir-trendda': {
      return [...KADR_CATALOG].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    case 'new-releases':
    case 'yangi-premyeralar': {
      return [...KADR_CATALOG].sort(
        (a, b) => (b.year || 0) - (a.year || 0) || (b.rating || 0) - (a.rating || 0)
      );
    }
    case 'top-rated':
    case 'yuqori-reytingli':
    case 'durdonalar': {
      return [...KADR_CATALOG].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    case 'kids':
    case 'bolalar-uchun':
    case 'bolalar': {
      const kidsList = KADR_CATALOG.filter(m =>
        m.genres.some(g => {
          const gn = g.toLowerCase();
          return gn.includes('anim') || gn.includes('oilaviy') || gn.includes('fantaziya');
        })
      );
      return kidsList.length > 0 ? kidsList : KADR_CATALOG.slice(0, 6);
    }
    case 'continue-watching':
    case 'davom-ettirish': {
      const preferred = [
        'kadr-dune2',
        'kadr-bladerunner2049',
        'kadr-interstellar',
        'kadr-gladiator2',
        'kadr-oppenheimer',
        'kadr-inception',
      ];
      const found = preferred.map(id => getCatalogMovie(id)).filter(Boolean) as CatalogMovie[];
      return found.length > 0 ? found : KADR_CATALOG.slice(0, 6);
    }
    case 'similar':
    case 'oxshash-kinolar': {
      if (movieId) {
        const current = getCatalogMovie(movieId);
        if (current) {
          const others = KADR_CATALOG.filter(m => m.id !== current.id);
          const scored = others.map(m => {
            let score = 0;
            if (m.director === current.director) score += 3;
            for (const g of m.genres) {
              if (current.genres.includes(g)) score += 2;
            }
            return { movie: m, score };
          });
          scored.sort(
            (a, b) => b.score - a.score || (b.movie.rating || 0) - (a.movie.rating || 0)
          );
          return scored.map(s => s.movie);
        }
      }
      return KADR_CATALOG.slice(0, 9);
    }
    default: {
      const genreMovies = getMoviesByGenre(categoryKey);
      if (genreMovies.length > 0) return genreMovies;
      return KADR_CATALOG;
    }
  }
}
