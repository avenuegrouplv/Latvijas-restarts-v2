import { MEMBER_IMAGES } from '../memberImages';

export interface YouthAnchorTab {
  id: string;
  label: string;
  href: string;
}

export interface YouthTeamMember {
  id: string;
  name: string;
  role: string;
  affiliation?: string;
  image?: string;
  imageClass?: string;
  profilePath?: string;
  isPlaceholder?: boolean;
}

export interface YouthActivityItem {
  id: string;
  index: string;
  title: string;
  description: string;
  highlights: string[];
  featured?: boolean;
}

export interface YouthNewsItem {
  id: string;
  date: string;
  title: string;
  excerpt: string;
  content?: string[];
  image?: string;
  imageClass?: string;
}

export interface YouthEventItem {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  registrationUrl?: string;
}

export interface YouthGalleryItem {
  id: string;
  type: 'photo' | 'video';
  format: 'landscape' | 'portrait' | 'vertical-reel';
  title: string;
  caption?: string;
  src: string;
  poster?: string;
  platform?: 'Reels' | 'TikTok' | 'Foto';
}

export interface YouthGalleryAlbum {
  id: string;
  type: 'photo' | 'video';
  label: string;
  title: string;
}

export interface YouthSocialLink {
  id: 'instagram' | 'facebook' | 'tiktok' | 'x';
  shortLabel: string;
  name: string;
  handle?: string;
  url: string | null;
  optional?: boolean;
}

export interface YouthApplicationPayload {
  firstName: string;
  lastName: string;
  age: string;
  phone: string;
  email: string;
  motivation: string;
  consent: boolean;
  website?: string; // Honeypot field (must stay empty)
}

/**
 * Publiskās pieejamības slēdzis.
 * Kamēr vērtība ir `false`:
 *  - sadaļa pieejama tikai ar tiešo URL `/nakotnes-restarts`
 *  - lapai ir `noindex, nofollow` meta un `X-Robots-Tag` galvene
 *  - sadaļa nav pievienota publiskajai izvēlnei, kājenei vai sitemap.xml
 *
 * Lai vēlāk aktivizētu publiskošanu, iestatiet:
 *   NAKOTNES_RESTARTS_PUBLIC=true (serverim)
 *   VITE_NAKOTNES_RESTARTS_PUBLIC=true (frontend būvējumam)
 * un tad aktivizējiet izvēlnes punktu starp "Aktualitātes" un "Kontakti",
 * akcenta joslu zem galvenes un pievienojiet URL `public/sitemap.xml`.
 */
export const NAKOTNES_RESTARTS_PUBLIC: boolean =
  import.meta.env.VITE_NAKOTNES_RESTARTS_PUBLIC === 'true';

export const NAKOTNES_RESTARTS_CONFIG = {
  route: '/nakotnes-restarts',
  projectTag: 'Nākotnes restarts',
  isPublic: NAKOTNES_RESTARTS_PUBLIC,
  heroImage: '/Nakotnes-restarts.webp',
  heroImageAlt: 'Nākotnes restarts komandas ilustrācija — V. Lakše',
  heroArtistCredit: 'Ilustrācija: V. Lakše (Ghetto Artist) — pagaidu kompozīcijas slānis',
  heroBgColor: '#F3F1ED',
  accentColor: '#9E1B32',
  privacyPolicyPath: '/privatuma-politika',
  legacyJoinPath: '/iesniegums',
  apiEndpoint: '/api/nakotnes-restarts/apply',
  contactEmail: 'latvijasrestarts@gmail.com',
} as const;

export const YOUTH_NAV_TABS: YouthAnchorTab[] = [
  { id: 'kas-mes-esam', label: 'KAS MĒS ESAM', href: '#kas-mes-esam' },
  { id: 'ko-daram', label: 'KO DARĀM', href: '#ko-daram' },
  { id: 'kur-tiekamies', label: 'KUR TIEKAMIES', href: '#kur-tiekamies' },
  { id: 'galerija', label: 'GALERIJA', href: '#galerija' },
  { id: 'pieteiksanas', label: 'PIETEIKŠANĀS', href: '#pieteiksanas' },
];

