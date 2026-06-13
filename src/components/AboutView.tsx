import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, Sparkles, Globe, Laptop, Zap, ArrowRight, QrCode, 
  MessageCircle, Heart, Star, ShieldCheck, Cpu, Lock, Database, 
  Server, Key, Check, Languages, User, Users, Award, Smartphone,
  Volume2, Dna, MapPin, AlertTriangle, Gift, Share2, Shield, Eye, Send, Smile, PhoneCall
} from "lucide-react";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { TeamMemberType } from "../types";
// @ts-ignore
import brandLogo from "../assets/images/brand_logo_turistx_1780685202289.png";

const DEFAULT_FALLBACK_TEAM: TeamMemberType[] = [
  {
    id: "elxan_aliev",
    name: "Aliev Elxan",
    role: "PRO LEAD DEVELOPER",
    activeBadge: "Software Craftsman",
    titleSpecialtyRu: "ОСНОВАТЕЛЬ, ГЛАВНЫЙ ИИ-АРХИТЕКТОР И РАЗРАБОТЧИК",
    titleSpecialtyUz: "ASOSCHI, BOSH AI ARXITEKTORI VA DASTURCHI",
    titleSpecialtyEn: "FOUNDER, LEAD AI ARCHITECT & SOFTWARE ENGINEER",
    bioRu: "Проектирует интеллектуальные разговорные агентные системы, алгоритмы реального времени для картографии, шилды безопасности и высококонтрастный современный дизайн.",
    bioUz: "Intellektual suhbatdosh agent tizimlarini, xaritalash, ma'lumotlar xavfsizligi va yuqori kontrastli zamonaviy dizayn algoritmlarini loyihalashtiradi.",
    bioEn: "Designs conversational agent networks, real-time map compilation routing, advanced database security, and high-contrast premium UI.",
    quoteRu: "Моя цель — превратить сложный, хаотичный процесс планирования путешествия в настоящее удовольствие, в котором технологии ИИ незаметно помогают без навязчивого интерфейса.",
    quoteUz: "Mening maqsadim — murakkab va chalkash sayohat rejalashtirish jarayonini chinakam zavqqa aylantirishdir, bunda AI texnologiyalari buni sezdirmasdan amalga oshiradi.",
    quoteEn: "My goal is to distill the complex, chaotic travel planning workload into effortless fun, where neural agent technologies guide users' pacing without annoying popups.",
    photoUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=240&h=240",
    specialties: [
      "Google Gemini Flash Integration",
      "Cloud Run Container Instances",
      "Firestore Multi-tenant Security",
      "AI Router Engine Optimizer"
    ],
    createdAt: "2026-06-11T00:00:00.000Z"
  },
  {
    id: "ozodbek",
    name: "Muhammadiyev Ozodbek",
    role: "CEO/FOUNDER",
    activeBadge: "Business Expert",
    titleSpecialtyRu: "СОУЧРЕДИТЕЛЬ И СТРАТЕГ БИЗНЕС-ПРОЦЕССОВ",
    titleSpecialtyUz: "RAHBAR VA STRATEG",
    titleSpecialtyEn: "CO-FOUNDER & BUSINESS STRATEGIST",
    bioRu: "Управление бизнес-процессами, интеграции с B2B партнерами и продвижение платформы на международном уровне.",
    bioUz: "Moliya, hamkorlar tarmoqlari boshqaruvi va TouristX loyihalarini xalqaro miqyosda ommalashtirish bo'yicha mas'ul rahbar.",
    bioEn: "Orchestrates direct B2B partnership deals, local tourism agency networks, and international scaling strategies.",
    quoteRu: "Мы создаем будущее туризма сегодня, открывая новые возможности для развития бизнеса в сфере туризма в Центральной Азии.",
    quoteUz: "Biz O'rta Osiyoda turizm biznesini rivojlantirish uchun yangi imkoniyatlar ochib, qulay sayohat jannatini barpo etyapmiz.",
    quoteEn: "We build tomorrow's travel paradigm today, unveiling premium opportunities for local service merchants across Central Asia.",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=240&h=240",
    specialties: [
      "B2B Partner Networks",
      "Tourism Economy Valuation",
      "SaaS Scaling Strategy",
      "Brand Positioning"
    ],
    createdAt: "2026-06-11T00:00:01.000Z"
  }
];

// Spatial coordinates for interactive 3D Silk Road overview on About page

interface RouteNode {
  name: string;
  nameRu: string;
  nameUz: string;
  x: number;
  y: number;
  fact: string;
  factUz: string;
  factEn: string;
}

const ABOUT_NODES: RouteNode[] = [
  {
    name: "Nukus",
    nameRu: "Нукус (Арал)",
    nameUz: "Nukus",
    x: 60,
    y: 120,
    fact: "Здесь расположен Музей Савицкого — сокровищница мирового авангарда в пустыне",
    factUz: "Mashhur Savitskiy muzeyi — sahrodagi dunyo avangard san'ati xazinasi",
    factEn: "Savitsky Art Museum: famously known as the Louvre of the desert environment"
  },
  {
    name: "Khiva",
    nameRu: "Хива",
    nameUz: "Xiva",
    x: 170,
    y: 280,
    fact: "Ичан-Кала — первый памятник всемирного наследия ЮНЕСКО в Центральной Азии",
    factUz: "Ichan-Qal'a — O'rta Osiyodagi birinchi UNESCO ro'yxatiga kirgan ochiq osmon ostidagi muzey",
    factEn: "Ichan-Kala fortress: the first protected world heritage monument in the region"
  },
  {
    name: "Bukhara",
    nameRu: "Бухара",
    nameUz: "Buxoro",
    x: 320,
    y: 180,
    fact: "Священная Бухара с ее медресе, торговыми куполами и древнейшей цитаделью Арк",
    factUz: "Muqaddas ko'hna Buxoro o'zining qadimiy Ark qal'asi va gumbazlari bilan mashhur",
    factEn: "Holy Bukhara boasts original trading domes and structural masterpieces"
  },
  {
    name: "Samarkand",
    nameRu: "Самарканд",
    nameUz: "Samarqand",
    x: 480,
    y: 250,
    fact: "Перекресток культур, столица империи Тимуридов и лазурные купола Регистана",
    factUz: "Registon maydoni, moviy gumbazlar va Amir Temur saltanati poytaxti",
    factEn: "Samarkand: a deep cultural crossroads featuring breathtaking tiffany-blue minarets"
  },
  {
    name: "Tashkent",
    nameRu: "Ташкент",
    nameUz: "Toshkent",
    x: 640,
    y: 110,
    fact: "Современная столица, родина ИИ-технологий и хранилище древнейшего Корана Усмана",
    factUz: "Poytaxt megapolis, eng qadimiy muqaddas Qur'on va madaniyat maskani",
    factEn: "The green capital city storing precious parchment artifacts since ancient days"
  },
  {
    name: "Fergana",
    nameRu: "Фергана",
    nameUz: "Farg'ona",
    x: 770,
    y: 200,
    fact: "Ферганская долина — центр шелкоткачества Маргилана и лазурной керамики Риштана",
    factUz: "Farg'ona vodiysi — moviy koshinlar ustaxonasi va shoyi to'qish diyori",
    factEn: "Lush valley famous for organic master silk weaving and ceramic clay legacy"
  }
];

interface AboutViewProps {
  onClose: () => void;
  onNavigateToTab: (tab: "explore" | "bookings" | "excursion" | "ai" | "profile" | "menu") => void;
  currentLanguage: "ru" | "uz" | "en";
  onLanguageChange?: (lang: "ru" | "uz" | "en") => void;
}

type TabType = "main" | "about_us" | "about_app" | "security" | "about_team";

