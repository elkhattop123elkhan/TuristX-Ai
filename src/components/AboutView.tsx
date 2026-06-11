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
    titleSpecialty: "ASOSCHI, BOSH AI ARXITEKTORI VA DASTURCHI",
    bio: "Проектирует интеллектуальные разговорные агентные системы, алгоритмы реального времени для картографии верстки, SOS шилды и высоко контрастный современный дизайн.",
    quote: "Моя цель — превратить сложный, хаотичный процесс планирования путешествия в настоящее удовольствие, в котором технологии ИИ незаметно помогают на каждом шагу без навязчивого интерфейса.",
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
    titleSpecialty: "RAHBAR VA STRATEG",
    bio: "Управление бизнес-процессами, интеграции с B2B партнерами и продвижение платформы на международном уровне.",
    quote: "Мы создаем будущее туризма сегодня, открывая новые возможности для развития бизнеса в сфере туризма в Центральной Азии.",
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

  const [dynamicTeam, setDynamicTeam] = useState<TeamMemberType[]>([]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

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
      securityTab: "SOS & Безопасность",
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

      sosSecTitle: "11. EMERGENCY SOS SHIELD -> Семейный гео-маяк",
      sosSecDesc: "Безопасность превыше всего. В экстренной ситуации в горах или пустыне активируйте SOS: система разошлет точные координаты вашей семье и туристической полиции.",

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
      securityTab: "SOS va Xavfsizlik",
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

      sosSecTitle: "11. EMERGENCY SOS SHIELD -> Favqulodda SOS yordam",
      sosSecDesc: "Tog' yoki cho'llarda favqulodda vaziyat yuzaga kelsa, SOS tugmasini bosing. Tizim koordinatalaringizni oilangizga va turizm politsiyasiga yuboradi.",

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
      securityTab: "SOS & Security Shield",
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

      sosSecTitle: "11. EMERGENCY SOS SHIELD -> Family Geo-Beacon",
      sosSecDesc: "Uncompromising safety. In case of emergency while trekking, tap SOS to immediately transmit your live coordinate packet to your family and tourist police.",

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
    <div id="about-fullscreen" className="bg-[#030712] min-h-screen text-slate-100 flex flex-col font-sans relative overflow-x-hidden selection:bg-blue-600/35 selection:text-white">
      
      {/* GLOWING DYNAMIC BACKGROUND ACCENTS */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[800px] right-1/4 w-[400px] h-[400px] bg-emerald-600/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-40 left-10 w-[300px] h-[300px] bg-purple-600/5 rounded-full blur-[100px] pointer-events-none" />

      {/* 1. PROFESSIONAL LUXURIOUS SYSTEM NAV BAR */}
      <header className="sticky top-0 z-50 bg-[#030712]/80 backdrop-blur-xl border-b border-white/5 px-4 sm:px-8 py-3.5 flex flex-col lg:flex-row items-center justify-between gap-4 shadow-2xl">
        
        {/* Brand section */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveSubTab("main")}>
          <div className="relative w-9 h-9 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-lg">
            <img 
              src={brandLogo} 
              alt="TouristX AI Logo" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="font-extrabold text-base tracking-tight text-white leading-none flex items-center gap-1.5 font-mono">
              {t.brand}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 border border-white/10 rounded">
                {t.proBadge}
              </span>
            </h1>
            <p className="text-[9px] text-slate-400 font-bold tracking-wider mt-1 uppercase font-mono">{t.slogan}</p>
          </div>
        </div>

        {/* Dynamic Navigation Pills with Dark Neon aesthetic */}
        <nav className="flex flex-wrap items-center bg-white/5 border border-white/10 p-1 rounded-2xl text-xs font-bold text-slate-400 shadow-2xl overflow-x-auto max-w-full">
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
                className={`px-3 sm:px-4 py-2 rounded-xl transition-all duration-300 relative whitespace-nowrap ${
                  isSelected ? "text-white font-extrabold" : "hover:text-slate-200"
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="dark_nav_bubble"
                    className="absolute inset-0 bg-blue-600 rounded-xl shadow-[0_0_15px_rgba(37,99,235,0.4)]"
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
      <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 relative">

        <AnimatePresence mode="wait">
          
          {/* TAB 1: MAIN HERO AND 12-MODULE BENTO GRID DIAGRAM */}
          {activeSubTab === "main" && (
            <motion.div
              key="main"
              className="max-w-6xl mx-auto space-y-12"
              initial={{ perspective: 1000 }}
            >
              
              {/* IMMERSIVE MONUMENTAL HERO COMPONENT MATCHING SCREENSHOT */}
              <motion.div 
                className="bg-[#050C1E]/60 border border-blue-500/10 rounded-[40px] p-6 lg:p-14 shadow-2xl relative overflow-hidden text-center flex flex-col items-center"
                initial={{ opacity: 0, rotateX: 30, y: 50 }}
                animate={{ opacity: 1, rotateX: 0, y: 0 }}
                transition={{ duration: 0.8, type: "spring" }}
              >
                {/* 3D Particle Background Simulation */}
                <motion.div className="absolute inset-0 z-0">
                  {[...Array(20)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute bg-blue-500/20 rounded-full"
                      initial={{ 
                        x: Math.random() * 1000 - 500, 
                        y: Math.random() * 1000 - 500,
                        opacity: 0,
                        scale: 0
                      }}
                      animate={{ 
                        x: Math.random() * 800 - 400, 
                        y: Math.random() * 800 - 400,
                        opacity: [0, 0.5, 0],
                        scale: Math.random() * 2 + 0.5
                      }}
                      transition={{ 
                        duration: Math.random() * 5 + 5, 
                        repeat: Infinity,
                        repeatType: "reverse"
                      }}
                      style={{ 
                        width: Math.random() * 10 + 5, 
                        height: Math.random() * 10 + 5 
                      }}
                    />
                  ))}
                </motion.div>

                {/* Simulated Floating Blue Pill */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="inline-flex items-center space-x-2 bg-blue-950/80 border border-blue-500/30 text-blue-400 text-xs font-bold px-4 py-2 rounded-full mb-6 shadow-[0_0_15px_rgba(59,130,246,0.15)] backdrop-blur-md relative z-10"
                >
                  <Zap className="w-3.5 h-3.5 text-blue-400 fill-blue-400 animate-pulse" />
                  <span className="font-mono uppercase tracking-wider">{t.heroBadge}</span>
                </motion.div>
                
                {/* Gigantic Title from Screenshot */}
                <h2 className="text-4xl sm:text-6xl lg:text-7.5xl font-black tracking-tight text-white leading-tight max-w-4xl relative z-10 selection:bg-cyan-500/20">
                  {t.heroTitle} <br className="hidden sm:inline" />
                  <motion.span 
                    className="bg-gradient-to-r from-blue-400 via-cyan-300 to-yellow-400 bg-clip-text text-transparent drop-shadow-lg"
                    whileHover={{ scale: 1.05 }}
                  >
                    {t.heroWithAI}
                  </motion.span>
                </h2>
                
                {/* Description block */}
                <p className="text-slate-400 text-sm sm:text-base lg:text-lg max-w-3xl leading-relaxed mt-6 font-medium relative z-10">
                  {t.heroSub}
                </p>

                {/* Simulated Interactive Search Input... */}

                {/* Simulated Interactive Search Input from Screenshot with dynamic focus indicator */}
                <div className="w-full max-w-2xl mt-8 p-1.5 bg-slate-900/90 border border-white/10 rounded-2xl flex items-center shadow-3xl hover:border-blue-500/45 transition duration-300">
                  <div className="flex items-center space-x-2 px-3 text-slate-400 shrink-0">
                    <MapPin className="w-4 h-4 text-blue-400 animate-bounce" />
                  </div>
                  <input 
                    type="text" 
                    readOnly
                    placeholder={t.searchPlaceholder}
                    className="w-full bg-transparent text-xs text-white border-none outline-none py-2 placeholder-slate-500"
                  />
                  <button 
                    onClick={() => {
                      onClose();
                      onNavigateToTab("explore");
                    }} 
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition flex items-center space-x-1 shrink-0 shadow-lg cursor-pointer"
                  >
                    <span>{t.searchBtn}</span>
                  </button>
                </div>

                {/* Primary Call to Action buttons */}
                <div className="flex flex-wrap gap-4 mt-8 justify-center relative z-10">
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateToTab("explore");
                    }}
                    className="px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white rounded-2xl text-xs font-black transition shadow-[0_4px_25px_rgba(6,182,212,0.25)] hover:shadow-[0_4px_35px_rgba(6,182,212,0.35)] active:scale-95 cursor-pointer"
                  >
                    {t.planJourneyBtn} →
                  </button>
                  <button
                    onClick={() => setActiveSubTab("about_us")}
                    className="px-6 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-2xl text-xs font-black transition active:scale-95 cursor-pointer"
                  >
                    {t.exploreDestBtn}
                  </button>
                </div>
              </motion.div>

              {/* STATS AREA FROM SCREENSHOT (IMPROVED DESIGNS) */}
              <div className="bg-[#050C1E]/40 border border-white/5 rounded-[36px] p-8 space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                  {stats.map((st, i) => (
                    <div key={i} className="space-y-1.5 p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-blue-500/20 transition duration-300">
                      <h4 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                        {st.value}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-snug">
                        {st.label}
                      </p>
                    </div>
                  ))}
                </div>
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

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  
                  {/* Card 1: Guide */}
                  <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl hover:border-blue-500/20 shadow-xl transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold mb-4">
                        <Users className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.guideSecTitle}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        {t.guideSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-blue-950/80 text-blue-400 border border-blue-500/20 rounded mt-4 w-max">Active Live</span>
                  </div>

                  {/* Card 2: B2B Vendors */}
                  <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl hover:border-emerald-500/20 shadow-xl transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-emerald-600/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold mb-4">
                        <Laptop className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.vendorSecTitle}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        {t.vendorSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-emerald-950/80 text-emerald-400 border border-emerald-500/20 rounded mt-4 w-max">B2B Core</span>
                  </div>

                  {/* Card 3: AI Roadmaps */}
                  <div className="bg-slate-900/50 border border-blue-500/20 p-6 rounded-3xl shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer" onClick={() => setActiveSubTab("about_app")}>
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold mb-4 shrink-0 cursor-pointer">
                        <Compass className="w-5 h-5 animate-spin-slow" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide flex items-center gap-2">
                        {t.voiceSecTitle}
                        <span className="text-[8px] bg-blue-500 text-white px-1 rounded">LIVE</span>
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        {t.voiceSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-blue-900 text-white border border-blue-500 rounded mt-4 w-max cursor-pointer">
                      {localLang === "ru" ? "Запустить ИИ-Маршрутизатор" : localLang === "uz" ? "AI Marshrutizatorni ochish" : "Open AI Router"}
                    </span>
                  </div>

                  {/* Card 4: B2B QR Coupon */}
                  <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl hover:border-purple-500/20 shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer" onClick={() => setActiveSubTab("about_app")}>
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-purple-600/10 text-purple-400 border border-purple-500/20 flex items-center justify-center font-bold mb-4 shrink-0">
                        <QrCode className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.dnaSecTitle}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        {t.dnaSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-purple-950/80 text-purple-400 border border-purple-500/20 rounded mt-4 w-max cursor-pointer">
                      {localLang === "ru" ? "Генерировать QR-Пропуск" : localLang === "uz" ? "QR-Vaucherni olish" : "Issue QR Voucher"}
                    </span>
                  </div>

                  {/* Card 5: Cities database */}
                  <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl hover:border-amber-500/20 shadow-xl transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-amber-600/10 text-amber-400 border border-amber-500/20 flex items-center justify-center font-bold mb-4">
                        <Globe className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.placesSecTitle}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        {t.placesSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-amber-950/80 text-amber-400 border border-amber-500/20 rounded mt-4 w-max">100% Verified</span>
                  </div>

                  {/* Card 6: Cultural Tips */}
                  <div className="bg-slate-900/50 border border-rose-500/20 p-6 rounded-3xl shadow-xl transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-rose-600/10 text-rose-400 border border-rose-500/20 flex items-center justify-center font-bold mb-4">
                        <AlertTriangle className="w-5 h-5 text-rose-400" />
                      </div>
                      <h4 className="font-bold text-sm text-rose-400 mb-2 font-mono uppercase tracking-wide flex items-center gap-1.5">
                        {t.tipsSecTitle}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        {t.tipsSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-rose-950 text-rose-450 border border-rose-550 rounded mt-4 w-max">Dress Code & Rules</span>
                  </div>

                  {/* Card 7: Level Up Badges */}
                  <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl hover:border-indigo-500/20 shadow-xl transition-all duration-300 flex flex-col justify-between" onClick={() => setActiveSubTab("about_us")}>
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-bold mb-4">
                        <Award className="w-5 h-5 animate-pulse" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.badgeSecTitle}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        {t.badgeSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-indigo-950/80 text-indigo-400 border border-indigo-500/20 rounded mt-4 w-max cursor-pointer">Bronze, Silver, Gold</span>
                  </div>

                  {/* Card 8: B2B Coupons */}
                  <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl hover:border-yellow-500/20 shadow-xl transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-yellow-600/10 text-yellow-400 border border-yellow-500/20 flex items-center justify-center font-bold mb-4">
                        <Gift className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.couponSecTitle}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        {t.couponSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-yellow-950/80 text-yellow-400 border border-yellow-500/20 rounded mt-4 w-max">EXCLUSIVE CODES</span>
                  </div>

                  {/* Card 9: Referral system */}
                  <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl hover:border-cyan-500/20 shadow-xl transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-cyan-600/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center font-bold mb-4">
                        <Share2 className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.referralSecTitle}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        {t.referralSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-cyan-950/80 text-cyan-400 border border-cyan-500/20 rounded mt-4 w-max">Refer & Earn 20%</span>
                  </div>

                  {/* Card 10: Organic & Paid */}
                  <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl hover:border-teal-500/20 shadow-xl transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-teal-600/10 text-teal-400 border border-teal-500/20 flex items-center justify-center font-bold mb-4">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.marketingSecTitle}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        {t.marketingSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-teal-950/80 text-teal-400 border border-teal-500/20 rounded mt-4 w-max">Global Growth</span>
                  </div>

                  {/* Card 11: Emergency SOS */}
                  <div className="bg-rose-950/20 border border-rose-500/30 p-6 rounded-3xl shadow-xl transition-all duration-300 flex flex-col justify-between" onClick={() => setActiveSubTab("security")}>
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold mb-4 cursor-pointer relative">
                        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500"></span>
                        </span>
                        <Shield className="w-5 h-5 text-white" />
                      </div>
                      <h4 className="font-bold text-sm text-rose-300 mb-2 font-mono uppercase tracking-wide flex items-center gap-1.5">
                        {t.sosSecTitle}
                      </h4>
                      <p className="text-xs text-rose-100 leading-relaxed font-semibold">
                        {t.sosSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-rose-600 text-white rounded mt-4 w-max cursor-pointer">Проверить SOS ЩИТ</span>
                  </div>

                  {/* Card 12: Enterprise Stack */}
                  <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl hover:border-slate-500/20 shadow-xl transition-all duration-300 flex flex-col justify-between" onClick={() => setActiveSubTab("security")}>
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-slate-600/10 text-slate-400 border border-slate-500/20 flex items-center justify-center font-bold mb-4">
                        <Cpu className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-white mb-2 font-mono uppercase tracking-wide">
                        {t.architectureSecTitle}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        {t.architectureSecDesc}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-slate-950/80 text-slate-400 border border-white/10 rounded mt-4 w-max cursor-pointer">Zero Trust Architecture</span>
                  </div>

                </div>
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
                <h3 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight max-w-2xl font-mono uppercase">
                  Прозрачная B2B Экосистема Поставщиков
                </h3>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-semibold max-w-3xl">
                  TouristX.ai соединяет местных организаторов напрямую с туристом. Каждая финансовая транзакция изолирована, сертифицирована, а оплата чаевых жестко зафиксирована в сервисной надбавке — никаких скрытых комиссий гида или водителя.
                </p>
              </div>

              {/* DYNAMIC INTERACTIVE DISCOUNTS & BADGES DEMO COMPONENT */}
              <div className="bg-slate-900/60 border border-white/5 rounded-[36px] p-8 sm:p-10 space-y-8 relative">
                <div className="absolute top-0 right-0 p-3 text-[10px] font-mono text-emerald-400 border border-emerald-500/20 bg-emerald-950/50 rounded-lg">Interactive Portal</div>
                
                <div className="space-y-2">
                  <h4 className="text-xl font-bold text-white font-mono uppercase">Эксклюзивный Сервисный Тьер Путешественника</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-semibold">Нажмите на карточку любого статуса ниже, чтобы активировать персональные B2B купоны для бронирования отелей и ресторанов:</p>
                </div>

                {/* Level Tabs selector */}
                <div className="grid grid-cols-3 gap-4">
                  {(["bronze", "silver", "gold"] as const).map((tier) => {
                    const isSelected = loyaltyTier === tier;
                    const tierMeta = {
                      bronze: { label: "Bronze Badge", bg: "bg-amber-800/20 border-amber-500/30 text-amber-300" },
                      silver: { label: "Silver Badge", bg: "bg-slate-500/20 border-slate-400/30 text-slate-300" },
                      gold: { label: "Gold Prestige", bg: "bg-yellow-600/20 border-yellow-400/50 text-yellow-300 shadow-[0_0_15px_rgba(234,179,8,0.2)]" }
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
                        {loyaltyTier === "bronze" && "🥉 Бронзовый статус: Начало пути"}
                        {loyaltyTier === "silver" && "🥈 Серебряный статус: Опытный Странник"}
                        {loyaltyTier === "gold" && "👑 Золотой статус: Престижный Шелковый Мастер"}
                      </h5>
                      <p className="text-xs text-slate-300 font-semibold leading-relaxed">
                        {loyaltyTier === "bronze" && "Скидка 5% на первые бронирования, доступ к интерактивным картам и базовому ИИ планировщику маршрутов от Gemini. Возможность генерации карточки достижений."}
                        {loyaltyTier === "silver" && "Скидка до 12% во всех партнерских чайных домах Самарканда и Бухары. Безлимитный доступ к детализированным сезонным ИИ-маршрутам."}
                        {loyaltyTier === "gold" && "Полный безлимитный VIP доступ к ИИ-планировщику с приоритетной поддержкой локальных гидов и генерацией B2B купонов со скидкой до 25% на люксовые туры."}
                      </p>
                    </div>

                    <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 space-y-3 flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] uppercase font-mono text-amber-400 font-extrabold block mb-1">ГЕНЕРИРУЕМЫЙ B2B КУПОН / PARTNER CODE</span>
                        <div className="text-xs font-mono text-white p-2.5 bg-slate-900 border border-white/10 rounded tracking-widest text-center">
                          {loyaltyTier === "bronze" && "TX_START_OFFER_5"}
                          {loyaltyTier === "silver" && "TX_SILVER_WANT_12"}
                          {loyaltyTier === "gold" && "TX_GOLD_PRESTIGE_25"}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>Скидка B2B партнера: {loyaltyTier === "bronze" ? "5%" : loyaltyTier === "silver" ? "12%" : "25%"}</span>
                        <span className="text-emerald-400 font-bold font-mono">Активировано</span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* FAQ Accordion block */}
              <div className="bg-slate-900/40 rounded-[40px] border border-white/5 p-8 sm:p-12 space-y-8">
                <div className="text-center space-y-2 max-w-2xl mx-auto">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-[#9A9A9A]">Информационный Центр</span>
                  <h4 className="text-2xl font-black text-white tracking-tight font-mono uppercase">Барометр Знаний платформы</h4>
                </div>

                <div className="space-y-3 max-w-3xl mx-auto">
                  {([
                    {
                      q: "Обязан ли я платить чаевые гиду?",
                      a: "Все государственные сборы, НДС и чаевые за обслуживание уже жестко включены в общую кассовую стоимость бронирования. Дополнительные требования чаевых на месте запрещены правилами платформы."
                    },
                    {
                      q: "Каким образом защищены мои B2B купоны и скидки?",
                      a: "Купоны привязаны к криптографическому токену вашего личного кабинета. Они верифицируются через API нашего сервера при считывании QR-кода у поставщика напрямую."
                    }
                  ]).map((item, idx) => {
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
                <h3 className="text-3xl font-extrabold text-white tracking-tight font-mono uppercase">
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
                    <h4 className="text-lg font-bold text-white font-mono uppercase mt-4">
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
                    <h4 className="text-lg font-bold text-white font-mono uppercase mt-4">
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
                  <h4 className="text-lg font-bold text-white font-mono uppercase">5. ALL PLACES & ВАЖНЫЕ КУЛЬТУРНЫЕ ПРАВИЛА</h4>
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

          {/* TAB 4: SOS RADAR & ZERO-TRUST SECURITY STANDARDS */}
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
                <span className="text-[10px] uppercase font-mono text-rose-400 tracking-widest px-3 py-1 bg-rose-950/50 border border-rose-500/25 rounded-full">EMERGENCY SOS & ENCRYPTED SECURITY</span>
                <h3 className="text-3xl font-extrabold text-white tracking-tight font-mono uppercase">Безопасность и Спасательный Щит SOS</h3>
                <p className="text-xs sm:text-sm text-slate-400 font-semibold">Ваша физическая и цифровая защищенность — безусловный императив платформы TouristX.</p>
              </div>

              {/* INTERACTIVE SOS RADAR COMPONENT */}
              <div className="p-8 bg-rose-950/10 border border-rose-500/25 rounded-[40px] space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 text-[9px] font-mono text-rose-400 border border-rose-500/20 bg-rose-900/30 rounded-lg">LIVE BEACON</div>
                
                <div className="max-w-2xl space-y-3">
                  <h4 className="text-xl font-bold text-rose-300 font-mono uppercase">Экстренный SOS Гео-Шилд</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                     В случае экстренной внештатной ситуации (в горах Чимгана, пустыне или у каньонов), удерживайте кнопку SOS ниже. Система мгновенно сформирует защищенную зашифрованную ссылку, отправляя ваши точные GPS-координаты вашей семье, а также верифицированному отряду Туристической Полиции через спутниковое проксирование.
                  </p>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-8 pt-4">
                  {/* Glowing SOS Pulse Circle */}
                  <div className="shrink-0 flex items-center justify-center">
                    <button
                      onClick={() => setSosActive(!sosActive)}
                      className={`w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-300 select-none cursor-pointer relative ${
                        sosActive 
                          ? "bg-rose-600 border-rose-400 text-white animate-pulse shadow-[0_0_35px_rgba(239,68,68,0.6)]" 
                          : "bg-slate-900 border-rose-500/30 text-rose-400 hover:border-rose-400"
                      }`}
                    >
                      <Shield className="w-8 h-8 shrink-0 mb-1" />
                      <span className="font-mono text-xs font-black tracking-widest uppercase">
                        {sosActive ? "ACTIVE" : "SOS BUTTON"}
                      </span>
                    </button>
                  </div>

                  {/* SOS Radar Text output */}
                  <div className="flex-1 w-full bg-slate-950/70 p-5 rounded-2xl border border-rose-500/10 h-32 flex flex-col justify-center">
                    {sosActive ? (
                      <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        className="space-y-1 text-xs text-rose-300 leading-relaxed font-mono"
                      >
                        <p className="font-extrabold flex items-center gap-1.5 text-rose-400">
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
                          СИГНАЛ SOS РАЗВЕРНУТ ОФИЦИАЛЬНО!
                        </p>
                        <p className="text-[11px] text-slate-300">Местоположение: Чимганские горы • 41.2995° N, 69.2401° E • Точность +/- 12м.</p>
                        <p className="text-[11px] text-slate-400">Данные успешно отправлены: 3 доверенным номерам семьи и полиции Узбекистана.</p>
                      </motion.div>
                    ) : (
                      <p className="text-xs text-slate-500 italic text-center md:text-left">
                        Красно-розовая кнопка находится в пассивном режиме ожидания. Нажмите для тестовой симуляции экстренной рассылки гео-ссылки.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Zero-Trust Security grids */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="bg-slate-900/40 border border-white/5 p-8 rounded-[32px] space-y-4 shadow-xl">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5.5 h-5.5 text-emerald-400" />
                    <h4 className="font-bold text-sm text-white font-mono uppercase">Строгая Изоляция Firestore Rules</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                    Наш код базы данных защищен обновленными на стороне сервера правилами безопасности (Firestore Rules). Каждое бронирование, чат и персональная информация заблокированы: к ним не имеют доступа другие пользователи или гиды.
                  </p>
                </div>

                <div className="bg-slate-900/40 border border-white/5 p-8 rounded-[32px] space-y-4 shadow-xl">
                  <div className="flex items-center gap-3">
                    <Server className="w-5.5 h-5.5 text-blue-400" />
                    <h4 className="font-bold text-sm text-white font-mono uppercase">Безопасное Проксирование API</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                    Ключ Google Gemini API полностью защищен на сервере GCP Cloud Run и никогда не пересылается на клиентское устройство, что минимизирует риски утечек и манипуляций.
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
                <span className="text-[10px] uppercase font-mono text-cyan-400 tracking-widest px-3 py-0.5 bg-cyan-950/50 border border-cyan-500/20 rounded-full">TEAM CREDENTIALS</span>
                <h3 className="text-3xl font-extrabold text-white tracking-tight font-mono uppercase">Наша Команда</h3>
                <p className="text-xs sm:text-sm text-slate-400 font-semibold">Архитекторы, разработчики и эксперты, создающие будущее интерактивного туризма в Узбекистане.</p>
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
                            <p className="text-[9px] uppercase font-mono font-bold text-slate-400 tracking-wider mt-1">{member.role}</p>
                          </div>

                          {(member.activeBadge || member.id === "elxan_aliev") && (
                            <div className="inline-flex items-center space-x-1 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] text-slate-400 font-mono">
                              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping shrink-0" />
                              <span>{member.activeBadge || "Software Craftsman"}</span>
                            </div>
                          )}
                        </div>

                        {/* biography and expertise segment */}
                        <div className="space-y-4">
                          <div className="space-y-2 text-center">
                            <span className="text-[10px] uppercase font-mono text-cyan-400 tracking-widest block font-black">
                              {member.titleSpecialty || member.role.toUpperCase()}
                            </span>
                            <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                              {member.bio || "Эксперт в сфере туризма и сервиса, содействующий развитию интеллектуальной платформы TouristX в Узбекистане."}
                            </p>
                          </div>

                          {member.quote && (
                            <div className="bg-slate-950/60 border border-white/5 p-4 rounded-xl relative">
                              <p className="text-[11px] italic text-slate-300 leading-relaxed font-semibold">
                                &ldquo;{member.quote}&rdquo;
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
      <footer className="w-full bg-[#02050E] border-t border-white/5 mt-auto">
        <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
          
          <div className="bg-[#050C1E] border border-blue-500/10 text-white p-6 sm:p-10 rounded-[32px] flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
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

          <div className="text-center text-[10px] text-slate-500 font-mono tracking-wider pt-4">
            {t.footerCredits}
          </div>

        </div>
      </footer>

    </div>
  );
}