export const YOUTH_MISSION = {
  title: 'Misija un vērtības',
  paragraphs: [
    '“Nākotnes restarts” ir jauniešu organizācija biedrības “Latvijas restarts” paspārnē, kas radīta jauniešiem, kuri vēlas ne tikai sekot līdzi notikumiem, bet paši piedalīties to veidošanā. Mēs dodam praktisku vidi izaugsmei, jaunai pieredzei un sarunām ar cilvēkiem, no kuriem var mācīties.',
    'Mūsu pamatvērtība ir aktīva un atbildīga rīcība — katram jaunietim ir iespēja paust savas idejas, pārbaudīt tās komandā un uzņemties iniciatīvu. Apvienojot zinātkāri, savstarpēju cieņu un ambīciju darīt lietas jēgpilni, jaunieši soli pa solim veido gan savu nākotni, gan stiprāku Latviju.',
  ],
};

/**
 * Vadītājs — norādīta tikai apstiprinātā informācija un esošais profila attēls.
 * Nekādi papildu biogrāfiski fakti vai amati netiek izdomāti.
 */
export const YOUTH_LEADER: YouthTeamMember = {
  id: 'aivis-cerins',
  name: 'Aivis Ceriņš',
  role: '“Nākotnes restarts” vadītājs',
  affiliation: 'Biedrības “Latvijas restarts” biedrs',
  image: MEMBER_IMAGES['aivis-cerins'] || '/aivis-cerins.webp',
  imageClass: 'object-cover object-top origin-top scale-[1.03]',
  profilePath: '/biedri/aivis-cerins',
};

/**
 * Komandas dalībnieku saraksts.
 * Lai pievienotu reālus komandas dalībniekus, nomainiet viettura ierakstus ar
 * īstajiem vārdiem, lomām un fotoattēliem `public/` mapē.
 */
export const YOUTH_TEAM_MEMBERS: YouthTeamMember[] = [
  {
    id: 'slot-1',
    name: 'Komandas dalībnieks',
    role: '',
    isPlaceholder: true,
  },
  {
    id: 'slot-2',
    name: 'Komandas dalībnieks',
    role: '',
    isPlaceholder: true,
  },
  {
    id: 'slot-3',
    name: 'Komandas dalībnieks',
    role: '',
    isPlaceholder: true,
  },
  {
    id: 'slot-4',
    name: 'Komandas dalībnieks',
    role: '',
    isPlaceholder: true,
  },
];

export const YOUTH_ACTIVITIES: YouthActivityItem[] = [
  {
    id: 'jauniesu-iniciativas',
    index: '01',
    title: 'Jauniešu iniciatīvas',
    description:
      'Iespēja nākt ar savām idejām, apvienot domubiedrus un piedalīties iniciatīvu īstenošanā no pirmās skices līdz rezultātam. Katrs dalībnieks var izmēģināt dažādas lomas komandā, attīstīt organizatoriskās prasmes un uzņemties reālu atbildību par kopīgu ieceri.',
    highlights: [
      'Ideju formulēšana un komandas veidošana',
      'Praktiska līdzdalība iniciatīvu īstenošanā',
      'Atbildība par kopīgo rezultātu',
    ],
  },
  {
    id: 'tiksanas-ar-nozaru-lideriem',
    index: '02',
    title: 'Tikšanās ar nozaru līderiem',
    description:
      'Atklātas sarunas un tikšanās ar dažādu nozaru līderiem un profesionāļiem, kurās var tieši iepazīt viņu pieredzi, uzdot jautājumus un diskutēt. Tā ir iespēja iegūt skaidrāku, praktisku izpratni par profesijām, darba tirgu un to, kā darbojas dažādas nozares.',
    highlights: [
      'Sarunas ar praktiķiem un profesionāļiem',
      'Brīva jautājumu un diskusiju telpa',
      'Skats uz reālām karjeras un nozaru iespējām',
    ],
  },
  {
    id: 'es-prezidentura-2028',
    index: '03',
    title: 'Latvijas prezidentūra Eiropas Savienības Padomē 2028. gadā',
    description:
      '2028. gadā Latvija uzņemsies Eiropas Savienības Padomes prezidentūru — nozīmīgu brīdi, kad mūsu valsts koordinēs kopējās Eiropas darba kārtības jautājumus un pārstāvēs Eiropas sadarbības intereses. Jauniešiem tā ir unikāla iespēja jau savlaicīgi interesēties par Eiropas norisēm, iesaistīties diskusijās, uzdot būtiskus jautājumus un labāk izprast Latvijas lomu Eiropā.',
    highlights: [
      'Izpratne par Eiropas Savienības lēmumu pieņemšanu',
      'Diskusijas par Latvijai un jauniešiem aktuālām tēmām Eiropā',
      'Skatījums uz starptautiskās sadarbības un līdzdalības iespējām',
    ],
  },
];