export default function AboutView({ onClose, onNavigateToTab, currentLanguage, onLanguageChange }: AboutViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<TabType>("main");
  const [localLang, setLocalLang] = useState<"ru" | "uz" | "en">(currentLanguage);
  
  // Interactive real features
  const [userVibe, setUserVibe] = useState<"history" | "crafts" | "adventure">("history");
  const [generatedRoute, setGeneratedRoute] = useState<string[] | null>(null);
  const [isGeneratingRoute, setIsGeneratingRoute] = useState(false);
  const [loyaltyTier, setLoyaltyTier] = useState<"bronze" | "silver" | "gold">("bronze");
  const [passUserName, setPassUserName] = useState("Alexander");
  const [customCouponCode, setCustomCouponCode] = useState("TX-B2B-88392-BRONZE");
  const [copiedCoupon, setCopiedCoupon] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedScamId, setSelectedScamId] = useState<"taxi" | "restaurant" | "guide">("taxi");

  const [dynamicTeam, setDynamicTeam] = useState<TeamMemberType[]>([]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // States for the 3D-feeling Interactive travel spline in the background
  const pathRef = React.useRef<SVGPathElement>(null);
  const [voyagerPos, setVoyagerPos] = useState({ x: 80, y: 120 });
  const [activeRouteNode, setActiveRouteNode] = useState<RouteNode | null>(ABOUT_NODES[2]); // Default selecting Bukhara/Samarkand

  // Voyager movement simulator tracking exact spline quietly in background
  useEffect(() => {
    let frameId: number;
    let progress = 0;
    const animate = () => {
      if (pathRef.current) {
        try {
          const pathLen = pathRef.current.getTotalLength();
          const pt = pathRef.current.getPointAtLength((progress / 100) * pathLen);
          setVoyagerPos({ x: pt.x, y: pt.y });
        } catch (e) {
          // Path might not be fully mounted yet
        }
      }
      progress = (progress + 0.04) % 100; // Exceptionally slow and peaceful movement
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "team"), (snap) => {
      const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as TeamMemberType));
      list.sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeA - timeB;
      });
      setDynamicTeam(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "team");
    });
    return () => unsub();
  }, []);

  const handleLanguageSelect = (lang: "ru" | "uz" | "en") => {
    setLocalLang(lang);
    if (onLanguageChange) {
      onLanguageChange(lang);
    }
  };

  // Generate customized AI Route Walk based on user vibe
  const handleGenerateRoute = () => {
    setIsGeneratingRoute(true);
    setGeneratedRoute(null);
    setTimeout(() => {
      const routes = {
        history: {
          ru: [
            "09:00 — Мавзолей Гур-Эмир (Усыпальница Тимуридов) с аудио-гидом",
            "11:30 — Площадь Регистан (3 великих медресе, осмотр уникальной мозаики)",
            "14:00 — Обед в чайхане B2B 'Самаркандский Плов' (чаевые уже включены)",
            "15:30 — Мечеть Биби-Ханым и прогулка по Сиабскому Базару",
            "18:00 — Вечерний Некрополь Шахи-Зинда (потребуется покрыть голову)"
          ],
          uz: [
            "09:00 — Go'ri Amir maqbarasi (Temuriylar xonadoni) interaktiv xarita yordamida",
            "11:30 — Registon maydoni (3 ta mashhur madrasada qadimiy koshinlar)",
            "14:00 — B2B hamkor 'Samarqand Palovi' milliy choyxonasida tushlik (ustama kiritilgan)",
            "15:30 — Bibixonim masjidi va Siab bozori bo'ylab sayohat",
            "18:00 — Kechki Shohi Zinda me'moriy majmuasi (ro'mol o'rash talab etiladi)"
          ],
          en: [
            "09:00 AM — Gur-Emir Mausoleum with interactive culture details and route map",
            "11:30 AM — Registan Square (3 ancient madrasahs and stunning azure mosaic tiles)",
            "02:00 PM — Traditional lunch at partner 'Samarkand Pilaf' Tea House (tip included)",
            "03:30 PM — Bibi-Khanym Mosque & sensory stroll at Siab Oriental Bazaar",
            "06:30 PM — Sunset at Shah-i-Zinda Royal Necropolis (Respectful dress code required)"
          ]
        },
        crafts: {
          ru: [
            "10:00 — Шелковая бумажная мастерская 'Конигил' (создание бумаги вручную)",
            "12:30 — Самаркандский арт-центр текстиля и ковроткачества",
            "14:30 — Обед в аутентичном гостевом доме (мастер-класс лепки самсы)",
            "16:00 — Гончарная студия в Шахрисабзе (глиняная бирюзовая глазурь)",
            "18:00 — Чайная церемония 'Silk Road Teahouse' со специями и шафраном"
          ],
          uz: [
            "10:00 — 'Konigil' qog'oz ishlab chiqarish ustaxonasi (ipak qog'oz tayyorlash)",
            "12:30 — Samarqand milliy hunarmandchilik va ipak gilamlar markazi",
            "14:30 — Haqiqiy o'zbek xonadonida tushlik (somsa yopish master-klassi)",
            "16:00 — Shakhrisabz firuza sirlangan kulolchilik san'ati darsi",
            "18:00 — Mashhur 'Ipak Yo'li choyxonasi'da shafro'nli damlamalar"
          ],
          en: [
            "10:00 AM — Konigil Silk Paper Mill (Hand-pressing paper according to 8th-century secrets)",
            "12:30 PM — Ceramic and ancient rug-weaving carpets factory",
            "02:30 PM — Handmade Somsa culinary workshop at a host family estate",
            "04:00 PM — Shakhrisabz authentic clay workshop & painting session",
            "06:00 PM — Saffron & mountain herbs tea ceremony at a cozy Silk Road studio"
          ]
        },
        adventure: {
          ru: [
            "08:00 — Выезд на внедорожниках в пустыню Кызылкум (плато Устюрт)",
            "11:00 — Древняя крепость Аяз-кала под открытым небом (Хорезм)",
            "13:30 — Пикник у соленого озера Айдаркуль (запеченный озерный сазан)",
            "16:00 — Катание на верблюдах среди песчаных барханов",
            "19:00 — Ужин у костра под звуки традиционного домбрового фольклора в юртах"
          ],
          uz: [
            "08:00 — Qizilqum cho'li bo'ylab yo'ltanlamas mashinalarda start (Ustyurt platosi)",
            "11:00 — Xorazmdagi qadimiy ochiq osmon ostidagi Ayazqal'a qal'asiga yetish",
            "13:30 — Aydarko'l sohili bo'yida piknik (yangi tutilgan baliq)",
            "16:00 — Kum changlarida tuyalar ustida sayr",
            "19:00 — Cho'l bag'ridagi o'tovlarda milliy folklor ohanglari ostida kechki ovqat"
          ],
          en: [
            "08:00 AM — Departure in high-clearance 4x4s into Kyzylkum Desert dunes",
            "11:00 AM — Exploration of Ayaz-Kala desert archaeological fortress mapping",
            "01:30 PM — Open-air catch-of-the-day fish lunch at pristine Aydarkul Lake border",
            "04:00 PM — Nomadic Bactrian camel riding across beautiful golden waves",
            "07:00 PM — Cozy dinner in luxury yurt camps next to an ambient crackling campfire"
          ]
        }
      };
      const cur = routes[userVibe];
      const items = cur[localLang] || cur.ru || cur.en;
      setGeneratedRoute(items);
      setIsGeneratingRoute(false);
    }, 1500);
  };

  const generateNewCouponCode = (tier: "bronze" | "silver" | "gold") => {
    setLoyaltyTier(tier);
    const rand = Math.floor(10000 + Math.random() * 90000);
    setCustomCouponCode(`TX-B2B-${rand}-${tier.toUpperCase()}`);
    setCopiedCoupon(false);
  };

  // COMPLETE MULTI-LANGUAGE DEEP TRANSLATIONS
  const localT = {
    ru: {
      brand: "TouristX.ai",
      slogan: "Путеводитель Нового Поколения на Базе ИИ",
      ctaMain: "Начать приключение",
      ctaExplore: "Исследовать сейчас",
      ctaGoToMain: "Главная страница",
      ctaOpenChat: "Открыть Чат-ИИ",
      backToMenuBtn: "Назад в меню",
      proBadge: "PRO",
      onlineStatus: "В сети",
      
      // Tabs
      mainTab: "Главная",
      aboutUsTab: "Экосистема B2B",
      aboutAppTab: "Локации и Фишки",
      securityTab: "Безопасность Данных & Обход Мошенничества",
      aboutTeamTab: "Наша Команда",

      // Hero Elements matching screenshot
      heroBadge: "AI-Powered Tourism Platform",
      heroTitle: "Discover Uzbekistan",
      heroWithAI: "with AI",
      heroSub: "Исследуйте древнее величие Шелкового пути с помощью персонального ИИ-гида, находите сертифицированные туры и бронируйте отели, рестораны и транспорт напрямую без посредников.",
      searchPlaceholder: "Куда вы хотите отправиться искупаться в истории?",
      searchBtn: "Поиск",
      planJourneyBtn: "Запланировать маршрут",
      exploreDestBtn: "Посмотреть Регионы",

      // Under Hero Counters
      c1Val: "50+ Регионов",
      c1Lbl: "Древнейшие Города & Локации",
      c2Val: "200+ Сертифицированных Гидов",
      c2Lbl: "Личные Экскурсии & Проверки",
      c3Val: "10K+ Довольных Туристов",
      c3Lbl: "Сгенерированных Маршрутов ИИ",
      c4Val: "4.9 Рейтинг Услуг",
      c4Lbl: "Качество Верифицировано",

      // 12x Detailed Tech ecosystem cards descriptions style
      guideSecTitle: "1. GUIDE BOOKINGS -> ИИ & Живые Гиды",
      guideSecDesc: "Выберите профессионального гида, прошедшего строгую ручную аттестацию. Синхронизированные аудиодорожки, автоматический перевод и построение интерактивных троп в реальном времени.",

      vendorSecTitle: "2. VENDORS B2B -> Отели, Рестораны, Такси & Экскурсии",
      vendorSecDesc: "Бесшовная интеграция бронирований. Заказ столиков в аутентичных ресторанах, резервирование отелей, покупка уникальных мастер-классов и вызов проверенного трансфера в единой панели.",

      voiceSecTitle: "3. AI ROADMAPS -> Персональные ИИ-Маршруты",
      voiceSecDesc: "Умный планировщик на базе модели Gemini Flash, создающий кастомные пешие тропы на основе ваших интересов, культурных запросов и времени года в один клик.",

      dnaSecTitle: "4. INTEGRATED COUPONS -> Прозрачные B2B QR-Коды",
      dnaSecDesc: "Никаких скрытых поборов. Получайте эксклюзивные скидки в аутентичных чайханах, ремесленных лавках и гостевых домах напрямую через зашифрованные QR-ваучеры.",

      placesSecTitle: "5. ALL PLACES INFO -> База данных городов и областей",
      placesSecDesc: "Исчерпывающая энциклопедия Ташкента, Самарканда, Бухары, Хивы и труднодоступных регионов с ИИ фильтрацией, вековыми хрониками и интерактивными 3D картами.",

      tipsSecTitle: "6. TIPS & LOCAL ETIQUETTE -> Культурные Особенности",
      tipsSecDesc: "Важно: Чаевые сразу включены в цену услуги. Информация о дресс-коде (например, необходимость покрывать голову перед входом в мечети), правилах гостеприимства и этикете.",

      badgeSecTitle: "7. LEVEL UP BADGES -> Программа признания",
      badgeSecDesc: "Продвигайтесь по уровням: Bronze, Silver, Gold на основе активности бронирований. Каждое достижение генерирует красивую карточку-хайлайт для ваших соцсетей.",

      couponSecTitle: "8. EXPONENT B2B COUPONS -> Партнерские купоны",
      couponSecDesc: "Развивайте свой уровень и получайте эксклюзивные скидки на проживание в отелях-партнерах, билеты в музеи и традиционные чайные церемонии.",

      referralSecTitle: "9. REFERRAL SYSTEM -> Приведи Друга",
      referralSecDesc: "Получите купон номиналом 20% на следующую экскурсию за каждого invited друга, присоединившегося к платформе TouristX.",

      marketingSecTitle: "10. ORGANIC FLYWHEEL & PAID ADS",
      marketingSecDesc: "Автономное масштабирование бренда: коллаборация с ведущими тревел-блогерами, партнерские интеграции и точечный таргетинг в Google/FB для привлечения мирового трафика.",

      sosSecTitle: "11. SECURITY & ANTI-FRAUD -> Безопасность данных и защита от мошенничества",
      sosSecDesc: "Защита ваших данных правилами Firestore и мгновенная перепись подозрительных уличных уловок. Готовые сценарии обхода завышенных тарифов такси и поддельных сборов.",

      architectureSecTitle: "12. ENTERPRISE ARCHITECTURE -> Cloud Run & Firebase",
      architectureSecDesc: "Сверхнадежный бэкенд на Node.js, развернутый в Google Cloud Run, с изолированными правилами доступа Firestore, препятствующими утечке данных.",

      // Banner bottom
      readyTitle: "Готовы открыть Узбекистан с ИИ?",
      readyDesc: "Ваш личный интеллектуальный путеводитель развернут и полностью готов к путешествию поколения Web3.",
      footerCredits: "© " + new Date().getFullYear() + " TouristX.ai • Искусственный Интеллект для Уверенных Путешествий • Все права защищены"
    },
    uz: {
      brand: "TouristX.ai",
      slogan: "Sun'iy Intellekt Asosidagi Yangi Avlod Yo'lboshlovchisi",
      ctaMain: "Sarguzashtni boshlash",
      ctaExplore: "Hozir tadqiq qilish",
      ctaGoToMain: "Asosiy sahifa",
      ctaOpenChat: "AI Chatni ochish",
      backToMenuBtn: "Menyuga qaytish",
      proBadge: "PRO",
      onlineStatus: "Tarmoqda",
      
      // Tabs
      mainTab: "Asosiy",
      aboutUsTab: "B2B Ekotizim",
      aboutAppTab: "Lokatsiyalar va Qoidalar",
      securityTab: "Ma'lumotlar xavfsizligi va firibgarlikdan himoya",
      aboutTeamTab: "Bizning Jamoa",

      // Hero Elements matching screenshot
      heroBadge: "AI-Powered Tourism Platform",
      heroTitle: "Discover Uzbekistan",
      heroWithAI: "with AI",
      heroSub: "Ipak yo'lining ulug'vor tarixini shaxsiy AI-gid orqali o'rganing, sertifikatlangan gidlarni tanlang, mehmonxonalar hamda restoranlarni vositachilarsiz bron qiling.",
      searchPlaceholder: "Tarix qa'riga sayohat qilishni xohlaysizmi?",
      searchBtn: "Qidirish",
      planJourneyBtn: "Yo'nalishni rejalash",
      exploreDestBtn: "Viloyatlarni ko'rish",

      // Under Hero Counters
      c1Val: "50+ Viloyat",
      c1Lbl: "Qadimiy Shaharlar va Maskonlar",
      c2Val: "200+ Sertifikatlangan Gid",
      c2Lbl: "Shaxsiy Ekskursiyalar",
      c3Val: "10K+ Baxtli Sayohatchi",
      c3Lbl: "AI Tuzgan Sayohatlar",
      c4Val: "4.9 Xizmat Bahosi",
      c4Lbl: "Sifat To'liq Kafolatlangan",

      // 12x Detailed Tech ecosystem cards descriptions style
      guideSecTitle: "1. GUIDE BOOKINGS -> AI va Sertifikatlangan Gidlar",
      guideSecDesc: "Qattiq qo'lda tekshiruvdan o'tgan professional gidlarni tanlang. Sinxronlashtirilgan audio-tizim va real vaqtdagi interaktiv marshrutlar.",

      vendorSecTitle: "2. VENDORS B2B -> Mehmonxonalar, Restoran, Taksi va Master-klasslar",
      vendorSecDesc: "Bronlarni oson boshqarish. Milliy restoranlardan joy ajratish, mehmonxonani band qilish va xavfsiz transport chaqirish — barchasi yagona tizimda.",

      voiceSecTitle: "3. AI ROADMAPS -> Shaxsiy AI Marshrutlar",
      voiceSecDesc: "Sizning qiziqishlaringiz, kashfiyot tarzingiz va ob-havoga mos keladigan eng sara tarixiy va madaniy marshrutlarni avtomat tuzuvchi aqlli tizim.",

      dnaSecTitle: "4. INTEGRATED COUPONS -> Hamkorlikdagi QR Kodlar",
      dnaSecDesc: "Hech qanday ko'zbo'yamachiliksiz. Hamkor choyxona va do'konlarda eksklyuziv QR shifr-vaucherlar orqali to'g'ridan-to'g'ri chegirmalar oling.",

      placesSecTitle: "5. ALL PLACES INFO -> Viloyat va Shaharlar ensiklopediyasi",
      placesSecDesc: "Toshkent, Samarqand, Buxoro, Xiva va borish qiyin bo'lgan hududlar haqida to'liq va aniq tarixiy ma'lumotlar to'plami.",

      tipsSecTitle: "6. TIPS & LOCAL ETIQUETTE -> Madaniyat va Maslahatlar",
      tipsSecDesc: "Muhim: xizmat haqi puli choychaqani o'z ichiga olgan. Mehroblar va masjidlarga kirishda bosh kiyim kiyish yoki ro'mol o'rash qoidalari haqida ma'lumot beriladi.",

      badgeSecTitle: "7. LEVEL UP BADGES -> Ko'tarilish nishonlari",
      badgeSecDesc: "Sayohatingiz faolligiga qarab Bronze, Silver, Gold darajalarini oling. Nishonlarni ijtimoiy tarmoqlarda do'stlaringiz bilan ulashishingiz mumkin.",

      couponSecTitle: "8. EXPONENT B2B COUPONS -> Hamkorlik vaucherlari",
      couponSecDesc: "Darajalaringiz oshishi bilan hamkor mehmonxonalarda, milliy do'konlarda eksklyuziv chegirmalardan foydalaning.",

      referralSecTitle: "9. REFERRAL SYSTEM -> Do'stingni taklif qil",
      referralSecDesc: "Har bir taklif etilgan faol do'stingiz uchun keyingi sayohatingizga 20% chegirmaning kafolatlangan vaucherini oling.",

      marketingSecTitle: "10. ORGANIC FLYWHEEL & PAID ADS",
      marketingSecDesc: "Brendni keng targ'ib qilish: taniqli bloggerlar bilan ishlash, Google va Instagramda yuqori sifatli global reklamalar tizimi.",

      sosSecTitle: "11. SECURITY & ANTI-FRAUD -> Ma'lumot xavfsizligi va firibgarlikka yo'l qo'ymaslik",
      sosSecDesc: "Shaxsiy ma'lumotlaringizni Firestore qoidalari orqali himoyalari va shaffof bo'lmagan xizmat sharoitlaridan asrash hamda sayohatchini ko'cha firibgarliklaridan himoyalash.",

      architectureSecTitle: "12. ENTERPRISE ARCHITECTURE -> Cloud Run & Firebase",
      architectureSecDesc: "Google Cloud platformasining eng xavfsiz konteynerlarida joylashgan backend va Firestore ma'lumotlar izolatsiyasi qoidalari.",

      // Banner bottom
      readyTitle: "Uzbekistonni AI bilan kashf etishga tayyormisiz?",
      readyDesc: "Sizning aqlli shaxsiy yo'lboshlovchingiz butunlay ishga tushirilgan va sayohatingizni mukammal qilishga tayyor.",
      footerCredits: "© " + new Date().getFullYear() + " TouristX.ai • Ishonchli va Aqlli Sayohatlar • Barcha huquqlar himoyalangan"
    },
    en: {
      brand: "TouristX.ai",
      slogan: "The Next-Generation AI-Driven Ultimate Guide",
      ctaMain: "Start Adventure",
      ctaExplore: "Explore Now",
      ctaGoToMain: "Main Explore Page",
      ctaOpenChat: "Open AI Chat",
      backToMenuBtn: "Back to Menu",
      proBadge: "PRO",
      onlineStatus: "Online",
      
      // Tabs
      mainTab: "Main Desk",
      aboutUsTab: "B2B Ecosystem",
      aboutAppTab: "Destinations & Info",
      securityTab: "Data Safety & Anti-Fraud Shield",
      aboutTeamTab: "Our Team",

      // Hero Elements matching screenshot
      heroBadge: "AI-Powered Tourism Platform",
      heroTitle: "Discover Uzbekistan",
      heroWithAI: "with AI",
      heroSub: "Explore the ancient wonders of the Great Silk Road with live personalized AI guides, book verified local excursions, hotels, traditional restaurants, and transportation directly with zero middleman fees.",
      searchPlaceholder: "Where do you want to wander and touch history?",
      searchBtn: "Search",
      planJourneyBtn: "Plan Your Journey",
      exploreDestBtn: "Explore Destinations",

      // Under Hero Counters
      c1Val: "50+ Destinations",
      c1Lbl: "Ancient Towns & Regions",
      c2Val: "200+ Expert Guides",
      c2Lbl: "Certified Dynamic Excursions",
      c3Val: "10K+ Happy Tourists",
      c3Lbl: "AI-Tailored Itineraries Made",
      c4Val: "4.9 Average Rating",
      c4Lbl: "Quality Fully Guaranteed",

      // 12x Detailed Tech ecosystem cards descriptions style
      guideSecTitle: "1. GUIDE BOOKINGS -> AI & Live Vetted Specialists",
      guideSecDesc: "Choose professional guides verified manually. Access synchronized digital audio tracks, instant local translations, and live coordinate tracking.",

      vendorSecTitle: "2. VENDORS B2B -> Hotels, Restaurants, Taxis & Experiences",
      vendorSecDesc: "Seamless multi-vendor booking ecosystem. Secure hotel reservations, traditional fine dining, masterclass seating, and private safe transfers in one invoice.",

      voiceSecTitle: "3. AI ROADMAPS -> Personalized AI Itineraries",
      voiceSecDesc: "An advanced compiler of walks and historic sites tailored to your personal tempo, interests, and current season powered by Gemini Flash model.",

      dnaSecTitle: "4. INTEGRATED COUPONS -> Smart B2B QR Vouchers",
      dnaSecDesc: "Absolutely zero hidden surcharges. Enjoy pre-negotiated priority fares and discounts inside partner tea houses, guest cabins, and craft centers directly.",

      placesSecTitle: "5. ALL PLACES INFO -> Regional Encyclopedic Matrix",
      placesSecDesc: "In-depth dynamic dictionary covering Tashkent, Bukhara, Samarkand, and Khiva with historic timelines, video logs, and AI filtering tools.",

      tipsSecTitle: "6. TIPS & LOCAL ETIQUETTE -> Cultural Guidelines",
      tipsSecDesc: "Notice: The tip is pre-embedded inside the service charge of receipts. Receive tips on local dresscodes (e.g. covering heads in mosques) and customs.",

      badgeSecTitle: "7. LEVEL UP BADGES -> Tourist Engagement Tiers",
      badgeSecDesc: "Progress of levels through activity (Bronze, Silver, Gold). Generate stylized social achievements templates for Instagram and share your journeys.",

      couponSecTitle: "8. EXPONENT B2B COUPONS -> Partner Discounts",
      couponSecDesc: "Unlock premium partner discount codes for heritage boutique hotels, state museums, and tea houses as your travel points scale up.",

      referralSecTitle: "9. REFERRAL SYSTEM -> Invite and Benefit",
      referralSecDesc: "Invite friends and unlock flat 20% vouchers toward your next personalized tour for each referral who creates an active booking.",

      marketingSecTitle: "10. MARKETING CHANNELS & PROMO",
      marketingSecDesc: "Growth flywheel driven by travel bloggers, persistent word-of-mouth networks, organic socials, and targeted paid Google & Meta advertising campaigns.",

      sosSecTitle: "11. SECURITY & ANTI-FRAUD -> Data Safety & Anti-Fraud Shield",
      sosSecDesc: "Secure Firestore database isolation rules and structured guides on how to bypass street scams, false dining taxes, and inflated local transport rates.",

      architectureSecTitle: "12. SECURE ENTERPRISE LAYER -> GCP & Firebase",
      architectureSecDesc: "High-performance Node.js instances deployed on serverless Google Cloud Run containers fortified with Firestore rules that prevent unauthorized data reads.",

      // Banner bottom
      readyTitle: "Ready to tour Uzbekistan with AI?",
      readyDesc: "Your ultimate real-time AI companion is online and loaded to ensure your Silk Road journey is effortless and safe.",
      footerCredits: "© " + new Date().getFullYear() + " TouristX.ai • Dynamic Travel Intelligence Platform • All rights reserved"
    }
  };

  const t = localT[localLang] || localT.ru;

  const stats = [
    { value: t.c1Val, label: t.c1Lbl },
    { value: t.c2Val, label: t.c2Lbl },
    { value: t.c3Val, label: t.c3Lbl },
    { value: t.c4Val, label: t.c4Lbl }
  ];

  const categoriesAndCities = [
    { name: "Tashkent", ru: "Ташкент", uz: "Toshkent", code: "TAS", coverHead: false, description: { ru: "Современный мегаполис и историческое сердце Центральной Азии. Смешение архитектурных эпох.", uz: "Tarixiy va zamonaviy yirik shahar. Mustaqillik maydoni va Hazrati Imom buyuk majmuasi.", en: "Modern metropolis blending ancient historical madrasahs and futuristic Soviet-metro styles." } },
    { name: "Samarkand", ru: "Самарканд", uz: "Samarqand", code: "SKD", coverHead: true, description: { ru: "Жемчужина Шелкового пути. Площадь Регистан требует головного убора для посещения некоторых мавзолеев.", uz: "Registon madaniyati durdonasi. Masjidlarga kirishda ro'mol o'rash tavsiya qilinadi.", en: "The Jewel of the Silk Road. Head cover is required when visiting certain sacred tombs inside Registan." } },
    { name: "Bukhara", ru: "Бухара", uz: "Buxoro", code: "BHK", coverHead: true, description: { ru: "Древнейший живой город-музей с куполами и крепостью Арк. Уважение традиций священно.", uz: "Ark qal'asi va qadimiy gumbazlar shahri. Muqaddas diyor qoidalariga rioya qiling.", en: "An ancient museum-city with Ark Citadel. Sacred cultural guidelines are highly enforced here." } },
    { name: "Khiva", ru: "Хива", uz: "Xiva", code: "HVA", coverHead: true, description: { ru: "Ичан-Кала — настоящий портал в сказки 1001 ночи под открытым небом. Покрывайте плечи.", uz: "Uchburchak gumbazlar va qadimiy Ichan Qal'a maskoni. Kiyinish odobiga rioya qiling.", en: "Ichan-Kala open-air fortress. Shoulder and knee cover clothing is highly recommended." } }
  ];

  return (
    <motion.div 
      id="about-fullscreen" 
      className="fixed inset-0 z-[100] bg-[#05060b] text-white flex flex-col font-sans overflow-x-hidden selection:bg-blue-600/35 selection:text-white"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      
      {/* GLOWING DYNAMIC BACKGROUND ACCENTS */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[160px] pointer-events-none" />

      {/* 1. PROFESSIONAL LUXURIOUS SYSTEM NAV BAR */}
      <header className="sticky top-0 z-50 bg-[#05060b]/80 backdrop-blur-xl border-b border-white/10 px-6 sm:px-10 py-4 flex flex-col lg:flex-row items-center justify-between gap-4">
        
        {/* Brand section */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveSubTab("main")}>
          <div className="relative w-10 h-10 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center overflow-hidden">
            <img 
              src={brandLogo} 
              alt="TouristX AI Logo" 
              className="w-7 h-7 object-contain rounded-full"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="font-extrabold text-base tracking-tight text-white leading-none flex items-center gap-1.5 font-mono">
              {t.brand}
            </h1>
            <p className="text-[10px] text-blue-400 font-bold tracking-wider mt-0.5 uppercase font-mono">{t.proBadge}</p>
          </div>
        </div>

        {/* Dynamic Navigation Pills */}
        <nav className="flex flex-wrap items-center bg-white/5 p-1 rounded-2xl text-[10.5px] font-bold tracking-wider uppercase font-mono text-slate-400">
          {([
            { id: "main", label: t.mainTab },
            { id: "about_us", label: t.aboutUsTab },
            { id: "about_app", label: t.aboutAppTab },
            { id: "security", label: t.securityTab },
            { id: "about_team", label: t.aboutTeamTab }
          ] as const).map((tab) => {
            const isSelected = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`px-4 py-2 rounded-xl transition-all duration-300 relative whitespace-nowrap ${
                  isSelected ? "text-white font-extrabold" : "hover:text-white hover:bg-white/5"
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="light_nav_bubble"
                    className="absolute inset-0 bg-blue-600 rounded-xl"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Language & Menu close trigger */}
        <div className="flex items-center space-x-3 shrink-0">
          
          <div className="bg-white/5 border border-white/10 p-1 rounded-xl flex items-center">
            <Languages className="w-3.5 h-3.5 text-slate-400 mx-1.5" />
            <div className="flex gap-0.5">
              {(["ru", "uz", "en"] as const).map((lang) => {
                const isLangSelected = localLang === lang;
                return (
                  <button
                    key={lang}
                    onClick={() => handleLanguageSelect(lang)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider transition ${
                      isLangSelected 
                        ? "bg-blue-600 text-white shadow-md font-extrabold" 
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-xs font-bold text-slate-300 hover:text-white px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 transition shadow-lg"
          >
            {t.backToMenuBtn}
          </button>
        </div>
      </header>

      {/* 2. MAIN BODY WRAPPER */}
      <div className="flex-1 overflow-y-auto relative">
        <main className="px-4 sm:px-8 py-8">
          <AnimatePresence mode="wait">
          
          {/* TAB 1: MAIN HERO AND 12-MODULE BENTO GRID DIAGRAM */}
          {activeSubTab === "main" && (
            <motion.div
              key="main"
              className="max-w-6xl mx-auto space-y-12"
              initial={{ perspective: 1000 }}
            >
              
              {/* MAGICAL AMBIENT COLOR-SHIFTING HERO GATEWAY */}
              <div id="ambient-hero-console" className="relative overflow-hidden rounded-[40px] bg-[#05070f] p-8 sm:p-20 text-center flex flex-col items-center border border-white/10 shadow-2xl min-h-[480px] justify-center">
                
                {/* Smooth fluid shifting background blobs */}
                <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
                  {/* Indigo Blob */}
                  <motion.div
                    animate={{
                      x: [0, 80, -40, 0],
                      y: [0, -60, 40, 0],
                      scale: [1, 1.25, 0.85, 1],
                    }}
                    transition={{
                      duration: 18,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-indigo-600/20 blur-[100px]"
                  />
                  {/* Emerald/Cyan Blob */}
                  <motion.div
                    animate={{
                      x: [0, -100, 60, 0],
                      y: [0, 80, -50, 0],
                      scale: [1, 0.85, 1.2, 1],
                    }}
                    transition={{
                      duration: 22,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute -bottom-20 -right-20 w-[450px] h-[450px] rounded-full bg-emerald-500/15 blur-[120px]"
                  />
                  {/* Amber/Rose Blob */}
                  <motion.div
                    animate={{
                      x: [-40, 60, -20, -40],
                      y: [40, -40, 20, 40],
                      scale: [0.9, 1.15, 0.95, 0.9],
                    }}
                    transition={{
                      duration: 15,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute top-1/4 left-1/3 w-80 h-80 rounded-full bg-rose-500/15 blur-[110px]"
                  />
                  {/* Blue Shifting Aurora Gradient Overlay */}
                  <motion.div 
                    animate={{
                      opacity: [0.4, 0.7, 0.4],
                    }}
                    transition={{
                      duration: 10,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.12)_0%,transparent_70%)]"
                  />
                  
                  {/* Coordinates grid with low opacity */}
                  <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:28px_28px]" />
                </div>

                {/* FOREGROUND HERO CONTENT */}
                <div className="relative z-10 max-w-3xl mx-auto space-y-6 flex flex-col items-center">
                  
                  {/* Interactive Badge */}
                  <motion.div 
                    initial={{ opacity: 0, y: -15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-300 backdrop-blur-md select-none"
                  >
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                    <span>🌌 {localLang === "ru" ? "Умные ИИ Маршруты" : localLang === "uz" ? "Aqlli AI Yo'nalishlari" : "Smart AI Itineraries"}</span>
                  </motion.div>

                  {/* Shimmering Title */}
                  <motion.h2 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="text-4xl sm:text-6xl font-black tracking-tight leading-none text-white uppercase font-sans max-w-2xl"
                  >
                    {localLang === "ru" ? "Новый взгляд на" : localLang === "uz" ? "Yangi nigoh" : "Redefining"}{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400 font-black animate-pulse">
                      {localLang === "ru" ? "Шёлковый Путь" : localLang === "uz" ? "Ipak Yo'lini" : "The Silk Road"}
                    </span>
                  </motion.h2>

                  {/* Description */}
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed select-none font-medium"
                  >
                    {localLang === "ru" 
                      ? "Персонализированные путешествия по Узбекистану нового поколения. Современные алгоритмы ИИ подберут для вас лучшие локации, древние памятники и тайные улочки вековых городов." 
                      : localLang === "uz" 
                      ? "O'zbekiston bo'ylab yangi avlod shaxsiy sayohatlari. Zamonaviy sun'iy intellekt algoritmlari siz uchun eng yaxshi maskanlar, qadimiy obidalar va maxfiy go'shalarni tanlaydi." 
                      : "Next-generation curated travel across Uzbekistan. Advanced AI planners tailor local landmarks, ancient monuments, and secret cultural gems customized perfectly for you."}
                  </motion.p>

                  {/* Premium Action Buttons */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="mt-4 flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
                  >
                    <button
                      onClick={() => { onClose(); onNavigateToTab("explore"); }}
                      className="px-8 py-3.5 bg-white text-neutral-950 font-black text-xs uppercase tracking-widest rounded-full hover:bg-neutral-200 transition-all duration-300 shadow-xl shadow-white/5 font-sans"
                    >
                      {localLang === "ru" ? "Начать планирование" : localLang === "uz" ? "Tuzishni boshlash" : "Start Planning"} →
                    </button>
                    
                    <button
                      onClick={() => { onClose(); onNavigateToTab("excursion"); }}
                      className="px-8 py-3.5 bg-neutral-900 border border-white/10 text-white font-black text-xs uppercase tracking-widest rounded-full hover:bg-neutral-800 transition-all duration-300 font-sans"
                    >
                      {localLang === "ru" ? "Все экскурсии" : localLang === "uz" ? "Barcha ekskursiyalar" : "All Excursions"}
                    </button>
                  </motion.div>

                </div>

              </div>

              {/* PREMIUM STATS AREA - GORGEOUS COSMIC GLASS CARDS */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 select-none">
                {stats.map((st, i) => {
                  const match = st.value.match(/^([0-9\.\+kK]+)\s*(.*)$/i);
                  const number = match ? match[1] : st.value;
                  const suffix = match ? match[2] : "";
                  
                  const themes = [
                    { border: "hover:border-blue-500/40", glow: "from-blue-500/15 to-transparent", text: "text-blue-400" },
                    { border: "hover:border-amber-500/40", glow: "from-amber-500/15 to-transparent", text: "text-amber-400" },
                    { border: "hover:border-emerald-500/40", glow: "from-emerald-500/15 to-transparent", text: "text-emerald-400" },
                    { border: "hover:border-indigo-500/40", glow: "from-indigo-500/15 to-transparent", text: "text-indigo-400" },
                  ];
                  const theme = themes[i % themes.length];

                  return (
                    <motion.div 
                      key={i} 
                      whileHover={{ y: -6, scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      className={`relative overflow-hidden bg-gradient-to-b from-[#0b0f19] to-[#05070e] p-6 rounded-[24px] border border-white/5 text-center transition-all ${theme.border} shadow-2xl group`}
                    >
                      {/* Glowing radial gradient on hover */}
                      <div className={`absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b ${theme.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />
                      
                      {/* Number value with glossy text-drop-shadow */}
                      <span className="block text-4xl sm:text-5xl font-black text-white tracking-tight drop-shadow-[0_2px_8px_rgba(255,255,255,0.15)]">
                        {number}
                      </span>
                      
                      {/* Suffix tag (e.g. Регионов) */}
                      {suffix && (
                        <span className={`block text-xs font-black uppercase tracking-wider mt-1 ${theme.text}`}>
                          {suffix}
                        </span>
                      )}
                      
                      {/* Label details */}
                      <p className="text-[9.5px] text-slate-400 font-bold uppercase tracking-widest mt-2 border-t border-white/5 pt-2 leading-tight">
                        {st.label}
                      </p>
                    </motion.div>
                  );
                })}
              </div>


              {/* 12-MODULE DYNAMIC BENTO GRID (THE COMPLETE CORE ECOSYSTEM LISTED OUT FULLY) */}
              <div className="space-y-6">
                <div className="text-center sm:text-left space-y-1">
                  <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white font-mono uppercase">
                     Полная Архитектура Платформы / Platform Blueprints
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                     Мы спроектировали 12 основных модулей системы для максимальной безопасности и глубины погружения. Ознакомьтесь с детализированным описанием каждого инструмента.
                  </p>
                </div>

                <motion.div 
                  initial="hidden"
                  whileInView="visible"
                  variants={{
                    visible: { transition: { staggerChildren: 0.1 } }
                  }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  
                  {/* Card 1: Guide */}
                  <motion.div 
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                    whileHover={{ 
                      scale: 1.08, 
                      rotate: [0, -2, 2, -2, 0], 
                      boxShadow: "0 20px 30px -10px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.2)" 
                    }}                
                    whileTap={{ scale: 0.95 }}
                    className="group bg-slate-900/40 border border-white/5 p-6 rounded-3xl hover:bg-slate-800/60 hover:border-blue-500/50 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-blue-900/30 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <Users className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.guideSecTitle}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.guideSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-blue-400 mt-2 font-mono italic">
                           {localLang === "ru" ? "Только сертифицированные специалисты" : "Only certified experts"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-blue-900/30 text-blue-400 border border-blue-500/20 rounded mt-4 w-max">Active Live</span>
                  </motion.div>

                  {/* Card 2: B2B Vendors */}
                  <motion.div 
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                    whileHover={{ 
                      scale: 1.08, 
                      rotate: [0, -2, 2, -2, 0], 
                      boxShadow: "0 20px 30px -10px rgba(16, 185, 129, 0.5), 0 0 20px rgba(16, 185, 129, 0.2)" 
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="group bg-slate-900/40 border border-white/5 p-6 rounded-3xl hover:bg-slate-800/60 hover:border-emerald-500/50 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-emerald-900/30 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <Laptop className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.vendorSecTitle}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.vendorSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-emerald-400 mt-2 font-mono italic">
                           {localLang === "ru" ? "Прямые B2B интеграции" : "Direct B2B integrations"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-emerald-900/30 text-emerald-400 border border-emerald-500/20 rounded mt-4 w-max">B2B Core</span>
                  </motion.div>

                  {/* Card 3: AI Roadmaps */}
                  <motion.div 
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                    whileHover={{ 
                      scale: 1.08, 
                      rotate: [0, -2, 2, -2, 0], 
                      boxShadow: "0 20px 30px -10px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.2)" 
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="group bg-slate-900/40 border border-white/5 p-6 rounded-3xl hover:bg-slate-800/60 hover:border-blue-500/50 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer" 
                    onClick={() => setActiveSubTab("about_app")}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-blue-900/30 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <Compass className="w-5 h-5 animate-spin-slow" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide flex items-center gap-2">
                        {t.voiceSecTitle}
                        <span className="text-[8px] bg-blue-900/50 text-blue-300 px-1 rounded">LIVE</span>
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.voiceSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-blue-400 mt-2 font-mono italic">
                           {localLang === "ru" ? "Запустить ИИ-Маршрутизатор" : "Open AI Router"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-blue-900/30 text-blue-400 border border-blue-500/20 rounded mt-4 w-max cursor-pointer">
                      {localLang === "ru" ? "Старт" : "Start"}
                    </span>
                  </motion.div>

                  {/* Card 4: B2B QR Coupon */}
                  <motion.div 
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                    whileHover={{ 
                      scale: 1.08, 
                      rotate: [0, -2, 2, -2, 0], 
                      boxShadow: "0 20px 30px -10px rgba(168, 85, 247, 0.5), 0 0 20px rgba(168, 85, 247, 0.2)" 
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="group bg-slate-900/40 border border-white/5 p-6 rounded-3xl hover:bg-slate-800/60 hover:border-purple-500/50 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer" 
                    onClick={() => setActiveSubTab("about_app")}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-purple-900/30 text-purple-400 border border-purple-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <QrCode className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.dnaSecTitle}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.dnaSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-purple-400 mt-2 font-mono italic">
                           {localLang === "ru" ? "Генерировать QR-Пропуск" : "Issue QR Voucher"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-purple-900/30 text-purple-400 border border-purple-500/20 rounded mt-4 w-max cursor-pointer">
                      {localLang === "ru" ? "QR-Пропуск" : "QR Voucher"}
                    </span>
                  </motion.div>

                  {/* Card 5: Cities database */}
                  <motion.div 
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                    whileHover={{ 
                      scale: 1.08, 
                      rotate: [0, -2, 2, -2, 0], 
                      boxShadow: "0 20px 30px -10px rgba(245, 158, 11, 0.5), 0 0 20px rgba(245, 158, 11, 0.2)" 
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="group bg-slate-900/40 border border-white/5 p-6 rounded-3xl hover:bg-slate-800/60 hover:border-amber-500/50 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-amber-900/30 text-amber-400 border border-amber-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <Globe className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.placesSecTitle}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.placesSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-amber-400 mt-2 font-mono italic">
                           {localLang === "ru" ? "Уникальная база знаний" : "Unique knowledge base"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-amber-900/30 text-amber-400 border border-amber-500/20 rounded mt-4 w-max">100% Verified</span>
                  </motion.div>

                  {/* Card 6: Cultural Tips */}
                  <motion.div 
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                    whileHover={{ scale: 1.03, y: -5 }}
                    whileTap={{ scale: 0.98 }}
                    className="group bg-slate-900/40 border border-white/5 p-6 rounded-3xl hover:bg-slate-800/60 hover:border-rose-500/30 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-rose-900/30 text-rose-400 border border-rose-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.tipsSecTitle}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.tipsSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-rose-400 mt-2 font-mono italic">
                           {localLang === "ru" ? "Важные правила поведения" : "Important etiquette rules"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-rose-900/30 text-rose-400 border border-rose-500/20 rounded mt-4 w-max">Dress Code & Rules</span>
                  </motion.div>

                  {/* Card 7: Level Up Badges */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.05 }}
                    className="group bg-slate-900/40 border border-white/5 p-6 rounded-3xl hover:bg-slate-800/60 hover:border-indigo-500/30 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer"
                    onClick={() => setActiveSubTab("about_us")}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-indigo-900/30 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <Award className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.badgeSecTitle}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.badgeSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-indigo-400 mt-2 font-mono italic">
                           {localLang === "ru" ? "Достигай уровней" : "Reach tiers"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-indigo-900/30 text-indigo-400 border border-indigo-500/20 rounded mt-4 w-max">Bronze, Silver, Gold</span>
                  </motion.div>

                  {/* Card 8: B2B Coupons */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.05 }}
                    className="group bg-slate-900/40 border border-white/5 p-6 rounded-3xl hover:bg-slate-800/60 hover:border-yellow-500/30 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-yellow-900/30 text-yellow-400 border border-yellow-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <Gift className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.couponSecTitle}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.couponSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-yellow-400 mt-2 font-mono italic">
                           {localLang === "ru" ? "Эксклюзивные предложения" : "Exclusive offers"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-yellow-900/30 text-yellow-400 border border-yellow-500/20 rounded mt-4 w-max">EXCLUSIVE CODES</span>
                  </motion.div>

                  {/* Card 9: Referral system */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.05 }}
                    className="group bg-slate-900/40 border border-white/5 p-6 rounded-3xl hover:bg-slate-800/60 hover:border-cyan-500/30 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-cyan-900/30 text-cyan-400 border border-cyan-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <Share2 className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.referralSecTitle}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.referralSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-cyan-400 mt-2 font-mono italic">
                           {localLang === "ru" ? "Зарабатывай бонусы" : "Earn bonuses"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-cyan-900/30 text-cyan-400 border border-cyan-500/20 rounded mt-4 w-max">Refer & Earn 20%</span>
                  </motion.div>

                  {/* Card 10: Organic & Paid */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.05 }}
                    className="group bg-slate-900/40 border border-white/5 p-6 rounded-3xl hover:bg-slate-800/60 hover:border-teal-500/30 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-teal-900/30 text-teal-400 border border-teal-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.marketingSecTitle}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.marketingSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-teal-400 mt-2 font-mono italic">
                           {localLang === "ru" ? "Глобальный масштаб" : "Global scaling"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-teal-900/30 text-teal-400 border border-teal-500/20 rounded mt-4 w-max">Global Growth</span>
                  </motion.div>

                  {/* Card 11: Emergency SOS */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.05 }}
                    className="group bg-emerald-950/10 border border-emerald-500/20 p-6 rounded-3xl hover:bg-emerald-950/20 hover:border-emerald-500/40 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer" 
                    onClick={() => setActiveSubTab("security")}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-emerald-900/30 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <Shield className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.sosSecTitle}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.sosSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-emerald-400 mt-2 font-mono italic">
                           {localLang === "ru" ? "Защита от фрода" : localLang === "uz" ? "Firibgarlikdan himoya" : "Anti-scam shield"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-emerald-900/30 text-emerald-400 border border-emerald-500/20 rounded mt-4 w-max cursor-pointer">
                      {localLang === "ru" ? "Щит Безопасности" : localLang === "uz" ? "Xavfsizlik qalqoni" : "Safety Shield"}
                    </span>
                  </motion.div>

                  {/* Card 12: Enterprise Stack */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.05 }}
                    className="group bg-slate-900/40 border border-white/5 p-6 rounded-3xl hover:bg-slate-800/60 hover:border-slate-500/30 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer" 
                    onClick={() => setActiveSubTab("security")}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-slate-900/30 text-slate-400 border border-slate-500/20 flex items-center justify-center font-bold mb-4 group-hover:scale-110 transition-transform">
                        <Cpu className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.architectureSecTitle}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-semibold group-hover:text-slate-200 transition-colors">
                        {t.architectureSecDesc}
                      </p>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-300">
                        <p className="text-xs text-slate-400 mt-2 font-mono italic">
                           Zero Trust Architecture
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-slate-900/30 text-slate-400 border border-white/10 rounded mt-4 w-max cursor-pointer">Zero Trust Architecture</span>
                  </motion.div>

                </motion.div>

                </div>

            </motion.div>
          )}

          {/* TAB 2: ECOSYSTEM B2B & LOYALTY PORTAL */}
          {activeSubTab === "about_us" && (
            <motion.div
              key="about_us"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="max-w-5xl mx-auto space-y-12"
            >
              
              {/* Culture Mission panel */}
              <div className="bg-[#051124]/70 border border-blue-500/15 p-8 sm:p-12 rounded-[40px] space-y-4 shadow-3xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
                <span className="text-[10px] uppercase font-mono font-black text-blue-400 tracking-widest px-3 py-1 bg-blue-900/40 border border-blue-500/30 rounded-full">B2B VENDORS & LOCAL PARTNERSHIPS</span>
                <h3 className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400 tracking-tight leading-tight max-w-2xl font-sans uppercase">
                  {localLang === "ru" ? "Прозрачная B2B Экосистема Поставщиков" : localLang === "uz" ? "Shaffof B2B hamkorlik ekotizimi" : "Transparent B2B Vendor Ecosystem"}
                </h3>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-semibold max-w-3xl">
                  {localLang === "ru" 
                    ? "TouristX.ai соединяет местных организаторов напрямую с туристом. Каждая финансовая транзакция изолирована, сертифицирована, а оплата чаевых жестко зафиксирована в сервисной надбавке — никаких скрытых комиссий гида или водителя."
                    : localLang === "uz"
                    ? "TouristX.ai mahalliy turoperatorlarni bevosita sayyoh bilan bog'laydi. Har bir moliyaviy tranzaksiya xavfsiz, sertifikatlangan, xizmat haqi esa belgilangan — mutlaqo yashirin komissiyalarsiz."
                    : "TouristX.ai connects local tour organizers directly with tourists. Every financial transaction is isolated and certified, and service tips are firmly embedded in the receipt with zero hidden extra fees."
                  }
                </p>
              </div>

              {/* DYNAMIC INTERACTIVE DISCOUNTS & BADGES DEMO COMPONENT */}
              <div className="bg-slate-900/60 border border-white/5 rounded-[36px] p-8 sm:p-10 space-y-8 relative">
                <div className="absolute top-0 right-0 p-3 text-[10px] font-mono text-emerald-400 border border-emerald-500/20 bg-emerald-950/50 rounded-lg">Interactive Portal</div>
                
                <div className="space-y-2">
                  <h4 className="text-xl font-black text-white font-sans uppercase tracking-tight">
                    {localLang === "ru" ? "Эксклюзивный Сервисный Тьер Путешественника" : localLang === "uz" ? "Eksklyuziv sayohatchi imtiyozlari darajasi" : "Exclusive Traveler Service Loyalty Tier"}
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                    {localLang === "ru" 
                      ? "Нажмите на карточку любого статуса ниже, чтобы активировать персональные B2B купоны для бронирования отелей и ресторанов:"
                      : localLang === "uz"
                      ? "Mehmonxonalar va restoranlarni band qilish uchun shaxsiy B2B kuponlarini faollashtirish uchun quyidagi istalgan daraja ustiga bosing:"
                      : "Tap on any loyalty badge below to activate your custom B2B partner coupons for hotel and dining reservations:"
                    }
                  </p>
                </div>

                {/* Level Tabs selector */}
                <div className="grid grid-cols-3 gap-4">
                  {(["bronze", "silver", "gold"] as const).map((tier) => {
                    const isSelected = loyaltyTier === tier;
                    const tierMeta = {
                      bronze: { 
                        label: localLang === "ru" ? "Бронзовый статус" : localLang === "uz" ? "Bronza maqomi" : "Bronze Badge", 
                        bg: "bg-amber-800/20 border-amber-500/30 text-amber-300" 
                      },
                      silver: { 
                        label: localLang === "ru" ? "Серебряный статус" : localLang === "uz" ? "Kumush maqomi" : "Silver Badge", 
                        bg: "bg-slate-500/20 border-slate-400/30 text-slate-300" 
                      },
                      gold: { 
                        label: localLang === "ru" ? "Золотой Престиж" : localLang === "uz" ? "Oltin nufuzi" : "Gold Prestige", 
                        bg: "bg-yellow-600/20 border-yellow-400/50 text-yellow-300 shadow-[0_0_15px_rgba(234,179,8,0.2)]" 
                      }
                    };
                    return (
                      <button
                        key={tier}
                        onClick={() => setLoyaltyTier(tier)}
                        className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center gap-2 cursor-pointer ${
                          isSelected ? tierMeta[tier].bg : "bg-slate-900/40 border-white/5 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Award className={`w-6 h-6 ${isSelected ? "animate-bounce" : ""}`} />
                        <span className="text-[10px] uppercase font-bold tracking-widest">{tierMeta[tier].label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Status Perks Output */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={loyaltyTier}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="p-6 bg-[#040C1A] border border-blue-500/10 rounded-2xl grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    <div className="space-y-3">
                      <span className="text-[10px] uppercase font-mono text-cyan-400 tracking-wider font-extrabold">АКТИВНЫЕ ПРИВИЛЕГИИ / TIERS ACTION</span>
                      <h5 className="text-base font-extrabold text-white uppercase font-mono">
                        {loyaltyTier === "bronze" && (localLang === "ru" ? "🥉 Бронзовый статус: Начало пути" : localLang === "uz" ? "🥉 Bronza maqomi: Yo'lning boshlanishi" : "🥉 Bronze Tier: The Journey Begins")}
                        {loyaltyTier === "silver" && (localLang === "ru" ? "🥈 Серебряный статус: Опытный Странник" : localLang === "uz" ? "🥈 Kumush maqomi: Tajribali sayohatchi" : "🥈 Silver Tier: Experienced Nomad")}
                        {loyaltyTier === "gold" && (localLang === "ru" ? "👑 Золотой статус: Престижный Шелковый Мастер" : localLang === "uz" ? "👑 Oltin maqomi: Nufuzli ipak yo'li ustasi" : "👑 Gold Tier: Prestige Silk Road Master")}
                      </h5>
                      <p className="text-xs text-slate-300 font-semibold leading-relaxed">
                        {loyaltyTier === "bronze" && (
                          localLang === "ru" ? "Скидка 5% на первые бронирования, доступ к интерактивным картам и базовому ИИ планировщику маршрутов от Gemini. Возможность генерации карточки достижений."
                          : localLang === "uz" ? "Dastlabki buyurtmalar uchun 5% chegirma, interaktiv xaritalardan foydanalishtirish va Gemini modelidan boshlang'ich marshrut rejalashtiruvchisi."
                          : "5% discount on early bookings, access to live navigation guides and Gemini base itinerary generator. Ability to download custom social media milestones."
                        )}
                        {loyaltyTier === "silver" && (
                          localLang === "ru" ? "Скидка до 12% во всех партнерских чайных домах Самарканда и Бухары. Безлимитный доступ к детализированным сезонным ИИ-маршрутам."
                          : localLang === "uz" ? "Samarqand va Buxorodagi barcha hamkor choyxonalarda 12% gacha chegirma. Batafsil mavsumiy AI-marshrutlariga cheksiz kirish."
                          : "Up to 12% off inside any partner tea house in Bukhara or Samarkand. Unlimited access to deeper seasonal custom-tailored routes."
                        )}
                        {loyaltyTier === "gold" && (
                          localLang === "ru" ? "Полный безлимитный VIP доступ к ИИ-планировщику с приоритетной поддержкой локальных гидов и генерацией B2B купонов со скидкой до 25% на люксовые туры."
                          : localLang === "uz" ? "AI-rejalashtiruvchiga to'liq cheksiz VIP kirish, mahalliy gidlarning ustuvor yordami va hashamatli turlar uchun 25% gacha B2B kuponlar."
                          : "Full unlimited VIP access to the AI route planner engine, priority customer care support with local guides, and up to 25% off luxury tours."
                        )}
                      </p>
                    </div>

                    <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 space-y-3 flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] uppercase font-mono text-amber-400 font-extrabold block mb-1">
                          {localLang === "ru" ? "ГЕНЕРИРУЕМЫЙ B2B КУПОН / PARTNER CODE" : localLang === "uz" ? "YARATILGAN B2B KUPON / PARTNER CODE" : "GENERATED B2B COUPON / PARTNER CODE"}
                        </span>
                        <div className="text-xs font-mono text-white p-2.5 bg-slate-900 border border-white/10 rounded tracking-widest text-center">
                          {loyaltyTier === "bronze" && "TX_START_OFFER_5"}
                          {loyaltyTier === "silver" && "TX_SILVER_WANT_12"}
                          {loyaltyTier === "gold" && "TX_GOLD_PRESTIGE_25"}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>
                          {localLang === "ru" ? "Скидка B2B партнера: " : localLang === "uz" ? "B2B hamkor chegirmasi: " : "B2B Partner Discount: "}
                          {loyaltyTier === "bronze" ? "5%" : loyaltyTier === "silver" ? "12%" : "25%"}
                        </span>
                        <span className="text-emerald-400 font-bold font-mono">
                          {localLang === "ru" ? "Активировано" : localLang === "uz" ? "Faol" : "Activated"}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* FAQ Accordion block */}
              <div className="bg-slate-900/40 rounded-[40px] border border-white/5 p-8 sm:p-12 space-y-8">
                <div className="text-center space-y-2 max-w-2xl mx-auto">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-[#9A9A9A]">
                    {localLang === "ru" ? "Информационный Центр" : localLang === "uz" ? "Ma'lumot markazi" : "Knowledge Center"}
                  </span>
                  <h4 className="text-2xl font-black text-white tracking-tight font-sans uppercase">
                    {localLang === "ru" ? "Барометр Знаний платформы" : localLang === "uz" ? "Platforma bilimlar ombori" : "Ecosystem FAQ & Knowledge Hub"}
                  </h4>
                </div>

                <div className="space-y-3 max-w-3xl mx-auto">
                  {(
                    localLang === "ru" ? [
                      {
                        q: "Обязан ли я платить чаевые гиду?",
                        a: "Все государственные сборы, НДС и чаевые за обслуживание уже жестко включены в общую кассовую стоимость бронирования. Дополнительные требования чаевых на месте запрещены правилами платформы."
                      },
                      {
                        q: "Каким образом защищены мои B2B купоны и скидки?",
                        a: "Купоны привязаны к криптографическому токену вашего личного кабинета. Они верифицируются через API нашего сервера при считывании QR-кода у поставщика напрямую."
                      }
                    ] : localLang === "uz" ? [
                      {
                        q: "Men gidga choychaqa to'lashim shartmi?",
                        a: "Barcha davlat to'lovlari, QQS va xizmat ko'rsatish haqi bron qilishning umumiy qiymatiga kiritilgan. Shuning uchun qo'shimcha choychaqa talab qilish platforma qoidalari bilan taqiqlanadi."
                      },
                      {
                        q: "Mening B2B kupon va chegirmalarim qanday himoyalangan?",
                        a: "Kuponlar shaxsiy hisobingizdagi kriptografik tokenga bog'langan. Ular hamkorlar tomonidan QR-kod o'qilganda to'g'ridan-to'g'ri bizning serverimiz API orqali tekshiriladi."
                      }
                    ] : [
                      {
                        q: "Am I required to tip my live guide?",
                        a: "No. All regional taxes, VAT, and standard service tips are strictly pre-embedded into the total package checkout receipt. Soliciting extra tips on-site goes against our community policy."
                      },
                      {
                        q: "How are my B2B coupons and loyalty perks encrypted?",
                        a: "They are bound to your secure workspace digital auth token. When merchants scan your QR code on-site, the token is verified in real-time through our backend API safely."
                      }
                    ]
                  ).map((item, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div 
                        key={idx}
                        className={`bg-[#050C1E]/30 rounded-2xl border transition-all duration-300 overflow-hidden ${
                          isOpen ? "border-blue-500 shadow-md ring-1 ring-blue-500/20" : "border-white/5 hover:border-white/10"
                        }`}
                      >
                        <button
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer text-xs font-semibold text-white"
                        >
                          <span className={`font-mono text-xs ${isOpen ? "text-blue-400" : "text-white"}`}>
                            {item.q}
                          </span>
                          <span className="shrink-0 text-slate-400 text-xs font-mono">
                            {isOpen ? "Close" : "Open"}
                          </span>
                        </button>
                        
                        {isOpen && (
                          <div className="px-6 pb-5 pt-1 border-t border-white/5 text-[11px] text-slate-300 leading-relaxed font-semibold">
                            {item.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 3: DYNAMIC AI ROUTEMAPS & B2B LOYALTY PASS */}
          {activeSubTab === "about_app" && (
            <motion.div
              key="about_app"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="max-w-5xl mx-auto space-y-12"
            >
              
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <span className="text-[10px] uppercase font-mono text-blue-400 tracking-widest px-3 py-1 bg-blue-900/30 border border-blue-500/20 rounded-full">INTELLIGENT EXPLORATION LAYER</span>
                <h3 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400 tracking-tight font-sans uppercase">
                  {localLang === "ru" ? "Интерактивные ИИ-Фишки" : localLang === "uz" ? "Interaktiv Sun'iy Intellekt" : "Interactive AI Features"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 font-semibold">
                  {localLang === "ru" ? "Скомпилируйте свой маршрут за секунды или получите моментальный цифровой B2B-пропуск для скидок на Шелковом Пути." : localLang === "uz" ? "Bir necha soniyada shaxsiy sayohatingizni rejalang va hamkorlarimiz uchun maxsus QR-vaucherni oling." : "Compile your bespoke itinerary in seconds or claim your live B2B pass for dynamic on-site merchant discounts."}
                </p>
              </div>

              {/* TWO COLUMN GRID: ROUTE BUILDER & B2B PASS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* 1. Dynamic Route Builder */}
                <div className="p-8 bg-slate-900/40 border border-white/5 rounded-[32px] space-y-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] uppercase font-mono text-cyan-400 bg-cyan-950/50 border border-cyan-500/20 px-2.5 py-1 rounded">Module 03</span>
                      <span className="text-[9px] text-emerald-400 font-mono font-bold">Gemini-Pro Engine</span>
                    </div>
                    <h4 className="text-lg font-black text-white font-sans uppercase tracking-tight mt-4">
                      {localLang === "ru" ? "ИИ-Компилятор Маршрутов" : localLang === "uz" ? "AI Marshrut Tuzuvchi" : "AI Itinerary Compiler"}
                    </h4>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                      {localLang === "ru" ? "Выберите стиль вашего приключения. Нейросеть мгновенно сгенерирует для вас оптимальную последовательность локаций, учитывая время работы, местную культуру и чаевые." : localLang === "uz" ? "Sarguzasht uslubini ko'rsating. Sun'iy intellekt barcha madaniy qoidalar va uchrashuvlarni hisobga olgan holda kunlik dasturni tuzadi." : "Choose your desired journey lifestyle. The neural network computes your daily sequence with custom travel hours, on-site food spots, and dress guidelines automatically."}
                    </p>

                    {/* Vibe Selection */}
                    <div className="grid grid-cols-3 gap-2 mt-4">
                      {([
                        { id: "history", val: "🏺 " + (localLang === "ru" ? "История" : localLang === "uz" ? "Tarix" : "History") },
                        { id: "crafts", val: "🎨 " + (localLang === "ru" ? "Ремесла" : localLang === "uz" ? "Hunarmand" : "Crafts") },
                        { id: "adventure", val: "🐪 " + (localLang === "ru" ? "Поход" : localLang === "uz" ? "Sarguzasht" : "Adventure") }
                      ] as const).map((v) => (
                        <button
                          key={v.id}
                          onClick={() => {
                            setUserVibe(v.id);
                            setGeneratedRoute(null);
                          }}
                          className={`py-2 px-1 text-[10px] font-bold rounded-xl border transition ${
                            userVibe === v.id
                              ? "bg-cyan-500/10 border-cyan-400 text-cyan-300 shadow-md"
                              : "bg-[#020712] border-white/5 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {v.val}
                        </button>
                      ))}
                    </div>

                    {/* Generated Outputs Screen */}
                    <div className="min-h-[200px] bg-[#020712] rounded-2xl border border-white/10 mt-6 p-4 flex flex-col justify-center relative overflow-hidden">
                      {isGeneratingRoute ? (
                        <div className="space-y-3 text-center py-8">
                          <Compass className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
                          <p className="text-[10px] text-cyan-400 font-mono animate-pulse">
                            {localLang === "ru" ? "Проектирование идеального пути..." : localLang === "uz" ? "Mukammal yo'nalishni hisoblamoqda..." : "Synthesizing dynamic custom roadmap..."}
                          </p>
                        </div>
                      ) : generatedRoute ? (
                        <motion.div 
                          initial={{ opacity: 0 }} 
                          animate={{ opacity: 1 }} 
                          className="space-y-4"
                        >
                          <div className="flex items-center justify-between border-b border-white/5 pb-2">
                            <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase">Ready Silk Road Walk</span>
                            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-bold">100% AI Verified</span>
                          </div>
                          <div className="space-y-3">
                            {generatedRoute.map((step, idx) => (
                              <div key={idx} className="flex gap-2.5 items-start">
                                <span className="text-[9px] h-4 w-4 shrink-0 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-mono flex items-center justify-center font-bold">
                                  {idx + 1}
                                </span>
                                <p className="text-[11px] text-slate-200 font-medium font-sans leading-tight">
                                  {step}
                                </p>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      ) : (
                        <div className="text-center text-slate-500 text-[10px] font-mono py-8 px-4">
                          {localLang === "ru" ? "Нажмите кнопку ниже, чтобы скомпилировать живой маршрут ИИ" : localLang === "uz" ? "Marshrutni tuzish uchun quyidagi tugmani bosing" : "Click below to trigger model query and generate your visual roadmap"}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={handleGenerateRoute}
                    disabled={isGeneratingRoute}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white rounded-xl text-xs font-mono font-bold transition-all shadow-lg shadow-blue-500/10 hover:shadow-cyan-400/10 active:scale-[0.99] cursor-pointer flex items-center justify-center space-x-2 mt-4"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>
                      {isGeneratingRoute 
                        ? (localLang === "ru" ? "Моделирование..." : localLang === "uz" ? "Tuzilmoqda..." : "Generating...") 
                        : (localLang === "ru" ? "Скомпилировать Маршрут" : localLang === "uz" ? "Marshrutni shakllantirish" : "Compile Live Itinerary")}
                    </span>
                  </button>
                </div>

                {/* 2. Interactive B2B Loyalty Pass Card Generator */}
                <div className="p-8 bg-slate-900/40 border border-white/5 rounded-[32px] space-y-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] uppercase font-mono text-purple-400 bg-purple-950/50 border border-purple-500/20 px-2.5 py-1 rounded">Module 04</span>
                      <span className="text-[9px] text-amber-400 font-mono font-bold">On-Site QR Ready</span>
                    </div>
                    <h4 className="text-lg font-black text-white font-sans uppercase tracking-tight mt-4">
                      {localLang === "ru" ? "B2B Чеки & Скидочный Пропуск" : localLang === "uz" ? "B2B Chegirma vaucheri" : "B2B Coupon & Pass Issuer"}
                    </h4>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                      {localLang === "ru" ? "Генерируйте моментальные индивидуальные купоны. Наши B2B партнеры в Самарканде, Бухаре и Хиве предоставят вам приоритетный тариф и исключат скрытые накрутки." : localLang === "uz" ? "Tezkor shaxsiy chegirma vaucherini oling. Hamkorlarimiz sizga eng maqbul narxlarni taqdim etishga tayyorlar." : "Issue your custom encrypted coupon code. Verified merchant booths inside Uzbekistan will honor your active tier discount and ensure fair native pricing instantly."}
                    </p>

                    <div className="space-y-3 mt-4">
                      {/* Name input */}
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 uppercase font-bold block mb-1">
                          {localLang === "ru" ? "Имя Путешественника" : localLang === "uz" ? "Sayohatchi ismi" : "Traveler Full Name"}
                        </label>
                        <input
                          type="text"
                          value={passUserName}
                          onChange={(e) => setPassUserName(e.target.value)}
                          maxLength={30}
                          className="w-full bg-[#020712] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-purple-500 transition"
                          placeholder="ALEXANDER"
                        />
                      </div>

                      {/* Tier Selector */}
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 uppercase font-bold block mb-1">
                          {localLang === "ru" ? "Выберите Уровень (B2B Тариф)" : localLang === "uz" ? "Darajani belgilang" : "Select Loyalty Tier Tier"}
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {(["bronze", "silver", "gold"] as const).map((tier) => (
                            <button
                              key={tier}
                              onClick={() => generateNewCouponCode(tier)}
                              className={`py-1.5 text-[9px] font-mono font-black uppercase rounded-lg border transition ${
                                loyaltyTier === tier
                                  ? tier === "gold"
                                    ? "bg-amber-500/15 border-amber-400 text-amber-300"
                                    : tier === "silver"
                                    ? "bg-slate-400/15 border-slate-300 text-slate-200"
                                    : "bg-orange-800/15 border-orange-500 text-orange-400"
                                  : "bg-[#020712] border-white/5 text-slate-500 hover:text-slate-300"
                              }`}
                            >
                              {tier} {tier === "gold" ? "15%" : tier === "silver" ? "10%" : "5%"}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Highly stylized digital glowing pass card (Brutal design) */}
                    <motion.div 
                      layout
                      className={`mt-5 p-5 border rounded-2xl relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#030712] to-slate-900 transition-all duration-300 ${
                        loyaltyTier === "gold"
                          ? "border-amber-500/40 shadow-[0_0_20px_rgba(245,158,11,0.06)]"
                          : loyaltyTier === "silver"
                          ? "border-slate-500/30 shadow-[0_0_15px_rgba(203,213,225,0.05)]"
                          : "border-orange-500/35 shadow-[0_0_15px_rgba(249,115,22,0.04)]"
                      }`}
                    >
                      {/* Abstract subtle details */}
                      <div className="absolute -right-5 -bottom-5 opacity-5 pointer-events-none">
                        <QrCode className="w-24 h-24 text-white" />
                      </div>

                      <div className="flex justify-between items-start border-b border-white/5 pb-2">
                        <div>
                          <p className="text-[8px] font-mono text-slate-500 leading-none uppercase">TouristX B2B Member</p>
                          <p className="text-[12px] font-mono font-extrabold text-white mt-0.5 tracking-tight uppercase">{passUserName || "Alexander"}</p>
                        </div>
                        <span className={`text-[8px] font-mono font-black uppercase px-2 py-0.5 rounded border leading-none ${
                          loyaltyTier === "gold"
                            ? "bg-amber-500/20 border-amber-500/30 text-amber-300"
                            : loyaltyTier === "silver"
                            ? "bg-slate-300/25 border-slate-400 text-white"
                            : "bg-orange-950/40 border-orange-500/30 text-orange-400"
                        }`}>
                          {loyaltyTier}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-3.5 items-center">
                        <div>
                          <p className="text-[7px] font-mono text-slate-500 uppercase">Discount Voucher</p>
                          <p className="text-[12px] font-mono font-black text-white mt-1 select-all">{customCouponCode}</p>
                        </div>
                        <div className="flex justify-end">
                          <div className="p-1 px-2 border border-white/5 rounded-lg bg-slate-950 flex items-center gap-1.5 cursor-pointer hover:bg-slate-900" onClick={() => {
                            navigator.clipboard.writeText(customCouponCode);
                            setCopiedCoupon(true);
                            setTimeout(() => setCopiedCoupon(false), 2000);
                          }}>
                            {copiedCoupon ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <QrCode className="w-3.5 h-3.5 text-slate-300" />
                            )}
                            <span className="text-[8px] font-mono text-slate-400 uppercase font-bold">
                              {copiedCoupon ? (localLang === "ru" ? "Скопирован" : localLang === "uz" ? "Nusxalandi" : "Copied") : (localLang === "ru" ? "Буфер" : localLang === "uz" ? "Nusxa" : "Copy")}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  <div className="text-[10px] text-slate-400 leading-relaxed font-semibold italic border-t border-white/5 pt-4 mt-4">
                    ⚠️ {localLang === "ru" ? "* Все чаевые и налоги засертифицированы платформой и зашиты в конечный чек." : localLang === "uz" ? "* Barcha xizmat haqlari va soliqlar yakuniy chek ichiga kiritilgan." : "* All standard tips and local service taxes are pre-embedded into the dynamic checkout QR receipts."}
                  </div>
                </div>

              </div>

              {/* LIVE REGIONS DRESSCODE DIRECTORY WARNINGS */}
              <div className="bg-[#051124]/40 border border-blue-500/10 p-8 rounded-3xl space-y-4">
                <div className="space-y-1">
                  <h4 className="text-lg font-black text-white font-sans uppercase tracking-tight">5. ALL PLACES & ВАЖНЫЕ КУЛЬТУРНЫЕ ПРАВИЛА</h4>
                  <p className="text-xs text-slate-400">Нажмите на любой регион в интерактивной базе данных ниже, чтобы отобразить важные культурные требования к дресс-коду (mosque cover head):</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {categoriesAndCities.map((city) => (
                    <button
                      key={city.name}
                      onClick={() => setSelectedCity(selectedCity === city.name ? null : city.name)}
                      className={`p-4 rounded-xl border text-left cursor-pointer transition ${
                        selectedCity === city.name 
                          ? "bg-slate-900 border-blue-500 text-white ring-1 ring-blue-500/20 shadow-lg" 
                          : "bg-slate-950 border-white/5 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <h5 className="font-mono text-xs font-bold">{city[localLang] || city.ru} ({city.code})</h5>
                      <span className="text-[9px] text-slate-500 font-bold block mt-1">Особенности Города</span>
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  {selectedCity && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-5 bg-slate-950 border border-white/5 rounded-2xl relative"
                    >
                      {(() => {
                        const cityObj = categoriesAndCities.find((c) => c.name === selectedCity);
                        if (!cityObj) return null;
                        const desc = cityObj.description[localLang] || cityObj.description.ru;
                        return (
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2 text-rose-400">
                              <AlertTriangle className="w-4 h-4 shrink-0" />
                              <span className="text-[10px] uppercase font-mono font-black tracking-wider">
                                {cityObj.coverHead ? "⚠️ ТРЕБУЕТСЯ ПОКРЫВАТЬ ГОЛОВУ / MOSQUE COVER HEAD ENFORCED" : "✅ СТАНДАРТНЫЙ ОБЩЕСТВЕННЫЙ ДРЕСС-КОД"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                              {desc}
                            </p>
                            <p className="text-[10px] text-slate-400 italic">
                              * Напоминаем: в мечетях и мавзолеях Самарканда и Бухары гостям необходимо носить закрытую одежду. Чаевые за все наши B2B экскурсии уже заранее полностью включены в счет обслуживания.
                            </p>
                          </div>
                        );
                      })()}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </motion.div>
          )}

          {/* TAB 4: DATA PRIVACY & ANTI-FRAUD SYSTEMS */}
          {activeSubTab === "security" && (
            <motion.div
              key="security"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="max-w-5xl mx-auto space-y-12"
            >
              
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <span className="text-[10px] uppercase font-mono text-emerald-400 tracking-widest px-3 py-1 bg-emerald-950/50 border border-emerald-500/25 rounded-full">
                  {localLang === "ru" ? "ЦИФРОВАЯ СЕКЬЮРИТИ & АНТИ-ФРОД" : localLang === "uz" ? "RAQAMLI MAXFIYLIK & FIRIBGARLIKDAN HIMOYA" : "DIGITAL SECURITY & ANTI-FRAUD"}
                </span>
                <h3 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-300 to-emerald-400 tracking-tight font-sans uppercase">
                  {localLang === "ru" ? "Безопасность Данных & Обход Мошенничества" : localLang === "uz" ? "Ma'lumotlar xavfsizligi va Firibgarlikdan Himoyalanish" : "Data Safety & Scam Avoidance"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 font-semibold">
                  {localLang === "ru" 
                    ? "Ваша персональная конфиденциальность и финансовая безопасность — безусловный приоритет платформы TouristX.ai." 
                    : localLang === "uz" 
                    ? "Sizning shaxsiy va moliyaviy xavfsizligingiz — TouristX.ai platformasining mutloq ustuvorligidir." 
                    : "Your private data, digital identity, and financial safety are the primary focus of TouristX.ai."}
                </p>
              </div>

              {/* INTERACTIVE SCAM AVOIDANCE SIMULATOR */}
              <div className="p-8 bg-slate-900/60 border border-white/5 rounded-[40px] space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 text-[9px] font-mono text-emerald-400 border border-emerald-500/20 bg-[#051610] rounded-lg">AI ANTI-FRAUD SHIELD</div>
                
                <div className="max-w-2xl space-y-3">
                  <h4 className="text-xl font-black text-white font-sans uppercase tracking-tight">
                    {localLang === "ru" ? "ИИ-Анализатор Обхода Мошенников" : localLang === "uz" ? "Firibgarlikni chetlab o'tish AI-Simulyatori" : "AI Scam Mitigation Analyzer"}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {localLang === "ru"
                      ? "Часто путешественники сталкиваются с местным оверпрайсингом и накрутками уличных дельцов. Выберите типичную ситуацию ниже, чтобы узнать, как платформа TouristX мгновенно блокирует фрод и полностью изолирует ваши личные данные:"
                      : localLang === "uz"
                      ? "Ko'pincha sayohatchilar asossiz qimmat xizmat ko'rsatishga duch kelishadi. TouristX tizimi qanday qilib ushbu holatlarni oldini olishi va ma'lumotlaringizni xavfsiz saqlashini bilish uchun bosing:"
                      : "Travelers frequently encounter inflated tariffs and surprise surcharges. Click any typical traveler scenario below to witness how the TouristX ecosystem mitigates fraud and keeps your data strictly private:"}
                  </p>
                </div>

                {/* Scenario switcher buttons */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  {(["taxi", "restaurant", "guide"] as const).map((scamId) => {
                    const isSelected = selectedScamId === scamId;
                    const meta = {
                      taxi: { icon: "🚗", labelRu: "Уличные Такси", labelUz: "Ko'cha taksilari", labelEn: "Street Taxis" },
                      restaurant: { icon: "🍽️", labelRu: "Ложные Чаевые", labelUz: "Yashirin choychaqa", labelEn: "Hidden Tips" },
                      guide: { icon: "👤", labelRu: "Лже-Гиды", labelUz: "Soxta gidlar", labelEn: "Imposter Guides" }
                    };
                    return (
                      <button
                        key={scamId}
                        onClick={() => setSelectedScamId(scamId)}
                        className={`p-4 rounded-xl border text-left cursor-pointer transition duration-300 flex items-center space-x-3 ${
                          isSelected 
                            ? "bg-emerald-950/40 border-emerald-500 text-white shadow-lg shadow-emerald-500/5 ring-1 ring-emerald-500/30" 
                            : "bg-slate-950/70 border-white/5 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <span className="text-2xl">{meta[scamId].icon}</span>
                        <div className="truncate">
                          <span className="block text-[11px] font-mono font-bold uppercase tracking-wider">
                            {localLang === "ru" ? meta[scamId].labelRu : localLang === "uz" ? meta[scamId].labelUz : meta[scamId].labelEn}
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono">
                            {localLang === "ru" ? "Анализировать" : localLang === "uz" ? "Tahlil" : "Analyze"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Output Details */}
                <AnimatePresence mode="wait">
                  {(() => {
                    const sceneData = [
                      {
                        id: "taxi" as const,
                        danger: {
                          ru: "Уличные таксисты у вокзалов могут называть завышенные в 5-10 раз цены или резко увеличивать тариф в конце пути.",
                          uz: "Vokzallardagi tasodifiy taksichilar narxni 5-10 barobargacha asossiz oshiradi va oxirida qo'shimcha haq talab qiladi.",
                          en: "Street taxi drivers outside railway hubs often demand 5-10x the real fare or demand cash top-ups at the end of the trip."
                        },
                        solution: {
                          ru: "Предоплаченные B2B трансферы. Стоимость поездки фиксируется в защищенной Firestore DB перед заказом, исключая доплату наличными водителям.",
                          uz: "Oldindan to'langan B2B transport. Safar narxi buyurtmadan oldin Firestore tizimida aniq belgilanadi va ortiqcha to'lov so'ralmaydi.",
                          en: "Pre-negotiated B2B Transfers. Ride prices are hardcapped inside our secure Firestore database on the cloud with zero cash exchange on site."
                        },
                        dataSafety: {
                          ru: "Ваш точный маршрут замаскирован, а номер телефона скрыт от сторонних драйверов правилами безопасности БД.",
                          uz: "Sizning aniq marshrutingiz va telefon raqamingiz haydovchidan butunlay yashiriladi va shifrlanadi.",
                          en: "Your absolute route history is obfuscated, and your phone contact is fully insulated and hidden behind DB rules."
                        }
                      },
                      {
                        id: "restaurant" as const,
                        danger: {
                          ru: "Некоторые заведения в туристических переулках добавляют скрытые наценки в 20% или выдумывают 'туристический сбор' в чеке.",
                          uz: "Ba'zi choyxona va kafelar yakuniy hisob varag'ida 20% gacha yashirin xizmat haqlari yoki sayyohlik yig'imi qo'shadi.",
                          en: "Certain rogue restaurants might apply unannounced 20% surcharges or claim dynamic 'tourist taxes' upon checkout."
                        },
                        solution: {
                          ru: "Бронируйте рестораны на платформе TouristX. Все чаевые и налоги уже прозрачно включены в итоговый B2B ваучер, гарантируя честность.",
                          uz: "Restoranlarni TouristX platformasida band qiling. Barcha xizmat foizlari yakuniy vaucherga kiritilgan va muzokaralangan.",
                          en: "Book via TouristX applet interface. Every single tax and service gratuity is pre-embedded and guaranteed in the digital voucher receipt."
                        },
                        dataSafety: {
                          ru: "Оплата производится одной транзакцией без физической передачи платежной карты персоналу ресторана.",
                          uz: "To'lovlar shaxsiy kartangizni xizmatchiga bermasdan, API to'lov tizimi orqali mutlaqo maxfiy tarzda o'tkaziladi.",
                          en: "Process payments in one-click without handing out your raw credit card to restaurant servers directly."
                        }
                      },
                      {
                        id: "guide" as const,
                        danger: {
                          ru: "Нелицензированные гиды-самозванцы могут сообщать недостоверную информацию об истории и вести вас на дорогие лавки за откатами.",
                          uz: "Sertifikatsiz va soxta gidlar noto'g'ri tarixiy hikoyalarni berishlari yoki sizni katta foizli do'konlarga olib borishlari mumkin.",
                          en: "Unlicensed fraudulent guides might invent historic events or guide you into overpriced gift shops to claim backhanders."
                        },
                        solution: {
                          ru: "Каждый гид TouristX проходит ручную аттестацию гос. лицензии. Финансовая сделка защищена смарт-контрактом платформы.",
                          uz: "Bizdagi barcha gidlar davlat guvohnomalari bo'yicha qattiq tekshiriladi. Sayohatlar aqlli shartnomalar bilan himoyalangan.",
                          en: "All active guides undergo state credential vetting. Each transaction is protected by automated SLA compliance."
                        },
                        dataSafety: {
                          ru: "Персональные данные о вашем отеле изолированы правилами Firestore и скрыты от третьих лиц.",
                          uz: "Sizning yashash joyingiz va rejalaringiz haqidagi ma'lumotlar Firestore qoidalari bilan uchinchi shaxslardan ajratilgan.",
                          en: "Your hotel destination and current geolocations are strictly insulated using Firestore security sets."
                        }
                      }
                    ];
                    
                    const item = sceneData.find(d => d.id === selectedScamId) || sceneData[0];
                    return (
                      <motion.div
                        key={selectedScamId}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                        className="bg-[#030a14] border border-blue-500/10 p-6 rounded-2xl space-y-6"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          
                          {/* Col 1: Danger warnings */}
                          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/20 space-y-2">
                            <div className="flex items-center space-x-2 text-rose-400">
                              <AlertTriangle className="w-4 h-4 shrink-0" />
                              <span className="text-[10px] uppercase font-mono font-black tracking-wider">
                                {localLang === "ru" ? "⚠️ ОПАСНОСТЬ МОШЕННИЧЕСТВА" : localLang === "uz" ? "⚠️ FIRIBGARLIK XAVFI" : "⚠️ DETECTED TOURIST TRAP"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                              {item.danger[localLang]}
                            </p>
                          </div>

                          {/* Col 2: TouristX Solution */}
                          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/20 space-y-2">
                            <div className="flex items-center space-x-2 text-emerald-400">
                              <ShieldCheck className="w-4 h-4 shrink-0" />
                              <span className="text-[10px] uppercase font-mono font-black tracking-wider">
                                {localLang === "ru" ? "🛡️ БЕЗОПАСНЫЙ ОБХОД" : localLang === "uz" ? "🛡️ XAVFSIZ CHETLAB O'TISH" : "🛡️ TOURISTX REDIRECT"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-200 leading-relaxed font-semibold">
                              {item.solution[localLang]}
                            </p>
                          </div>

                          {/* Col 3: Under the hood data protection */}
                          <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-500/20 space-y-2">
                            <div className="flex items-center space-x-2 text-blue-400">
                              <Lock className="w-4 h-4 shrink-0" />
                              <span className="text-[10px] uppercase font-mono font-black tracking-wider">
                                {localLang === "ru" ? "🔒 ЗАЩИТА ЛИЧНЫХ ДАННЫХ" : localLang === "uz" ? "🔒 SHAXSIY MA'LUMOT HIMOYA" : "🔒 ZERO-KNOWLEDGE CYRPTO"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-200 leading-relaxed font-semibold">
                              {item.dataSafety[localLang]}
                            </p>
                          </div>

                        </div>
                      </motion.div>
                    );
                  })()}
                </AnimatePresence>
              </div>

              {/* Zero-Trust Security grids */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="bg-slate-900/40 border border-white/5 p-8 rounded-[32px] space-y-4 shadow-xl">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5.5 h-5.5 text-emerald-400" />
                    <h4 className="font-bold text-sm text-white font-mono uppercase">
                      {localLang === "ru" ? "Строгая Изоляция Firestore Rules" : localLang === "uz" ? "Strict Firestore xavfsizlik qoidalari" : "Isolated Firestore Rule Protection"}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                    {localLang === "ru" 
                      ? "Наш код базы данных защищен обновленными на стороне сервера правилами безопасности (Firestore Rules). Каждое бронирование, чат и персональная информация заблокированы: к ним не имеют доступа другие пользователи или гиды."
                      : localLang === "uz"
                      ? "Ma'lumotlar ombori xavfsizlik qoidalari (Firestore Rules) bilan to'liq himoyalangan. Har bir buyurtma, chat va shaxsiy ma'lumotlar qat'iy yashirilgan: boshqalar bunga kira olmaydi."
                      : "Our cloud storage stays highly insulated, secured by real-time Firestore server-side rule checks. Every booking detail, chat logs, and private transaction record is protected against third-party requests."}
                  </p>
                </div>

                <div className="bg-slate-900/40 border border-white/5 p-8 rounded-[32px] space-y-4 shadow-xl">
                  <div className="flex items-center gap-3">
                    <Server className="w-5.5 h-5.5 text-blue-400" />
                    <h4 className="font-bold text-sm text-white font-mono uppercase">
                      {localLang === "ru" ? "Безопасное Проксирование API" : localLang === "uz" ? "Xavfsiz API proksilash" : "Secure API Proxying"}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                    {localLang === "ru" 
                      ? "Ключ Google Gemini API полностью защищен на сервере GCP Cloud Run и никогда не пересылается на клиентское устройство, что минимизирует риски утечек и манипуляций."
                      : localLang === "uz"
                      ? "Google Gemini API kalitlari har doim GCP Cloud Run serverida xavfsiz saqlanadi, bu esa noqonuniy foydalanish va ruxsatsiz yo'qotishlarni butunlay bartaraf etadi."
                      : "Any sensitive environment keys, such as the Google Gemini API key, are securely processed on our dedicated GCP Cloud Run backend sandboxes, never touching the local browser runtime."}
                  </p>
                </div>

              </div>

            </motion.div>
          )}

          {/* TAB 5: CREATOR AND DEPLOYED TEAM MATRIX */}
          {activeSubTab === "about_team" && (
            <motion.div
              key="about_team"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="max-w-4xl mx-auto space-y-12"
            >
              
              <div className="text-center space-y-2 max-w-xl mx-auto">
                <span className="text-[10px] uppercase font-mono text-cyan-400 tracking-widest px-3 py-0.5 bg-cyan-950/50 border border-cyan-500/20 rounded-full">
                  {localLang === "ru" ? "НАШИ ПРОФИЛИ & НАВЫКИ" : localLang === "uz" ? "HAMKOR BIOGRAFIYALAR" : "TEAM CREDENTIALS"}
                </span>
                <h3 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400 tracking-tight font-sans uppercase">
                  {localLang === "ru" ? "Наша Команда" : localLang === "uz" ? "Bizning Jamoamiz" : "Our Team"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 font-semibold">
                  {localLang === "ru" 
                    ? "Архитекторы, разработчики и эксперты, создающие будущее интерактивного туризма в Узбекистане."
                    : localLang === "uz"
                    ? "O'zbekistonda interaktiv turizm kelajagini yaratayotgan me'morlar, dasturchilar va mutaxassislar."
                    : "Architects, developers, and experts shaping the future of interactive travel across Uzbekistan."
                  }
                </p>
              </div>

              {/* Dynamic roster displayed in exquisite rectangular cards in a row / grid (Cubes) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">
                {(() => {
                  const displayTeam = dynamicTeam.length > 0 ? dynamicTeam : DEFAULT_FALLBACK_TEAM;
                  return displayTeam.map((member) => (
                    <div 
                      key={member.id}
                      className="bg-slate-900/40 border border-white/5 hover:border-blue-500/25 rounded-[32px] p-6 sm:p-8 hover:shadow-[0_0_30px_rgba(59,130,246,0.04)] relative overflow-hidden transition-all duration-300 flex flex-col justify-between"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
                      
                      <div className="space-y-6">
                        
                        {/* Avatar segment at the center top of cube */}
                        <div className="flex flex-col items-center text-center space-y-4">
                          <div className="w-24 h-24 rounded-full bg-slate-950 border-2 border-white/10 p-1 relative shadow-inner overflow-hidden flex items-center justify-center">
                            <div className="w-full h-full rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-indigo-950 flex items-center justify-center relative overflow-hidden">
                              {member.photoUrl ? (
                                <img 
                                  src={member.photoUrl} 
                                  alt={member.name}
                                  className="w-full h-full object-cover rounded-full"
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=240&h=240";
                                  }}
                                />
                              ) : (
                                <User className="w-10 h-10 text-white" />
                              )}
                              <div className="absolute bottom-0 inset-x-0 h-1/4 bg-black/40 backdrop-blur-xs flex items-center justify-center font-black text-[7px] text-cyan-300 tracking-wider uppercase font-mono">
                                {member.name.split(" ")[0] || "MEMBER"}
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-center">
                            <h4 className="font-extrabold text-base text-white font-mono leading-tight">{member.name}</h4>
                            <p className="text-[9px] uppercase font-mono font-bold text-slate-400 tracking-wider mt-1">
                              {localLang === "ru"
                                ? (member.role === "PRO LEAD DEVELOPER" ? "ВЕДУЩИЙ РАЗРАБОТЧИК" : "ГЕНЕРАЛЬНЫЙ ДИРЕКТОР")
                                : localLang === "uz"
                                ? (member.role === "PRO LEAD DEVELOPER" ? "ETAKCHI DASTURCHI" : "RAGBAR / ASOSCHI")
                                : member.role
                              }
                            </p>
                          </div>

                          {(member.activeBadge || member.id === "elxan_aliev") && (
                            <div className="inline-flex items-center space-x-1 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] text-slate-400 font-mono">
                              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping shrink-0" />
                              <span>
                                {localLang === "ru"
                                  ? (member.activeBadge === "Software Craftsman" ? "Ремесленник кода" : "Бизнес-эксперт")
                                  : localLang === "uz"
                                  ? (member.activeBadge === "Software Craftsman" ? "Kod ustasi" : "Biznes eksperti")
                                  : (member.activeBadge || "Software Craftsman")
                                }
                              </span>
                            </div>
                          )}
                        </div>

                        {/* biography and expertise segment */}
                        <div className="space-y-4">
                          <div className="space-y-2 text-center">
                            <span className="text-[10px] uppercase font-mono text-cyan-400 tracking-widest block font-black">
                              {localLang === "ru" 
                                ? (member.titleSpecialtyRu || member.titleSpecialty || member.role.toUpperCase()) 
                                : localLang === "uz" 
                                ? (member.titleSpecialtyUz || member.titleSpecialty || member.role.toUpperCase()) 
                                : (member.titleSpecialtyEn || member.titleSpecialty || member.role.toUpperCase())
                              }
                            </span>
                            <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                              {localLang === "ru" 
                                ? (member.bioRu || member.bio || "Эксперт в сфере туризма и сервиса, содействующий развитию интеллектуальной платформы TouristX в Узбекистане.")
                                : localLang === "uz"
                                ? (member.bioUz || member.bio || "O'zbekistonda uchinchi tomon va sayyohlarni bog'lovchi TouristX intellektual tizimi eksperti.")
                                : (member.bioEn || member.bio || "Expert guide scaling secure communication interfaces and dynamic travel agent networks.")
                              }
                            </p>
                          </div>

                          {(member.quoteRu || member.quoteUz || member.quoteEn || member.quote) && (
                            <div className="bg-slate-950/60 border border-white/5 p-4 rounded-xl relative">
                              <p className="text-[11px] italic text-slate-300 leading-relaxed font-semibold">
                                &ldquo;
                                {localLang === "ru" 
                                  ? (member.quoteRu || member.quote) 
                                  : localLang === "uz" 
                                  ? (member.quoteUz || member.quote) 
                                  : (member.quoteEn || member.quote)
                                }
                                &rdquo;
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* specialties at the very bottom of physical cube */}
                      {member.specialties && member.specialties.length > 0 && (
                        <div className="space-y-2 pt-4 border-t border-white/5 mt-4">
                          <h5 className="font-bold text-[8px] uppercase text-slate-500 tracking-widest font-mono text-center">CORE MODULES</h5>
                          <div className="flex flex-wrap gap-1.5 justify-center">
                            {member.specialties.map((sk, index) => (
                              <span key={index} className="text-[9px] text-slate-300 font-semibold bg-white/5 border border-white/5 px-2 py-0.5 rounded-lg">
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>
                  ));
                })()}
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* 3. DIGNIFIED FOOTER BANNER */}
      <footer className="w-full bg-[#02050E] border-t border-white/5">
        <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
          
          <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/40 to-blue-900/40 border border-white/10 text-white p-10 sm:p-12 rounded-[48px] flex flex-col md:flex-row items-center justify-between gap-8 backdrop-blur-2xl shadow-2xl shadow-blue-500/20">
            <div className="space-y-1.5 text-center md:text-left max-w-xl">
              <h4 className="font-extrabold text-lg tracking-tight font-mono uppercase">{t.readyTitle}</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">{t.readyDesc}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                onClick={() => {
                  onClose();
                  onNavigateToTab("explore");
                }}
                className="px-5 py-3 bg-white text-neutral-950 rounded-xl text-xs font-black hover:bg-neutral-100 transition active:scale-95 cursor-pointer"
              >
                {t.ctaGoToMain}
              </button>
              <button
                onClick={() => {
                  onClose();
                  onNavigateToTab("ai");
                }}
                className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black transition active:scale-95 cursor-pointer"
              >
                {t.ctaOpenChat}
              </button>
            </div>
          </div>

        </div>
      </footer>
</div>

    </motion.div>
  );
}
