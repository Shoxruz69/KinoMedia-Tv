import { localArt, LocalArtKey } from '../../assets/art';
import { ComicReadDirection } from '../utils/readerHelpers';

export type { ComicReadDirection };
export type LibraryItemType = 'book' | 'manga' | 'comic';

export interface BookChapter {
  id: string;
  number: number;
  title: string;
  readMinutes: number;
  paragraphs: string[];
}

export interface ComicSpeechBubble {
  speaker?: string;
  text: string;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
  style?: 'speech' | 'thought' | 'shout';
}

export interface ComicPagePanel {
  id: string;
  pageNumber: number;
  artKey: LocalArtKey;
  layout: 'full-bleed' | 'cinematic-split' | 'action-focus' | 'dramatic-wide';
  caption?: string;
  sfx?: string;
  sfxColor?: string;
  bubbles: ComicSpeechBubble[];
  tintOverlay: string;
}

export interface ComicChapter {
  id: string;
  number: number;
  title: string;
  pages: ComicPagePanel[];
}

export interface LibraryItemBase {
  id: string;
  type: LibraryItemType;
  title: string;
  subtitle: string;
  author: string;
  year: number;
  rating: number;
  genres: string[];
  description: string;
  coverArtKey: LocalArtKey;
  accentColor: string;
  tier: 'BEPUL' | 'OBUNA';
  ageRating: string;
}

export interface BookItem extends LibraryItemBase {
  type: 'book';
  totalPages: number;
  language: string;
  chapters: BookChapter[];
}

export interface ComicOrMangaItem extends LibraryItemBase {
  type: 'manga' | 'comic';
  defaultDirection: ComicReadDirection;
  isMonochrome?: boolean;
  chapters: ComicChapter[];
}

export type LibraryItem = BookItem | ComicOrMangaItem;

export function getLibraryCoverSource(artKey: LocalArtKey) {
  return localArt[artKey];
}