/**
 * Jaunumu plūsma.
 * Pievienojiet jaunus ierakstus, izmantojot to pašu struktūru kā `/aktualitates`.
 * Kamēr masīvs ir tukšs, tiek attēlots neitrāls paziņojums.
 */
export const YOUTH_NEWS: YouthNewsItem[] = [
  {
    id: 'jauniesu-kustibas-sakums',
    date: '18.12.2026',
    title: 'Atklājam “Nākotnes restarts” pirmo sezonu jauniešiem',
    excerpt:
      'Aicinām aktīvus jauniešus pievienoties domubiedru komandai, lai kopā veidotu iniciatīvas, tiktos ar nozaru līderiem un iegūtu praktisku pieredzi.',
    content: [
      'Jauniešu organizācija “Nākotnes restarts” uzsāk savu darbību biedrības “Latvijas restarts” paspārnē, piedāvājot jauniešiem atvērtu vidi ideju apmaiņai un praktiskai līdzdalībai.',
      'Pirmajā sezonā galvenais uzsvars ir uz regulārām tikšanām, sarunām ar dažādu nozaru profesionāļiem un jauniešu iniciatīvu atbalstīšanu no idejas līdz īstenošanai.',
      'Ikviens interesents var pievienoties ātri un vienkārši — aizpildot īso pieteikšanās formu šajā lapā.',
    ],
    image: '/iepirkumu-reforma.webp',
    imageClass: 'object-cover object-center',
  },
  {
    id: 'diskusiju-cikls-izglitiba-karjera',
    date: '12.12.2026',
    title: 'Sarunu cikls par karjeru, prasmēm un nākotnes darba tirgu',
    excerpt:
      'Plānojam atklātu sarunu sēriju, kurā jaunieši varēs uzdot tiešus jautājumus praktiķiem par karjeras izvēli, studijām un pirmajiem soļiem profesijā.',
    content: [
      'Kā izvēlēties studiju virzienu vai spert pirmo soli darba tirgū? Atklātās sarunās ar dažādu jomu profesionāļiem dalīsimies praktiskos piemēros un pieredzē.',
      'Pasākumu formāts ir veidots brīvas diskusijas garā, lai ikvienam dalībniekam būtu iespēja uzdot savus jautājumus un iegūt noderīgus kontaktus.',
    ],
    image: '/izglitiba.webp',
    imageClass: 'object-cover object-center',
  },
  {
    id: 'cela-uz-es-prezidenturu-2028',
    date: '05.12.2026',
    title: 'Ceļā uz Latvijas prezidentūru ES Padomē 2028. gadā',
    excerpt:
      'Pievēršam uzmanību Eiropas aktualitātēm un tam, kā jaunieši jau tagad var labāk izprast Latvijas lomu Eiropas Savienības lēmumu pieņemšanā.',
    content: [
      '2028. gadā Latvija uzņemsies Eiropas Savienības Padomes prezidentūru. Tas ir nozīmīgs brīdis visai valstij un lieliska iespēja jauniešiem iepazīt starptautiskās politikas un sadarbības procesus.',
      '“Nākotnes restarts” ietvaros aicinām jauniešus piedalīties tematu izpētē un diskusijās par Latvijai un Eiropai būtiskiem jautājumiem.',
    ],
    image: '/valsts-parvaldes-reforma.webp',
    imageClass: 'object-cover object-center',
  },
];

/**
 * Pasākumu un tikšanos kalendārs.
 * Lai pievienotu, labotu vai dzēstu pasākumu, rediģējiet šo sarakstu —
 * lapas dizains un struktūra pielāgojas automātiski.
 */
export const YOUTH_EVENTS: YouthEventItem[] = [
  {
    id: 'iepazisanas-tiksanas-riga',
    title: 'Atklātā iepazīšanās tikšanās',
    description:
      'Neformāls vakars ar “Nākotnes restarts” komandu — iepazīsimies, pārrunāsim idejas un iezīmēsim pirmās kopīgās iniciatīvas.',
    date: '15.01.2027',
    time: '18:00 – 20:00',
    location: 'Rīga, Ogļu iela 12A',
  },
  {
    id: 'saruna-ar-nozaru-lideri',
    title: 'Saruna ar nozaru līderiem: Pirmais solis karjerā',
    description:
      'Praktiska tikšanās un jautājumu–atbilžu sesija ar uzņēmējiem un profesionāļiem par izaugsmi, drosmīgiem lēmumiem un komandas darbu.',
    date: '29.01.2027',
    time: '17:30 – 19:30',
    location: 'Rīga, Kalnciema kvartāls (Zāle)',
  },
  {
    id: 'eiropas-2028-darbnica',
    title: 'Ideju darbnīca: Jaunieši un Latvija Eiropā 2028',
    description:
      'Radoša grupu darbnīca par Latvijas prezidentūru ES Padomē 2028. gadā — kādas tēmas jauniešiem šķiet svarīgākās?',
    date: '12.02.2027',
    time: '17:00 – 19:30',
    location: 'Rīga, Alberta iela 10 (Konferenču telpa)',
  },
];

/**
 * Galerijas albumi (4 Foto galerijas + 1 Video galerija).
 */
export const YOUTH_GALLERY_ALBUMS: YouthGalleryAlbum[] = [
  {
    id: 'foto-pirma-tiksanas',
    type: 'photo',
    label: 'Foto galerija',
    title: 'Pirmā tikšanās Rīgā',
  },
  {
    id: 'foto-diskusiju-vakars',
    type: 'photo',
    label: 'Foto galerija',
    title: 'Diskusiju vakars',
  },
  {
    id: 'foto-ideju-darbnica',
    type: 'photo',
    label: 'Foto galerija',
    title: 'Ideju darbnīca',
  },
  {
    id: 'foto-komandas-diena',
    type: 'photo',
    label: 'Foto galerija',
    title: 'Komandas diena',
  },
  {
    id: 'video-reels-mirkli',
    type: 'video',
    label: 'Video galerija',
    title: 'Spilgtākie mirkļi un Reels',
  },
];

/**
 * Galerijas materiāli (fotoattēli un vertikāli Reels / TikTok īsvideo).
 */
export const YOUTH_GALLERY: YouthGalleryItem[] = [];

/**
 * Sociālo tīklu kontu konfigurācija.
 * Svarīgi: kamēr nav pieejamas īstās “Nākotnes restarts” kontu adreses,
 * atstājiet `url: null`. Konti netiek padarīti klikšķināmi līdz URL pievienošanai.
 */
export const YOUTH_SOCIAL_LINKS: YouthSocialLink[] = [
  {
    id: 'instagram',
    shortLabel: 'IG',
    name: 'Instagram',
    url: null,
  },
  {
    id: 'facebook',
    shortLabel: 'f',
    name: 'Facebook',
    url: null,
  },
  {
    id: 'tiktok',
    shortLabel: 'TT',
    name: 'TikTok',
    url: null,
  },
  {
    id: 'x',
    shortLabel: 'X',
    name: 'X',
    url: null,
    optional: true,
  },
];