export const LIBRARY_CATALOG: LibraryItem[] = [
  // =========================================================================
  // KITOBLAR (BOOKS)
  // =========================================================================
  {
    id: 'book-otkan-kunlar',
    type: 'book',
    title: "O'tkan kunlar",
    subtitle: 'O‘zbek romanchiligi durdonasi',
    author: 'Abdulla Qodiriy',
    year: 1926,
    rating: 9.7,
    genres: ['Klassika', 'Tarixiy', 'Drama'],
    description:
      'XIX asr Turkiston hayoti, Otabek va Kumushbibining pok sevgisi hamda xalq taqdiri haqida o‘lmas tarixiy roman.',
    coverArtKey: 'genre-history',
    accentColor: '#F5B041',
    tier: 'BEPUL',
    ageRating: '12+',
    totalPages: 384,
    language: "O'zbekcha",
    chapters: [
      {
        id: 'ok-ch-1',
        number: 1,
        title: '1-bob. Marg‘ilon karvonsaroyida',
        readMinutes: 6,
        paragraphs: [
          '1264-inchi hijriy, dalv oyining o‘n yettinchisi, qishki kunlarning biri, quyosh botqan, tevarakdan shom azoni eshitiladir... Darbozasi sharqi-janubiyga qaratib qurilg‘an bu dongdor saroyni Toshkand, Samarqand va Buxoro savdogarlari egallaganlar.',
          'Saroyning to‘ridagi keng va yorug‘ hujrada yoshgina, kelishgan bir yigit — Otabek o‘ychan holda sham yorug‘ida daftar varaqlab o‘tirar edi. Uning nigohida ham bosiqlik, ham uzoq safar charchog‘i bilan qorishgan teran bir ma’no sezilardi.',
          'Tashqarida sovuq shamol karvonsaroy hovlisidagi chinor shoxlarini tebratardi. Eshik sekin taqillab, ichkariga Hasanali kirdi. U qo‘lidagi mis choynakni sandiq ustiga qo‘yib, Otabekka mehr bilan qaradi.',
          '— Bek o‘g‘lim, Marg‘ilon bozoridan qaytganingizdan buyon negadir xayolingiz parishon ko‘rinadi, — dedi Hasanali ohista ovozda. — Choy ichib oling, sovib qolmasin.',
          'Otabek boshini ko‘tarib, jilmaydi. Uning ko‘z o‘ngidan kunduzi ariq bo‘yida tasodifan uchratgan o‘sha nurli chehra — Kumushbibining siymosi ketmas edi. Go‘yo qishki sovuq kun ichida bahor nafasi esib o‘tganday edi.',
          '— Hech gap emas, ota, — dedi u sokinlik bilan. — Faqat bu shaharning havosi ham, odamlari ham menga juda boshqacha, juda yaqin tuyulyapti.',
          'Hujra ichida sham alangasi bir silkinib qo‘ydi. Otabek deraza ortidagi yulduzli osmonga boqib, hayotining eng muhim burilishi aynan shu oqshomdan boshlanayotganini yuragi bilan his etdi.',
        ],
      },
      {
        id: 'ok-ch-2',
        number: 2,
        title: '2-bob. Otabek va Kumushbibi',
        readMinutes: 5,
        paragraphs: [
          'Mirzakarim qutidorning hovlisi keng, sarishta va fayzli edi. Hovli o‘rtasidagi hovuz suvi tonggi quyosh nurlarida kumushdek yaltirab turardi. Oftoboyim mehmon kutish taraddudida ayvonni bezatardi.',
          'Ichkari uyda esa Kumushbibi deraza pardasini sal surib, hovlidagi sokinlikka quloq solardi. Uning ko‘nglida ajib bir hayajon va shirin xavotir uyg‘ongan edi.',
          'Toshkandlik mehmon haqidagi gap-so‘zlar butun mahallaga tarqalib ulgurgandi. Otabekning odobi, bilimi va mardligi haqida hamma hurmat bilan so‘zlardi.',
          'Kechga yaqin qutidorning uyida dasturxon yozildi. Suhbat chog‘ida Otabek yurt taqdiri, adolat va ilm-ma’rifat haqida shunday vazmin va teran fikrlar aytdiki, davradagi keksa kishilar ham unga tahsin o‘qidilar.',
          'Shu kecha Marg‘ilon osmoni ostida ikki pok qalbning taqdiri bir-biriga bog‘landi — bu muhabbat keyinchalik butun bir davr sinovlaridan o‘tishi kerak edi.',
        ],
      },
      {
        id: 'ok-ch-3',
        number: 3,
        title: '3-bob. Toshkandga maktub',
        readMinutes: 5,
        paragraphs: [
          'Karvon Toshkand sari yo‘lga chiqar ekan, Otabek otasi Yusufbek hojiga mufassal maktub bitdi. Har bir satrda hurmat, sadoqat va yoshlikning beg‘ubor orzulari mujassam edi.',
          'Yusufbek hoji maktubni o‘qib bo‘lgach, uzoq sukut saqladi. U o‘g‘lining kamolotidan quvonsa-da, zamonaning notinchligi, beklar o‘rtasidagi nizolar uning yuragini g‘ash qilardi.',
          '— O‘g‘limiz endi yosh bola emas, — dedi u O‘zbekoyimga qarab. — Uning fikri tiniq, niyati pok. Lekin zamon bizdan hushyorlik va sabr talab etadi.',
          'Shunday qilib, Marg‘ilon va Toshkand oralig‘idagi uzun yo‘llar faqat savdo karvonlarining emas, balki muhabbat, sadoqat va tarixiy sinovlarning yo‘liga aylandi.',
        ],
      },
    ],
  },
  {
    id: 'book-dune',
    type: 'book',
    title: 'Dune: Qum sayyorasi',
    subtitle: 'Ilmiy-fantastika shoh asari',
    author: 'Frank Herbert',
    year: 1965,
    rating: 9.5,
    genres: ['Fantastika', 'Sarguzasht', 'Siyosat'],
    description:
      'Koinotdagi eng qimmatli modda — melanj joylashgan Arrakis cho‘l sayyorasida Pol Atreydesning taqdir va omon qolish yo‘li.',
    coverArtKey: 'poster-dune2',
    accentColor: '#85CED1',
    tier: 'OBUNA',
    ageRating: '12+',
    totalPages: 492,
    language: "O'zbekcha",
    chapters: [
      {
        id: 'dune-ch-1',
        number: 1,
        title: '1-bob. Arrakis osmoni',
        readMinutes: 6,
        paragraphs: [
          'Arrakis — koinot xaritalarida oddiy sariq nuqta bo‘lib ko‘rinsa-da, butun imperiyaning yuragi aynan shu jazirama qumliklar ostida urardi. Bu yerda bir tomchi suv oltindan ham qimmat edi.',
          'Kaladan qal’asining sokin yomg‘irlarini ortda qoldirgan Pol Atreydes ilk bor Arrakin shahrining qizg‘ish ufqiga boqdi. Issiq shamol qum zarralarini deraza oynasiga shitirlatib urardi.',
          '— Qo‘rquv — aql qotilidir, — deb pichirladi Pol ichida onasi Ledi Jessica o‘rgatgan qadimiy so‘zlarni takrorlar ekan. — Men qo‘rquvga yuzma-yuz qarayman va uning yonimdan o‘tib ketishiga yo‘l qo‘yaman.',
          'Gersog Leto o‘g‘lining yelkasiga qo‘lini qo‘ydi. Uning nigohi uzoqdagi Qalqon Devori tog‘lariga qadalgan edi.',
          '— Bu yerda bizni do‘stlardan ko‘ra ko‘proq sinovlar kutmoqda, Pol. Lekin cho‘lning haqiqiy kuchi Harkonnenlarning qurolida emas — bu zaminda yashovchi Fremenlarning irodasidadir.',
          'Uzoq ufqda ikkinchi oy ko‘tarildi. Qum barxanlari ortida esa ulkan qum chuvalchangining sokin, ammo dahshatli harakati sezilgandek bo‘ldi.',
        ],
      },
      {
        id: 'dune-ch-2',
        number: 2,
        title: '2-bob. Stillsuit va cho‘l qonuni',
        readMinutes: 5,
        paragraphs: [
          'Liet-Kynes Atreydeslar jamoasiga stillsuit — suvni tejovchi cho‘l libosini tekshirar ekan, Polning kiyimni hech kim o‘rgatmasdan to‘g‘ri taqqanini ko‘rib hayratda qoldi.',
          '— Buni sizga kim o‘rgatdi? — so‘radi planetolog sinchkov nigoh bilan.',
          '— Hech kim, — javob berdi Pol. — Shunchaki tabiiy ravishda shunday taqilishi kerakdek tuyuldi.',
          'Kynes ichida qadimiy Fremen bashoratini esladi: "U sizning odatlaringizni tug‘ilgandek biladi..." Cho‘l shamoli yana kuchayib, ziravor — dolchin hidini havo bo‘ylab taratdi.',
        ],
      },
      {
        id: 'dune-ch-3',
        number: 3,
        title: '3-bob. Sietch Tabr tomon',
        readMinutes: 5,
        paragraphs: [
          'Tungi cho‘l kunduzgidan butunlay boshqacha edi. Harorat keskin tushib, yulduzlar xuddi qo‘l cho‘zsa yetadigandek yaqin va yorqin porlardi.',
          'Pol va Jessica qum ustida maromsiz qadam tashlab borishardi — chunki bir tekis qadam tovushi cho‘l qa’ridagi ulkan mavjudotlarni uyg‘otib yuborishi mumkin edi.',
          'Ufqda qora qoyalar ko‘rindi. O‘sha qoyalar ortida yangi hayot, yangi nom — Muad’Dib va butun koinotni o‘zgartiradigan taqdir kutib turardi.',
        ],
      },
    ],
  },
  {
    id: 'book-shum-bola',
    type: 'book',
    title: 'Shum bola',
    subtitle: 'Quvnoq va samimiy bolalik qissasi',
    author: "G'afur G'ulom",
    year: 1936,
    rating: 9.4,
    genres: ['Klassika', 'Komediya', 'Sarguzasht'],
    description:
      'Qoravoyning Toshkent ko‘chalaridagi sho‘xliklari, topqirligi va unutilmas "inshoolloh, hech narsa bo‘lmagan" hazillari.',
    coverArtKey: 'genre-animation',
    accentColor: '#F5B041',
    tier: 'BEPUL',
    ageRating: '6+',
    totalPages: 212,
    language: "O'zbekcha",
    chapters: [
      {
        id: 'sb-ch-1',
        number: 1,
        title: '1-bob. Eski shahar bozori',
        readMinutes: 4,
        paragraphs: [
          'Eski shahar bozori tong sahardan qaynardi. Novvoyxonalardan issiq patir hidi anqir, samovarxonalarda choynaklar shaqir-shuqur qilib turardi.',
          'Biz — mahallaning eng sho‘x bolalari — har kuni yangi bir sarguzasht topmasak, kunimiz o‘tmagandek bo‘lardi. Omon bilan birga bozor rastalari orasidan o‘tib, hamma yangilikdan birinchi bo‘lib xabar topardik.',
          '— Qoravoy, bugun qaysi tomonga ketamiz? — so‘radi Omon ko‘zlari yonib.',
          '— Yur, avval chorsudagi qiziqchilarni ko‘ramiz, keyin esa omadimizni sinaymiz! — dedim men kulib. Axir bolalikda dunyo shu qadar katta va sirli ko‘rinadiki, har burilishda yangi hikoya yashiringan bo‘ladi.',
        ],
      },
      {
        id: 'sb-ch-2',
        number: 2,
        title: '2-bob. Sariboyning bog‘ida',
        readMinutes: 4,
        paragraphs: [
          'Sariboyning bog‘ida xizmatga kirganimda, u menga bitta shart qo‘ydi: "Yolg‘on gapirmaysan, faqat rostini aytasan!" Men ham bosh irg‘ab rozi bo‘ldim.',
          'Biroq insonning topqirligi qiyin damda sinovdan o‘tadi. Kechqurun boyga xabar olib kelganimda, har bir so‘zni shunday ustalik bilan aytdimki, avvaliga hammasi tinchdek tuyuldi...',
          'Bu qissa faqat kulgi emas — u hayotni sevish, har qanday qiyinchilikda ham tushkunlikka tushmaslik va samimiy do‘stlik haqida edi.',
        ],
      },
    ],
  },

  // =========================================================================
  // MANGALAR (MANGA — Default RTL or Webtoon, Stylized Monochrome Ink Look)
  // =========================================================================
  {
    id: 'manga-samurai-kadr',
    type: 'manga',
    title: 'Qizil Oy Samurayi',
    subtitle: 'Akai Tsuki no Kenshi • Manga',
    author: 'Akira Sato',
    year: 2025,
    rating: 9.3,
    genres: ['Manga', 'Jangari', 'Tarixiy'],
    description:
      'Qizil oy ko‘tarilgan kechada yolg‘iz qilichboz Ren qadimiy qal’ani qorong‘i klandan himoya qilish uchun qaytadi.',
    coverArtKey: 'poster-gladiator2',
    accentColor: '#F5B041',
    tier: 'BEPUL',
    ageRating: '16+',
    defaultDirection: 'rtl',
    isMonochrome: true,
    chapters: [
      {
        id: 'ms-ch-1',
        number: 1,
        title: '1-bob: Qizil oy ko‘tarilishi',
        pages: [
          {
            id: 'ms-1-p1',
            pageNumber: 1,
            artKey: 'wallpaper-gladiator',
            layout: 'full-bleed',
            caption: 'KYOTO CHEGARASI — YARIM TUN',
            sfx: 'SHUUU...',
            sfxColor: '#F5B041',
            tintOverlay: 'rgba(18, 14, 20, 0.56)',
            bubbles: [
              {
                speaker: 'REN',
                text: 'Yetti yil o‘tdi... Ammo bu shamol hanuz o‘sha jang hidini olib keladi.',
                position: 'top-right',
                style: 'thought',
              },
            ],
          },
          {
            id: 'ms-1-p2',
            pageNumber: 2,
            artKey: 'poster-gladiator2',
            layout: 'action-focus',
            caption: 'DARVOZA OLDIDA SOYA HARAKATLANDI',
            sfx: 'SHING!!',
            sfxColor: '#85CED1',
            tintOverlay: 'rgba(24, 12, 18, 0.45)',
            bubbles: [
              {
                speaker: 'SOQCHI',
                text: 'To‘xta! Qizil oy kechasida bu yo‘ldan hech kim o‘ta olmaydi!',
                position: 'top-left',
                style: 'shout',
              },
              {
                speaker: 'REN',
                text: 'Men ruxsat so‘rash uchun kelmadim.',
                position: 'bottom-right',
                style: 'speech',
              },
            ],
          },
          {
            id: 'ms-1-p3',
            pageNumber: 3,
            artKey: 'genre-action',
            layout: 'cinematic-split',
            sfx: 'KLAANG!!',
            sfxColor: '#F5B041',
            tintOverlay: 'rgba(15, 12, 16, 0.48)',
            bubbles: [
              {
                speaker: 'KURO',
                text: 'Bunday tezkor zarba... Sen afsonaviy Qizil Oy shogirdimisan?!',
                position: 'top-right',
                style: 'shout',
              },
            ],
          },
          {
            id: 'ms-1-p4',
            pageNumber: 4,
            artKey: 'genre-thriller',
            layout: 'dramatic-wide',
            caption: 'QILICH QINIDAN BIR SONIYAGA CHIQDI VA QAYTDI',
            sfx: 'ZASH!!',
            sfxColor: '#85CED1',
            tintOverlay: 'rgba(12, 10, 14, 0.50)',
            bubbles: [
              {
                speaker: 'REN',
                text: 'Ustozimning qilichini qaytaring. Keyingi safar ogohlantirmayman.',
                position: 'bottom-left',
                style: 'speech',
              },
            ],
          },
          {
            id: 'ms-1-p5',
            pageNumber: 5,
            artKey: 'genre-history',
            layout: 'full-bleed',
            caption: 'DAVOMI 2-BOBDA...',
            sfx: 'DOOOM...',
            sfxColor: '#F5B041',
            tintOverlay: 'rgba(20, 10, 14, 0.52)',
            bubbles: [
              {
                speaker: 'QAL’A SARDORI',
                text: 'Demak, u rostdan ham qaytibdi. Tayyorlaning!',
                position: 'top-right',
                style: 'speech',
              },
            ],
          },
        ],
      },
      {
        id: 'ms-ch-2',
        number: 2,
        title: '2-bob: Tosh ko‘prikdagi duel',
        pages: [
          {
            id: 'ms-2-p1',
            pageNumber: 1,
            artKey: 'trailer-gladiator2',
            layout: 'dramatic-wide',
            caption: 'TUMANLI TOSH KO‘PRIK',
            sfx: 'GURRR...',
            sfxColor: '#85CED1',
            tintOverlay: 'rgba(16, 14, 20, 0.48)',
            bubbles: [
              {
                speaker: 'REN',
                text: 'Tuman qalinlashdi. Dushman uch tomondan o‘rab olyapti.',
                position: 'top-right',
                style: 'thought',
              },
            ],
          },
          {
            id: 'ms-2-p2',
            pageNumber: 2,
            artKey: 'genre-action',
            layout: 'action-focus',
            sfx: 'FLASH!!',
            sfxColor: '#F5B041',
            tintOverlay: 'rgba(14, 12, 16, 0.46)',
            bubbles: [
              {
                speaker: 'SARDOR',
                text: 'Qani ko‘raylik, yetti yilda nimani o‘rganding!',
                position: 'top-left',
                style: 'shout',
              },
              {
                speaker: 'REN',
                text: 'Sabrni... va bitta aniq zarbani.',
                position: 'bottom-right',
                style: 'speech',
              },
            ],
          },
          {
            id: 'ms-2-p3',
            pageNumber: 3,
            artKey: 'wallpaper-gladiator',
            layout: 'full-bleed',
            caption: '2-BOB YAKUNLANDI',
            sfx: 'SHHH...',
            sfxColor: '#85CED1',
            tintOverlay: 'rgba(12, 10, 14, 0.55)',
            bubbles: [
              {
                speaker: 'REN',
                text: 'Bu faqat boshlanishi. Haqiqiy sir saroy ichkarisida.',
                position: 'bottom-left',
                style: 'speech',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'manga-cyber-toshkent',
    type: 'manga',
    title: 'Neo-Toshkent 2099',
    subtitle: 'Kiberpank Manga Seriali',
    author: 'Kenji Takahashi & Timur',
    year: 2026,
    rating: 9.1,
    genres: ['Manga', 'Kiberpank', 'Sci-Fi'],
    description:
      '2099-yil neon Chorsu minoralari ostida xotira kodlarini qutqaruvchi yosh xaker Laylo va android K-9 sarguzashti.',
    coverArtKey: 'poster-bladerunner2049',
    accentColor: '#85CED1',
    tier: 'BEPUL',
    ageRating: '12+',
    defaultDirection: 'webtoon',
    isMonochrome: true,
    chapters: [
      {
        id: 'ct-ch-1',
        number: 1,
        title: '1-bob: Neon Chorsu signali',
        pages: [
          {
            id: 'ct-1-p1',
            pageNumber: 1,
            artKey: 'wallpaper-bladerunner',
            layout: 'full-bleed',
            caption: 'NEO-TOSHKENT • SEKTOR 04 • 2099',
            sfx: 'BZZZT!',
            sfxColor: '#85CED1',
            tintOverlay: 'rgba(10, 16, 24, 0.50)',
            bubbles: [
              {
                speaker: 'LAYLO',
                text: 'Shahar tarmog‘idan noma’lum shifrlangan signal keldi... Bu oddiy xato emas!',
                position: 'top-left',
                style: 'speech',
              },
            ],
          },
          {
            id: 'ct-1-p2',
            pageNumber: 2,
            artKey: 'poster-bladerunner2049',
            layout: 'cinematic-split',
            sfx: 'PING!!',
            sfxColor: '#F5B041',
            tintOverlay: 'rgba(12, 16, 24, 0.45)',
            bubbles: [
              {
                speaker: 'K-9',
                text: 'Laylo, xavf darajasi 92%. Korporatsiya dronlari tomga yaqinlashmoqda.',
                position: 'top-right',
                style: 'shout',
              },
              {
                speaker: 'LAYLO',
                text: 'Yaxshi! Unda yuklab olishni 10 soniyada yakunlashimiz shart!',
                position: 'bottom-left',
                style: 'speech',
              },
            ],
          },
          {
            id: 'ct-1-p3',
            pageNumber: 3,
            artKey: 'wallpaper-matrix',
            layout: 'action-focus',
            caption: 'TIZIM YADROSIGA KIRISH: 100%',
            sfx: 'KRAK-ZAP!',
            sfxColor: '#85CED1',
            tintOverlay: 'rgba(8, 16, 20, 0.52)',
            bubbles: [
              {
                speaker: 'LAYLO',
                text: 'Topdim! Bu arxivda shaharning butun unutilgan tarixi saqlangan ekan!',
                position: 'bottom-right',
                style: 'shout',
              },
            ],
          },
          {
            id: 'ct-1-p4',
            pageNumber: 4,
            artKey: 'genre-scifi',
            layout: 'full-bleed',
            caption: '1-BOB TUGADI • KEYINGI BOB TEZ KUNDA',
            sfx: 'WHOOSH!',
            sfxColor: '#F5B041',
            tintOverlay: 'rgba(10, 14, 22, 0.48)',
            bubbles: [
              {
                speaker: 'K-9',
                text: 'Sakra, Laylo! Poyezd pastdan o‘tyapti!',
                position: 'top-right',
                style: 'shout',
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // KOMIKSLAR (FULL-COLOR COMICS — Default LTR or Webtoon)
  // =========================================================================
  {
    id: 'comic-galaktika',
    type: 'comic',
    title: 'Yulduzlararo Chegara',
    subtitle: 'Full-Color Sci-Fi Komiks',
    author: 'Nova Comics Studio',
    year: 2026,
    rating: 9.2,
    genres: ['Komiks', 'Kosmos', 'Fantastika'],
    description:
      'Qora tuynuk ortidagi noma’lum galaktikaga ilk bor kirib borgan "Samarqand-7" ekipajining rangli grafik romani.',
    coverArtKey: 'wallpaper-interstellar',
    accentColor: '#85CED1',
    tier: 'BEPUL',
    ageRating: '12+',
    defaultDirection: 'ltr',
    isMonochrome: false,
    chapters: [
      {
        id: 'cg-ch-1',
        number: 1,
        title: '1-qism: Gorizont ortida',
        pages: [
          {
            id: 'cg-1-p1',
            pageNumber: 1,
            artKey: 'wallpaper-interstellar',
            layout: 'full-bleed',
            caption: 'ORBITA: GARGANTUA CHEGARASI • 04:12',
            sfx: 'VROOOM!!',
            sfxColor: '#85CED1',
            tintOverlay: 'rgba(10, 12, 24, 0.30)',
            bubbles: [
              {
                speaker: 'KAPITAN AZIZ',
                text: 'Barcha dvigatellar to‘liq quvvatda! Gravitatsiya to‘lqinidan chiqib ketyapmiz!',
                position: 'top-left',
                style: 'shout',
              },
            ],
          },
          {
            id: 'cg-1-p2',
            pageNumber: 2,
            artKey: 'background-cosmic',
            layout: 'cinematic-split',
            sfx: 'BEEP-BEEP!',
            sfxColor: '#F5B041',
            tintOverlay: 'rgba(14, 10, 24, 0.28)',
            bubbles: [
              {
                speaker: 'DOKTOR NILUFAR',
                text: 'Qaranglar! Oldinda kislorodli ko‘k sayyora signali aniqlandi!',
                position: 'top-right',
                style: 'speech',
              },
              {
                speaker: 'KAPITAN AZIZ',
                text: 'Kursni o‘sha tomonga buramiz. Insoniyatning yangi uyi shu yerda bo‘lishi mumkin.',
                position: 'bottom-left',
                style: 'speech',
              },
            ],
          },
          {
            id: 'cg-1-p3',
            pageNumber: 3,
            artKey: 'wallpaper-dune',
            layout: 'dramatic-wide',
            caption: 'YANGI SAYYORA ATMOSFERASIGA KIRISH',
            sfx: 'KRAKOOOM!!',
            sfxColor: '#F5B041',
            tintOverlay: 'rgba(28, 14, 16, 0.30)',
            bubbles: [
              {
                speaker: 'DOKTOR NILUFAR',
                text: 'Qo‘nish muvaffaqiyatli! Havo harorati +22°C... Biz buni uddaladik!',
                position: 'bottom-right',
                style: 'shout',
              },
            ],
          },
          {
            id: 'cg-1-p4',
            pageNumber: 4,
            artKey: 'genre-scifi',
            layout: 'full-bleed',
            caption: '1-QISM YAKUNI • 2-QISM OCHIQ',
            sfx: 'HUMMM...',
            sfxColor: '#85CED1',
            tintOverlay: 'rgba(10, 14, 24, 0.34)',
            bubbles: [
              {
                speaker: 'KAPITAN AZIZ',
                text: 'Shoshmang... Qoyalar ustida kimdir qoldirgan qadimiy yorug‘lik belgisi yonmoqda!',
                position: 'top-left',
                style: 'thought',
              },
            ],
          },
        ],
      },
      {
        id: 'cg-ch-2',
        number: 2,
        title: '2-qism: Qadimiy mayoq',
        pages: [
          {
            id: 'cg-2-p1',
            pageNumber: 1,
            artKey: 'wallpaper-oppenheimer',
            layout: 'action-focus',
            caption: 'NOMALUM MAYOQ ICHKARISI',
            sfx: 'KLIINK!',
            sfxColor: '#F5B041',
            tintOverlay: 'rgba(24, 12, 14, 0.34)',
            bubbles: [
              {
                speaker: 'DOKTOR NILUFAR',
                text: 'Bu qurilma ming yillardan beri koinotga xarita yuborib turgan ekan!',
                position: 'top-right',
                style: 'speech',
              },
            ],
          },
          {
            id: 'cg-2-p2',
            pageNumber: 2,
            artKey: 'wallpaper-interstellar',
            layout: 'full-bleed',
            caption: 'YANGI GALAKTIKA OCHILDI',
            sfx: 'WOOOSH!!',
            sfxColor: '#85CED1',
            tintOverlay: 'rgba(10, 14, 26, 0.32)',
            bubbles: [
              {
                speaker: 'KAPITAN AZIZ',
                text: 'Yerga signal yuboring: biz yolg‘iz emasmiz!',
                position: 'bottom-left',
                style: 'shout',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'comic-jaloliddin',
    type: 'comic',
    title: 'Jaloliddin: Olovli Qilich',
    subtitle: 'Tarixiy Grafik Roman • Komiks',
    author: 'KinoMedia Comics',
    year: 2026,
    rating: 9.6,
    genres: ['Komiks', 'Tarixiy', 'Jangari'],
    description:
      'Sulton Jaloliddin Manguberdining jasorati va qahramonligi zamonaviy rangli komiks sahifalarida.',
    coverArtKey: 'wallpaper-gladiator',
    accentColor: '#F5B041',
    tier: 'BEPUL',
    ageRating: '12+',
    defaultDirection: 'ltr',
    isMonochrome: false,
    chapters: [
      {
        id: 'cj-ch-1',
        number: 1,
        title: '1-qism: Parvon tongi',
        pages: [
          {
            id: 'cj-1-p1',
            pageNumber: 1,
            artKey: 'genre-history',
            layout: 'full-bleed',
            caption: 'PARVON VODIYSI • 1221-YIL',
            sfx: 'DUK-DUK!!',
            sfxColor: '#F5B041',
            tintOverlay: 'rgba(36, 12, 16, 0.32)',
            bubbles: [
              {
                speaker: 'JALOLIDDIN',
                text: 'Bugun ortga yo‘l yo‘q! Har bir qadamimiz Vatan sha’ni uchundir!',
                position: 'top-left',
                style: 'shout',
              },
            ],
          },
          {
            id: 'cj-1-p2',
            pageNumber: 2,
            artKey: 'wallpaper-gladiator',
            layout: 'action-focus',
            sfx: 'SHING-KLANG!!',
            sfxColor: '#85CED1',
            tintOverlay: 'rgba(32, 12, 16, 0.30)',
            bubbles: [
              {
                speaker: 'SARKARDA',
                text: 'O‘ng qanot tayyor! Bayroq ko‘tarilishi bilan olg‘a!',
                position: 'top-right',
                style: 'shout',
              },
              {
                speaker: 'JALOLIDDIN',
                text: 'Birga harakat qilamiz — g‘alaba bizniki!',
                position: 'bottom-left',
                style: 'speech',
              },
            ],
          },
          {
            id: 'cj-1-p3',
            pageNumber: 3,
            artKey: 'genre-action',
            layout: 'dramatic-wide',
            caption: 'G‘ALABA SADOLARI VODIYNI TUTDI',
            sfx: 'URAAA!!',
            sfxColor: '#F5B041',
            tintOverlay: 'rgba(28, 12, 14, 0.32)',
            bubbles: [
              {
                speaker: 'JALOLIDDIN',
                text: 'Bu g‘alaba xalqimizning bukilmas irodasi ramzidir.',
                position: 'bottom-right',
                style: 'speech',
              },
            ],
          },
        ],
      },
    ],
  },
];

export function getLibraryItem(id?: string): LibraryItem | undefined {
  if (!id) return undefined;
  return LIBRARY_CATALOG.find(item => item.id === id);
}

export function getBookItem(id?: string): BookItem | undefined {
  const item = getLibraryItem(id);
  return item?.type === 'book' ? item : undefined;
}

export function getComicOrMangaItem(id?: string): ComicOrMangaItem | undefined {
  const item = getLibraryItem(id);
  return item && (item.type === 'manga' || item.type === 'comic') ? item : undefined;
}

export function filterLibraryItems(
  type: 'all' | LibraryItemType,
  query: string
): LibraryItem[] {
  const q = query.trim().toLowerCase();
  return LIBRARY_CATALOG.filter(item => {
    if (type !== 'all' && item.type !== type) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q) ||
      item.genres.some(g => g.toLowerCase().includes(q))
    );
  });
}
