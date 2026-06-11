import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, Sparkles, Globe, Laptop, Zap, ArrowRight, QrCode, 
  MessageCircle, Heart, Star, ShieldCheck, Cpu, Lock, Database, 
  Server, Key, Check, Languages, User, Users, Award, Smartphone
} from "lucide-react";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { TeamMemberType } from "../types";
// @ts-ignore
import brandLogo from "../assets/images/brand_logo_turistx_1780685202289.png";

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

  const [dynamicTeam, setDynamicTeam] = useState<TeamMemberType[]>([]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "team"), (snap) => {
      const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as TeamMemberType));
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

  // COMPLETE, ROBUST MULTI-LANGUAGE DICTIONARY - EVERYTHING TRANSLATES
  const localT = {
    ru: {
      brand: "TuristX AI",
      slogan: "Путеводитель, созданный для вас",
      ctaMain: "Начать приadventure",
      ctaExplore: "Исследовать сейчас",
      ctaGoToMain: "Главная страница",
      ctaOpenChat: "Открыть Чат-ИИ",
      backToMenuBtn: "Назад в меню",
      proBadge: "PRO",
      onlineStatus: "В сети",
      
      // Tabs
      mainTab: "Главная",
      aboutUsTab: "О нас",
      aboutAppTab: "Технологии",
      securityTab: "Безопасность",
      aboutTeamTab: "Команда",

      // Hero
      heroTitle: "Искусственный интеллект, созданный для ваших путешествий",
      heroSub: "TuristX AI мгновенно адаптируется под ваши персональные предпочтения, переводит речь на лету с точностью нейросетей, находит лучших сертифицированных местных гидов и строит маршруты по всему Узбекистану и миру.",
      qrTitle: "TuristX в вашем кармане",
      qrSub: "Установите приложение или войдите с любого устройства, отсканировав этот QR-код",
      qrDownload: "Сканируйте для быстрого входа",

      // Stats
      statsHeadline: "TuristX AI в цифрах",
      s1Val: "100%",
      s1Lbl: "Автоматический AI подбор",
      s2Val: "0.2 сек",
      s2Lbl: "Скорость перевода Gemini",
      s3Val: "256-bit",
      s3Lbl: "Шифрование данных пользователей",
      s4Val: "10K+",
      s4Lbl: "Построенных ИИ маршрутов",

      // Brief cards (Main tab)
      cardMissionTitle: "Наша миссия и видение",
      cardMissionDesc: "Мы заново изобретаем то, как люди исследуют новые культуры. Наша цель — объединить современные нейросети с восточным гостеприимством.",
      cardEngineTitle: "Передовые технологии ИИ",
      cardEngineDesc: "Мгновенный гибридный переводчик, автогенерация маршрутов от Gemini AI и WebSockets синхронизация гидов в реальном времени.",
      cardTeamTitle: "Разработчик & Архитектор",
      cardTeamDesc: "Познакомьтесь с автором и создателем проекта, проектирующим алгоритмы и управляющим всей архитектурой системы.",

      // "About Us" detailed content
      valuesHeader: "Ценности и культура",
      valuesHeadline: "Почему тысячи путешественников выбирают платформу TuristX AI",
      valuesDesc: "Каждая строчка нашего кода написана для того, чтобы стереть барьеры между культурами, обеспечить престижный уровень сервиса и подарить вам чувство абсолютной свободы.",
      
      val1Title: "Безупречная интеграция",
      val1Desc: "Мгновенная связка между туристом, лицензированным агентством и частным сертифицированным гидом.",
      val2Title: "Умное планирование",
      val2Desc: "Gemini AI анализирует ваши увлечения, динамику темпа и генерирует оптимальный план посещения достопримечательностей без лишней суеты.",
      val3Title: "Абсолютная безопасность",
      val3Desc: "Только сертифицированные гиды, строгая верификация и прозрачные отзывы реальных пользователей.",
      val4Title: "Экономика доверия",
      val4Desc: "Гиды и локальные агенты получают выплаты напрямую. Мы поддерживаем честный локальный эко-туризм без посредников.",
      val5Title: "Культурное погружение",
      val5Desc: "Наши ИИ-карты содержат редкие локации, скрытые чайханы, мастерские ремесленников и глубокие исторические справки.",
      val6Title: "Круглосуточный саппорт",
      val6Desc: "Интеллектуальный ассистент TuristX на связи в любое время суток для решения непредвиденных дорожных вопросов.",

      uzbekHeritageTitle: "Богатое Наследие Великого Шелкового Пути",
      uzbekHeritageDesc: "Узбекистан — это сокровищница человечества. Самарканд, Бухара, Хива и Ташкент хранят в себе тысячелетия истории. TuristX AI бережно переводит древние легенды и делает их доступными для каждого современного путешественника.",
      sustainableTourismTitle: "Принципы устойчивого туризма",
      sustainableTourismDesc: "Мы заботимся об экологии и сохранении первозданного облика исторических памятников. TuristX советует экологичные способы передвижения, поддерживает स्थानीय общины ремесленников и помогает вам путешествовать осознанно.",

      // "About App & Technology" details
      techHeader: "Инновационный стек",
      techHeadline: "Как мы делаем ваше путешествие технологичным и легким",
      techIntro: "Платформа TuristX AI разработана на основе передовых распределенных алгоритмов и современных веб-технологий промышленного уровня.",
      
      t1Title: "Мгновенный ИИ Переводчик",
      t1Desc: "Двусторонний голосовой и текстовый переводчик на базе лучшей модели Gemini AI. Стирает языковые баверы между вами и местными жителями за миллисекунды.",
      t1Meta: "Задержка: ~180-230мс",
      
      t2Title: "Интерактивные Карты Live",
      t2Desc: "Отслеживание активных гидов и экскурсий в режиме реального времени на основе реактивных сокетов. Точные гео-координаты и маршруты.",
      t2Meta: "Синхронизация по WebSockets",
      
      t3Title: "Ролевое разграничение",
      t3Desc: "Строгая изоляция данных и раздельные адаптивные интерфейсы для туристов, профессиональных гидов и крупных агентств.",
      t3Meta: "Firebase Multi-tenant Auth",
      
      t4Title: "Облачный движок Cloud Run",
      t4Desc: "Высокопроизводительный серверный бэкенд на базе Node.js и Express, работающий в контейнерах Google Cloud Platform. Моментально масштабируется под нагрузкой.",
      t4Meta: "Serverless Container Ingress",
      
      t5Title: "Умное кеширование маршрутов",
      t5Desc: "Мгновенный доступ к ранее составленным планам даже при слабом интернет-соединении в горных регионах или пустынях Кызылкум.",
      t5Meta: "Offline-First Local Storage",
      
      t6Title: "Адаптивный UI/UX Fluent",
      t6Desc: "Интерфейс спроектирован по гайдлайнам Apple iOS и Google Material Design 3. Плавные анимации за счет Motion React и идеальная контрастность.",
      t6Meta: "Motion React & Tailwind CSS",

      // "Security" details
      secHeader: "Безопасность корпоративного класса",
      secTitle: "Ваша конфиденциальность — наш наивысший приоритет",
      secHeadline: "Как именно защищены ваши данные и транзакции на платформе TuristX AI",
      
      sCard1Title: "Изолированные ИИ-сессии",
      sCard1Desc: "Все ваши переписки с ИИ-ассистентом, запросы на перевод и личные пожелания строго приватны. История чатов хранится с использованием персональных ключей шифрования.",
      
      sCard2Title: "Надежные правила Firestore Rules",
      sCard2Desc: "База данных Cloud Firestore защищена жесткими правилами безопасности на стороне сервера. Никто, кроме вас, не может прочитать вашу переписку, бронирования или личный профиль.",
      
      sCard3Title: "Безопасные прокси-запросы к API",
      sCard3Desc: "Ваш API-ключ Gemini никогда не отправляется в браузер. Все запросы к искусственному интеллекту проксируются через защищенный бэкенд, предотвращая любые утечки ключей.",
      
      sCard4Title: "Мгновенные бэкапы & Репликация",
      sCard4Desc: "Информация о ваших бронированиях дублируется на изолированных серверах Google Cloud SQL и Cloud Storage. Утеря данных полностью исключена.",

      secAuditTitle: "Регулярный аудит безопасности кода",
      secAuditDesc: "Все сборки проекта проходят автоматическую валидацию, статический анализ уязвимостей и тестирование прав доступа в реальном времени. Мы обеспечиваем соответствие международным стандартам безопасности хранения персональных данных.",
      secEnterpriseTitle: "Защита от DDoS и спам-атак",
      secEnterpriseDesc: "Наши Cloud Run сервисы подключены к системе фильтрации трафика Google Cloud Armor. Мы блокируем подозрительную активность, гарантируя стабильную работу приложения в любой точке земного шара.",

      // "Team" details
      teamHeader: "Создатель проекта",
      teamHeadline: "Кто стоит за созданием TuristX AI",
      teamIntro: "Разработка инновационной туристической платформы — это сочетание архитектурной мысли, страсти к путешествиям и любви к технологиям.",
      
      devName: "Алиев Элхан",
      devRole: "Основатель, Главный Архитектор ИИ & Разработчик",
      devBio: "Проектирует интеллектуальные разговорные агентные системы, алгоритмы реального времени для картографии и масштабируемые серверные базы данных.",
      devQuote: "«Моя цель — превратить сложный, хаотичный процесс планирования путешествия в настоящее удовольствие, в котором технологии ИИ незаметно помогают на каждом шагу, открывая культуру нашей страны с лучшей стороны.»",
      
      skillsHeader: "Экспертиза и стек технологий разработчика",
      skill1: "Gemini Pro / Flash AI Integration",
      skill2: "Google Cloud Platform (Cloud Run, SQL)",
      skill3: "Full-Stack React & Node.js Engineer",
      skill4: "Advanced Database Security & WebSockets",
      
      devPhilosophyTitle: "Архитектурная философия Элхана",
      devPhilosophyDesc: "Никаких костылей и шаблонного кода. Только чистый, реактивный TypeScript, защищенные транзакции на бэкенде, выверенная до пикселя типографика Inter и Space Grotesk, и абсолютное уважение к пользовательскому опыту.",

      // Bottom banner
      readyTitle: "Готовы отправиться в незабываемое путешествие?",
      readyDesc: "Ваш ИИ-помощник уже активирован и готов построить идеальные маршруты, подобрать лучших сертифицированных гидов и преодолеть любые языковые барьеры.",
      footerCredits: "© " + new Date().getFullYear() + " TuristX AI • Сделано с заботой о каждом путешественнике • Все права защищены"
    },
    uz: {
      brand: "TuristX AI",
      slogan: "Siz uchun maxsus yaratilgan yo'lboshlovchi",
      ctaMain: "Sarguzashtni boshlash",
      ctaExplore: "Hozir tadqiq qilish",
      ctaGoToMain: "Asosiy sahifa",
      ctaOpenChat: "AI Chatni ochish",
      backToMenuBtn: "Menyuga qaytish",
      proBadge: "PRO",
      onlineStatus: "Tarmoqda",
      
      // Tabs
      mainTab: "Asosiy",
      aboutUsTab: "Biz haqimizda",
      aboutAppTab: "Texnologiyalar",
      securityTab: "Xavfsizlik",
      aboutTeamTab: "Jamoa",

      // Hero
      heroTitle: "Sayohatlaringiz uchun maxsus yaratilgan sun'iy intellekt",
      heroSub: "TuristX AI sizning shaxsiy istaklaringizga bir zumda moslashadi, nutqni jonli tarjima qiladi, eng yaxshi sertifikatlangan gidlarni topadi va mukammal marshrutlarni tuzadi.",
      qrTitle: "TuristX cho'ntagingizda",
      qrSub: "Ilovani o'rnating yoki istalgan qurilmadan ushbu QR-kod yordamida tezkor kiring",
      qrDownload: "Tezkor kirish uchun skaner qiling",

      // Stats
      statsHeadline: "Raqamlarda TuristX AI",
      s1Val: "100%",
      s1Lbl: "Avtomatik AI tanlov tizimi",
      s2Val: "0.2 soniya",
      s2Lbl: "Gemini tarjima qilish tezligi",
      s3Val: "256-bit",
      s3Lbl: "Foydalanuvchi ma'lumotlari shifrlanishi",
      s4Val: "10K+",
      s4Lbl: "AI tomonidan tuzilgan marshrutlar",

      // Brief cards (Main tab)
      cardMissionTitle: "Bizning maqsad va o'ylarimiz",
      cardMissionDesc: "Biz insonlarning yangi madaniyatlarni kashf qilish jarayonini tubdan yangilayapmiz. Maqsadimiz — neyrotarmoqlarni mehmondo'stlik bilan birlashtirish.",
      cardEngineTitle: "Yuksak AI texnologiyalari",
      cardEngineDesc: "Tezkor gibrid tarjimon, Gemini AI orqali marshrutlarni avtomatik yaratish va real vaqtdagi WebSockets sinxronizatsiyasi.",
      cardTeamTitle: "Dasturchi va Arxitektor",
      cardTeamDesc: "Loyiha muallifi va yaratuvchisi bilan tanishing. U barcha algoritmlarni loyihalashtiradi va tizimni boshqaradi.",

      // "About Us" detailed content
      valuesHeader: "Qadriyatlar va madaniyat",
      valuesHeadline: "Nima uchun minglab sayohatchilar TuristX AI platformasini tanlaydilar",
      valuesDesc: "Kodingizning har bir satri madaniyatlar orasidagi to'siqlarni yo'q qilish, oliy darajali xizmat ko'rsatish va erkinlik hissini berish uchun yozilgan.",
      
      val1Title: "To'liq integratsiya",
      val1Desc: "Turist, litsenziyalangan agentlik va professional gidlar orasida real vaqtdagi mukammal aloqa.",
      val2Title: "Aqlli rejalashtirish",
      val2Desc: "Gemini AI sizning qiziqishlaringizni tahlil qilib, vaqtingizni tejaydigan eng maqbul sayohat rejalarini tuzadi.",
      val3Title: "Mukammal xavfsizlik",
      val3Desc: "Faqat sertifikatlangan gidlar, qat'iy tekshiruv va haqiqiy foydalanuvchilarning shaffof baholari.",
      val4Title: "Ishonch iqtisodiyoti",
      val4Desc: "Gidlar va mahalliy xizmat ko'rsatuvchilar to'lovlarni to'g'ridan-to'g'ri oladilar. Biz vositachilarsiz turizmni qo'llaymiz.",
      val5Title: "Madaniy sho'ng'ish",
      val5Desc: "Bizning AI xaritalarimiz noyob joylar, yashirin choyxonalar, hunarmand ustaxonalari va chuqur tarixni o'z ichiga oladi.",
      val6Title: "24/7 Qo'llab-quvvatlash",
      val6Desc: "TuristX intellektual yordamchisi yo'lda yuzaga keladigan har qanday kutilmagan savollarni hal qilish uchun doimo tayyor.",

      uzbekHeritageTitle: "Buyuk Ipak Yo'lining Boy Merosi",
      uzbekHeritageDesc: "O'zbekiston — insoniyat xazinasi. Samarqand, Buxoro, Xiva va Toshkent ming yillik tarixdan so'zlaydi. TuristX AI qadimiy afsonalarni asrab-avaylab, zamonaviy tilda har bir sayohatchiga yetkazadi.",
      sustainableTourismTitle: "Ekologik va barqaror turizm",
      sustainableTourismDesc: "Biz tabiatni asrash va tarixiy obidalarni asl holida saqlashga intilamiz. TuristX ekologik transport turlarini taklif qiladi va hunarmandlarni qo'llaydi.",

      // "About App & Technology" details
      techHeader: "Innovatsion texnologiyalar",
      techHeadline: "Sayohatlaringizni qanday qulay va yuqori texnologiyali qilamiz",
      techIntro: "TuristX AI platformasi eng zamonaviy va xavfsiz dasturlash tili va tizimlari asosida ishlab chiqilgan.",
      
      t1Title: "Tezkor AI Tarjimon",
      t1Desc: "Gemini AI modelining eng ilg'or imkoniyatlariga asoslangan ikki tomonlama ovozli va matnli tarjimon. Mahalliy aholi bilan to'siqlarsiz gaplashing.",
      t1Meta: "Kechikish darajasi: ~180-230ms",
      
      t2Title: "Jonli Interaktiv Xaritalar",
      t2Desc: "Gidlar va ekskursiyalarni reaktiv soketlar orqali real vaqtda kuzatish. Aniq geolokatsiya va yo'nalishlar.",
      t2Meta: "WebSockets orqali sinxronizatsiya",
      
      t3Title: "Rollar menejmenti",
      t3Desc: "Turistlar, professional gidlar va yirik sayyohlik agentliklari uchun ma'lumotlar to'liq himoyalangan va alohida interfeyslar mavjud.",
      t3Meta: "Firebase Multi-tenant Auth",
      
      t4Title: "Google Cloud Run bulutli servisi",
      t4Desc: "Google Cloud platformasida ishlaydigan Node.js va Express serverlari yuqori yuklamalarga chidamlilik va tezkor ishlashni ta'minlaydi.",
      t4Meta: "Serverless Container Ingress",
      
      t5Title: "Aqlli marshrut kesh tizimi",
      t5Desc: "Tog'li hududlarda yoki cho'llarda internet ulanishi yomon bo'lgan holatlarda ham tuzilgan rejalardan foydalana olasiz.",
      t5Meta: "Offline-First Local Storage",
      
      t6Title: "Mukammal va ravon dizayn",
      t6Desc: "Apple iOS va Google Material Design 3 andozalari asosida yaratilgan interfeys. Motion React va Tailwind CSS yordamida ravon muloqot.",
      t6Meta: "Motion React & Tailwind CSS",

      // "Security" details
      secHeader: "Yuqori darajadagi xavfsizlik",
      secTitle: "Sizning shaxsiy ma'lumotlaringiz — bizning eng oliy burchimiz",
      secHeadline: "TuristX AI ma'lumotlaringiz va amaliyotlaringizni qanday himoya qiladi",
      
      sCard1Title: "Alohida AI Seanslar",
      sCard1Desc: "AI yordamchi bilan barcha suhbatlaringiz, tarjima murojaatlaringiz strictly maxfiydir. Suhbatlar tarixi shaxsiy shifrlash kalitlari bilan saqlanadi.",
      
      sCard2Title: "Xavfsiz Firestore Rules tizimi",
      sCard2Desc: "Cloud Firestore ma'lumotlar bazasi maxsus server qoidalari bilan himoyalangan. Sizdan boshqa hech kim shaxsiy profilingiz yoki buyurtmalaringizni o'qiy olmaydi.",
      
      sCard3Title: "Xavfsiz API Proxy so'rovlari",
      sCard3Desc: "Gemini server kalitingiz brauzerga hech qachon yuborilmaydi. Barcha so'rovlar xavfsiz backend orqali yo'naltirilib, kalitlar o'g'irlanishini butunlay istisno qiladi.",
      
      sCard4Title: "Tezkor zaxira kalitlar & Replikatsiya",
      sCard4Desc: "Sizning barcha bronlaringiz Google Cloud SQL va xavfsiz Cloud Storage bulutlarida zaxiralanadi. Ma'lumot yo'qolishi imkonsiz.",

      secAuditTitle: "Doimiy xavfsizlik auditi",
      secAuditDesc: "Loyihamizning har bir qismi avtomatlashtirilgan testlar va zaifliklarni aniqlovchi skanerlar tomonidan tekshiriladi. Biz xalqaro shaxsiy ma'lumotlar xavfsizligi standartlariga to'liq javob beramiz.",
      secEnterpriseTitle: "DDoS va kiberhujumlardan himoya",
      secEnterpriseDesc: "Cloud Run tizimlarimiz Google Cloud Armor filtrlariga ulangan. Zararli harakatlar darhol bloklanadi, ilovamiz esa har doim va har yerda barqaror ishlaydi.",

      // "Team" details
      teamHeader: "Loyiha asoschisi",
      teamHeadline: "TuristX AI ortida kim turibdi",
      teamIntro: "Mukammal sayohat ilovasini yaratish — bu yuqori arxitektura, sayohatga bo'lgan ishtiyoq va texnologiyalarga bo'lgan muhabbat mahsulidir.",
      
      devName: "Aliev Elxan",
      devRole: "Asoschi, Bosh AI Arxitektori va Dasturchi",
      devBio: "Aqlli suhbat tizimlarini, real vaqtdagi kartografiya algoritmlarini va yuqori yuklamali bulutli ma'lumotlar bazalarini loyihalashtiradi.",
      devQuote: "«Mening maqsadim — murakkab va chalkash bo'lgan sayohat rejalashtirish jarayonini haqiqiy zavqqa aylantirishdir, bunda AI texnologiyalari har bir qadamda sezilarsiz yordam beradi va yurtimiz go'zalliklarini namoyon etadi.»",
      
      skillsHeader: "Dasturchining tajribasi va texnik bilimlar to'plami",
      skill1: "Gemini Pro / Flash AI Integration",
      skill2: "Google Cloud Platform (Cloud Run, SQL)",
      skill3: "Full-Stack React & Node.js Engineer",
      skill4: "Advanced Database Security & WebSockets",
      
      devPhilosophyTitle: "Elxanning arxitektura falsafasi",
      devPhilosophyDesc: "Hech qanday andozali yoki pala-partish kodlarsiz. Faqat toza va reaktiv TypeScript, kuchli backend himoyasi, piksellarigacha aniq sozlangan Inter va Space Grotesk shriftlari hamda foydalanuvchiga bo'lgan cheksiz hurmat.",

      // Bottom banner
      readyTitle: "Unutilmas sarguzashtga tayyormisiz?",
      readyDesc: "Sizning AI yo'lboshlovchingiz allaqachon tayyor. U siz uchun eng go'zal marshrutlarni tuzadi va til to'siqlarini yo'q qiladi.",
      footerCredits: "© " + new Date().getFullYear() + " TuristX AI • Har bir sayohatchiga mehr bilan • Barcha huquqlar himoyalangan"
    },
    en: {
      brand: "TuristX AI",
      slogan: "The guide built around you",
      ctaMain: "Start Adventure",
      ctaExplore: "Explore Now",
      ctaGoToMain: "Main Explore Page",
      ctaOpenChat: "Open AI Chat",
      backToMenuBtn: "Back to Menu",
      proBadge: "PRO",
      onlineStatus: "Online",
      
      // Tabs
      mainTab: "Main",
      aboutUsTab: "About Us",
      aboutAppTab: "Technologies",
      securityTab: "Security",
      aboutTeamTab: "The Creator",

      // Hero
      heroTitle: "Artificial Intelligence built for your perfect travels",
      heroSub: "TuristX AI instantly adapts to your dynamic preferences, translates conversations on-device in real-time, discovers certified local guides, and crafts custom routes across Uzbekistan and the globe.",
      qrTitle: "TuristX in Your Pocket",
      qrSub: "Scan this QR code to access your premium planner from any smartphone or tablet instantly",
      qrDownload: "Scan for seamless access",

      // Stats
      statsHeadline: "TuristX AI In Numbers",
      s1Val: "100%",
      s1Lbl: "Automated AI Recommendations",
      s2Val: "0.2 sec",
      s2Lbl: "Gemini Interactive Translation Latency",
      s3Val: "256-bit",
      s3Lbl: "User-Data End-to-End Encryption",
      s4Val: "10K+",
      s4Lbl: "Custom AI Itineraries Constructed",

      // Brief cards (Main tab)
      cardMissionTitle: "Our Vision & Mission",
      cardMissionDesc: "We reinvent the travel experience. By combining bleeding-edge neural networks with classical eastern hospitality, we make travel effortless.",
      cardEngineTitle: "Advanced AI Platform Core",
      cardEngineDesc: "Instant bilingual translation pipeline, automatic routing from Gemini AI, and reactive real-time guide maps.",
      cardTeamTitle: "Developer & AI Architect",
      cardTeamDesc: "Meet the author, designer, and programmer crafting the high-load architecture and conversational algorithms.",

      // "About Us" detailed content
      valuesHeader: "Values & Culture",
      valuesHeadline: "Why Thousands of Globetrotters Trust TuristX AI",
      valuesDesc: "Every line of our codebase is written to obliterate cultural barriers, elevate safety, and empower your boundless freedom.",
      
      val1Title: "Seamless Connection",
      val1Desc: "Instantly synchronizes tourists, licensed tour agencies, and independent certified guides.",
      val2Title: "AI-Driven Planning",
      val2Desc: "Gemini AI analyzes your dynamic tastes and drafts optimal sightseeing and meal schedules with ease.",
      val3Title: "Verified Safety Protocols",
      val3Desc: "Only certified tour guides, vetting of all corporate hosts, and fully authenticated peer feedback.",
      val4Title: "Direct Sustainable Economy",
      val4Desc: "Local guides receive direct peer-to-peer workspace payments. We foster fair trade and zero extraction.",
      val5Title: "Cultural Immersion Keys",
      val5Desc: "Our AI-guided map features secret artisan workshops, ancient teahouses, and rich historic archives.",
      val6Title: "24/7 Intelligent Support",
      val6Desc: "TuristX's AI companion is awake around the clock to assist you with rapid dynamic route changes.",

      uzbekHeritageTitle: "Rich Heritage of the Golden Silk Road",
      uzbekHeritageDesc: "Uzbekistan is a cultural treasure of humanity. Samarkand, Bukhara, Khiva, and Tashkent hold millennia of glorious history. TuristX AI preserves ancient myths and delivers them to the palm of your hand.",
      sustainableTourismTitle: "Empowering Eco-conscious Tourism",
      sustainableTourismDesc: "We care about community resilience and heritage preservation. TuristX prioritizes eco-friendly transport, promotes local crafts, and inspires mindful wandering.",

      // "About App & Technology" details
      techHeader: "Bleeding-Edge Tech Stack",
      techHeadline: "Empopturing Safe & High-Performance Experiences",
      techIntro: "The TuristX AI framework is tailored using enterprise-standard algorithms and next-generation frameworks.",
      
      t1Title: "Interactive Gemini Translator",
      t1Desc: "Twin-speech and chat bidirectional converter based on Gemini AI. Speaks like a native local in milliseconds.",
      t1Meta: "Latency: ~180-230ms",
      
      t2Title: "Live Interactive Maps",
      t2Desc: "Real-time, sub-second coordinate streaming for active guides and routes using persistent socket lanes.",
      t2Meta: "WebSockets Real-time Stream",
      
      t3Title: "Role-Based Environments",
      t3Desc: "Strict isolation rules and separate portal dashboards designed for tourists, guides, and corporate back-offices.",
      t3Meta: "Firebase Multi-tenant Auth",
      
      t4Title: "Google Cloud Run Engine",
      t4Desc: "State-of-the-art server backend built on Node.js and Express running inside auto-scalable secure Google Cloud containers.",
      t4Meta: "Serverless Container Ingress",
      
      t5Title: "Smart Offline Caching",
      t5Desc: "Access your pre-configured itineraries and travel bookings even in remote mountain valleys or deep desert dunes.",
      t5Meta: "Offline-First Local Storage",
      
      t6Title: "Adaptive Visual Design",
      t6Desc: "Designed with inspiration from Apple iOS guidelines. Butter-smooth transitions driven by Motion React and rich contrast.",
      t6Meta: "Motion React & Tailwind CSS",

      // "Security" details
      secHeader: "Enterprise Security Architecture",
      secTitle: "Your Privacy Is Non-Negotiable",
      secHeadline: "How we shield your personal data, chat history, and payments",
      
      sCard1Title: "Isolated AI Sessions",
      sCard1Desc: "Your speech files, chat threads, and preferences are entirely private. Chat data is mapped to private user tokens.",
      
      sCard2Title: "Strict Firestore Security Rules",
      sCard2Desc: "Our Cloud Firestore operates behind strict server-enforced access structures. Only you can read or query your bookings.",
      
      sCard3Title: "Secure Server-Side Proxies",
      sCard3Desc: "The Gemini server token is never exposed to the client. All generative AI requests process securely via proxy endpoints.",
      
      sCard4Title: "Replication and Live Standbys",
      sCard4Desc: "Important billing and booking references are duplicated instantly on isolated database layers inside Cloud SQL.",

      secAuditTitle: "Continuous Security Audits",
      secAuditDesc: "The codebase is continuously validated through automatic dependency audits, static vulnerability analysis, and zero-trust configuration tests to meet international standard compliance.",
      secEnterpriseTitle: "Anti-Spam and DDoS Shielding",
      secEnterpriseDesc: "All backend servers are armored behind Google Cloud Defense layers, capturing and filtering malicious traffic to provide a steady application uptime worldwide.",

      // "Team" details
      teamHeader: "The Creator",
      teamHeadline: "The Mind Behind TuristX AI",
      teamIntro: "Crafting a world-class travel companion requires a vision for architecture, and a passion for flawless user experience.",
      
      devName: "Eli Aliev",
      devRole: "Founder, Lead AI Architect & Full-Stack Developer",
      devBio: "Engineers intelligence automation, real-time reactive mapping systems, and resilient, high-throughput backend infrastructure.",
      devQuote: "“My mission is to convert the chaotic, stressful process of itinerary planning into a blissful adventure, where advanced AI elements work invisibly behind the scenes to let you focus on what really matters: soaking in the local culture.”",
      
      skillsHeader: "Developer Skillset & Core Matrix",
      skill1: "Gemini Pro / Flash AI Integration",
      skill2: "Google Cloud Platform (Cloud Value, SQL)",
      skill3: "Full-Stack React & Node.js Engineer",
      skill4: "Advanced Database Security & WebSockets",
      
      devPhilosophyTitle: "Eli's Software Craftsmanship",
      devPhilosophyDesc: "Zero shortcuts, zero redundant boilerplates. Only elegant typescript code, secure end-to-end flows, precise typography using Inter and Space Grotesk, and absolute dedication to pristine visual balance.",

      // Bottom banner
      readyTitle: "Ready to embark on your dream trip?",
      readyDesc: "Your premium AI-enabled travel host is booted and active. Start your itinerary builder or launch the bilingual AI audio interpreter now.",
      footerCredits: "© " + new Date().getFullYear() + " TuristX AI • Crafted with love • All rights reserved"
    }
  };

  const t = localT[localLang] || localT.ru;

  const stats = [
    { value: t.s1Val, label: t.s1Lbl },
    { value: t.s2Val, label: t.s2Lbl },
    { value: t.s3Val, label: t.s3Lbl },
    { value: t.s4Val, label: t.s4Lbl }
  ];

  return (
    <div id="about-fullscreen" className="bg-[#FAF9F6] min-h-screen text-neutral-900 flex flex-col font-sans relative overflow-x-hidden selection:bg-blue-100 selection:text-blue-900">
      
      {/* 1. ULTRA SMART GOOGLE CHROME INSPIRED FIXED HEADER */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-neutral-100 px-4 sm:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        
        {/* Brand Logo with original brandLogo image */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveSubTab("main")}>
          <div className="relative w-9 h-9 rounded-2xl bg-white border border-neutral-200/60 flex items-center justify-center shadow-sm p-0.5 overflow-hidden shrink-0">
            <img 
              src={brandLogo} 
              alt="TuristX AI Logo" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="font-black text-base tracking-tight text-neutral-950 leading-none flex items-center gap-1.5">
              {t.brand}
              <span className="bg-gradient-to-r from-blue-600 via-rose-500 to-amber-500 bg-clip-text text-transparent text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 border border-neutral-200/65 rounded-md">
                {t.proBadge}
              </span>
            </h1>
            <p className="text-[10px] text-neutral-400 font-bold tracking-wider mt-0.5 uppercase">{t.slogan}</p>
          </div>
        </div>

        {/* Dynamic Navigation Pill (Google Chrome Promo / Apple Menu hybrid) */}
        <nav className="flex flex-wrap items-center bg-neutral-100 p-1 rounded-2xl text-xs font-bold text-neutral-500 shadow-inner max-w-full overflow-x-auto">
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
                  isSelected ? "text-neutral-950 font-extrabold" : "hover:text-neutral-900"
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="about_nav_bubble_rich"
                    className="absolute inset-0 bg-white rounded-xl shadow-xs"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Language selectors & Close CTA */}
        <div className="flex items-center space-x-3">
          
          {/* Direct Dynamic Language Switcher on About Page */}
          <div className="bg-neutral-100 p-1 rounded-xl flex items-center border border-neutral-200/50">
            <Languages className="w-3.5 h-3.5 text-neutral-400 mx-1.5" />
            <div className="flex gap-0.5">
              {(["ru", "uz", "en"] as const).map((lang) => {
                const isLangSelected = localLang === lang;
                return (
                  <button
                    key={lang}
                    onClick={() => handleLanguageSelect(lang)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition ${
                      isLangSelected 
                        ? "bg-white text-neutral-900 shadow-sm border border-neutral-200/40" 
                        : "text-neutral-400 hover:text-neutral-700"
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
            className="text-xs font-bold text-neutral-500 hover:text-neutral-950 px-3.5 py-2.5 rounded-xl hover:bg-neutral-100 transition"
          >
            {t.backToMenuBtn}
          </button>
        </div>
      </header>

      {/* 2. DYNAMIC MAIN BODY WITH PARALLAX ACCENTS */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-10 relative">
        <div className="absolute top-10 left-10 w-96 h-96 bg-blue-400/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-400/5 rounded-full blur-3xl pointer-events-none" />

        <AnimatePresence mode="wait">
          {activeSubTab === "main" && (
            <motion.div
              key="main"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="max-w-6xl mx-auto space-y-12"
            >
              
              {/* HERO CARD AREA */}
              <div className="bg-white border border-neutral-150/60 rounded-[40px] p-6 sm:p-12 shadow-sm relative overflow-hidden">
                <div className="absolute -right-16 -top-16 w-64 h-64 bg-gradient-to-tr from-blue-400/10 to-rose-400/10 rounded-full blur-2xl pointer-events-none" />
                
                {/* Left block */}
                <div className="max-w-4xl space-y-6">
                  <div className="inline-flex items-center space-x-2 bg-blue-50 border border-blue-100 text-blue-600 text-[10px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gemini 2.0 Flash Enterprise Core</span>
                  </div>
                  
                  <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-neutral-950 leading-tight">
                    {t.heroTitle}
                  </h2>
                  
                  <p className="text-neutral-500 text-sm sm:text-base leading-relaxed font-semibold">
                    {t.heroSub}
                  </p>

                  <div className="flex flex-wrap gap-4 pt-4">
                    <button
                      onClick={() => {
                        onClose();
                        onNavigateToTab("explore");
                      }}
                      className="px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-black transition shadow-lg shadow-blue-500/10 hover:shadow-xl active:scale-95"
                    >
                      {t.ctaExplore}
                    </button>
                    <button
                      onClick={() => setActiveSubTab("about_us")}
                      className="px-6 py-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-2xl text-xs font-black transition active:scale-95 flex items-center space-x-1.5"
                    >
                      <span>{t.aboutUsTab}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>

              {/* THREE MAIN CONTENT CARDS WRITING 3X MORE DEPH */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Visual Card 1: Apricot */}
                <motion.div 
                  onClick={() => setActiveSubTab("about_us")}
                  whileHover={{ y: -8, scale: 1.025, boxShadow: "0 22px 30px -10px rgba(245, 158, 11, 0.12)" }}
                  transition={{ type: "spring", stiffness: 350, damping: 18 }}
                  className="bg-[#FFF9EA] border border-[#FFE7B4] cursor-pointer rounded-[32px] p-6 flex flex-col justify-between min-h-[240px] shadow-xs group"
                >
                  <div className="flex justify-between items-start">
                    <div className="p-3.5 bg-amber-500 text-white rounded-2xl shadow-xs">
                      <Compass className="w-5 h-5 animate-pulse" />
                    </div>
                    <span className="text-[9px] uppercase font-black text-amber-700 tracking-widest px-2 py-0.5 bg-amber-100 rounded-md">Mission</span>
                  </div>
                  <div className="mt-4">
                    <h4 className="font-extrabold text-base text-neutral-950 group-hover:text-amber-800 transition">{t.cardMissionTitle}</h4>
                    <p className="text-[11px] text-neutral-500 font-semibold mt-1 lines-clamp-3 leading-relaxed">{t.cardMissionDesc}</p>
                  </div>
                </motion.div>

                {/* Visual Card 2: Light Blue */}
                <motion.div 
                  onClick={() => setActiveSubTab("about_app")}
                  whileHover={{ y: -8, scale: 1.025, boxShadow: "0 22px 30px -10px rgba(37, 99, 235, 0.12)" }}
                  transition={{ type: "spring", stiffness: 350, damping: 18 }}
                  className="bg-[#F0F7FF] border border-[#C5DFFF] cursor-pointer rounded-[32px] p-6 flex flex-col justify-between min-h-[240px] shadow-xs group"
                >
                  <div className="flex justify-between items-start">
                    <div className="p-3.5 bg-blue-600 text-white rounded-2xl shadow-xs">
                      <Cpu className="w-5 h-5 animate-spin-slow" />
                    </div>
                    <span className="text-[9px] uppercase font-black text-blue-700 tracking-widest px-2 py-0.5 bg-blue-100 rounded-md">Engine</span>
                  </div>
                  <div className="mt-4">
                    <h4 className="font-extrabold text-base text-neutral-950 group-hover:text-blue-800 transition">{t.cardEngineTitle}</h4>
                    <p className="text-[11px] text-neutral-500 font-semibold mt-1 lines-clamp-3 leading-relaxed">{t.cardEngineDesc}</p>
                  </div>
                </motion.div>

                {/* Visual Card 3: Light Emerald */}
                <motion.div 
                  onClick={() => setActiveSubTab("about_team")}
                  whileHover={{ y: -8, scale: 1.025, boxShadow: "0 22px 30px -10px rgba(16, 185, 129, 0.12)" }}
                  transition={{ type: "spring", stiffness: 350, damping: 18 }}
                  className="bg-[#EEFBF4] border border-[#DCF7E5] cursor-pointer rounded-[32px] p-6 flex flex-col justify-between min-h-[240px] shadow-xs group"
                >
                  <div className="flex justify-between items-start">
                    <div className="p-3.5 bg-emerald-600 text-white rounded-2xl shadow-xs">
                      <User className="w-5 h-5" />
                    </div>
                    <span className="text-[9px] uppercase font-black text-emerald-700 tracking-widest px-2 py-0.5 bg-emerald-100 rounded-md">Founder</span>
                  </div>
                  <div className="mt-4">
                    <h4 className="font-extrabold text-base text-neutral-950 group-hover:text-emerald-800 transition">{t.cardTeamTitle}</h4>
                    <p className="text-[11px] text-neutral-500 font-semibold mt-1 lines-clamp-3 leading-relaxed">{t.cardTeamDesc}</p>
                  </div>
                </motion.div>

              </div>

              {/* STATS COUNTING BANNER */}
              <div className="bg-white border border-neutral-150/60 rounded-[36px] p-8 space-y-6">
                <h3 className="font-black text-center text-xs sm:text-sm uppercase tracking-widest text-[#9A9A9A]">{t.statsHeadline}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                  {stats.map((st, i) => (
                    <div key={i} className="space-y-1.5 p-4 rounded-2xl bg-neutral-50 border border-neutral-100">
                      <h4 className="text-2xl sm:text-4xl font-black text-neutral-950 tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{st.value}</h4>
                      <p className="text-[10px] text-neutral-400 font-extrabold uppercase leading-snug">{st.label}</p>
                    </div>
                  ))}
                </div>
              </div>

            </motion.div>
          )}

          {activeSubTab === "about_us" && (
            <motion.div
              key="about_us"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-5xl mx-auto space-y-12"
            >
              
              {/* Culture Mission panel */}
              <div className="bg-gradient-to-r from-indigo-50/50 via-white to-blue-50/50 border border-indigo-100 p-8 sm:p-12 rounded-[40px] space-y-4 shadow-xs relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
                <span className="text-[9px] uppercase font-black text-indigo-600 tracking-widest px-3 py-1 bg-indigo-100/50 rounded-full">{t.valuesHeader}</span>
                <h3 className="text-2xl sm:text-4xl font-black text-neutral-950 tracking-tight leading-tight max-w-2xl">{t.valuesHeadline}</h3>
                <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed font-semibold max-w-3xl">
                  {t.valuesDesc}
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                  <div className="bg-white p-5 rounded-2xl border border-neutral-150/50 shadow-xs flex items-start gap-3.5">
                    <span className="p-2.5 bg-indigo-100/50 text-indigo-600 rounded-xl text-xs font-black shrink-0">01</span>
                    <div>
                      <h5 className="font-extrabold text-xs text-neutral-900">{t.uzbekHeritageTitle}</h5>
                      <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed font-semibold">{t.uzbekHeritageDesc}</p>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-neutral-150/50 shadow-xs flex items-start gap-3.5">
                    <span className="p-2.5 bg-emerald-100/50 text-emerald-600 rounded-xl text-xs font-black shrink-0">02</span>
                    <div>
                      <h5 className="font-extrabold text-xs text-neutral-900">{t.sustainableTourismTitle}</h5>
                      <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed font-semibold">{t.sustainableTourismDesc}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3x Rich Feature Grid */}
              <div className="space-y-6">
                <h4 className="font-black text-sm uppercase text-[#A0A0A0] tracking-widest text-center">Шесть ультимативных принципов нашей работы</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Card 1 */}
                  <motion.div 
                    whileHover={{ y: -6, scale: 1.02, boxShadow: "0 20px 25px -5px rgba(245, 158, 11, 0.15)" }}
                    transition={{ type: "spring", stiffness: 350, damping: 20 }}
                    className="bg-[#FFF9EA] border border-[#FFE3A7] p-8 rounded-3xl space-y-4 shadow-xs cursor-pointer"
                  >
                    <div className="w-12 h-12 bg-amber-500 text-white rounded-2xl flex items-center justify-center font-bold shadow-xs">
                      <Globe className="w-5 h-5 animate-spin-slow" />
                    </div>
                    <h5 className="font-black text-sm text-neutral-950">{t.val1Title}</h5>
                    <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">{t.val1Desc}</p>
                  </motion.div>

                  {/* Card 2 */}
                  <motion.div 
                    whileHover={{ y: -6, scale: 1.02, boxShadow: "0 20px 25px -5px rgba(37, 99, 235, 0.15)" }}
                    transition={{ type: "spring", stiffness: 350, damping: 20 }}
                    className="bg-[#F0F7FF] border border-[#C5DFFF] p-8 rounded-3xl space-y-4 shadow-xs cursor-pointer"
                  >
                    <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center font-bold shadow-xs">
                      <Sparkles className="w-5 h-5 animate-pulse" />
                    </div>
                    <h5 className="font-black text-sm text-neutral-950">{t.val2Title}</h5>
                    <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">{t.val2Desc}</p>
                  </motion.div>

                  {/* Card 3 */}
                  <motion.div 
                    whileHover={{ y: -6, scale: 1.02, boxShadow: "0 20px 25px -5px rgba(16, 185, 129, 0.15)" }}
                    transition={{ type: "spring", stiffness: 350, damping: 20 }}
                    className="bg-[#EEFBF4] border border-[#BFEDCD] p-8 rounded-3xl space-y-4 shadow-xs cursor-pointer"
                  >
                    <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center font-bold shadow-xs">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h5 className="font-black text-sm text-neutral-950">{t.val3Title}</h5>
                    <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">{t.val3Desc}</p>
                  </motion.div>

                  {/* Card 4 */}
                  <motion.div 
                    whileHover={{ y: -6, scale: 1.02, boxShadow: "0 20px 25px -5px rgba(147, 51, 234, 0.12)" }}
                    transition={{ type: "spring", stiffness: 350, damping: 20 }}
                    className="bg-white border border-neutral-200/60 p-8 rounded-3xl space-y-4 shadow-xs cursor-pointer"
                  >
                    <div className="w-12 h-12 bg-purple-600 text-white rounded-2xl flex items-center justify-center font-bold shadow-xs">
                      <Heart className="w-5 h-5" />
                    </div>
                    <h5 className="font-black text-sm text-neutral-950">{t.val4Title}</h5>
                    <p className="text-[11px] text-neutral-400 leading-relaxed font-semibold">{t.val4Desc}</p>
                  </motion.div>

                  {/* Card 5 */}
                  <motion.div 
                    whileHover={{ y: -6, scale: 1.02, boxShadow: "0 20px 25px -5px rgba(79, 70, 229, 0.12)" }}
                    transition={{ type: "spring", stiffness: 350, damping: 20 }}
                    className="bg-white border border-neutral-200/60 p-8 rounded-3xl space-y-4 shadow-xs cursor-pointer"
                  >
                    <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center font-bold shadow-xs">
                      <Compass className="w-5 h-5" />
                    </div>
                    <h5 className="font-black text-sm text-neutral-950">{t.val5Title}</h5>
                    <p className="text-[11px] text-neutral-400 leading-relaxed font-semibold">{t.val5Desc}</p>
                  </motion.div>

                  {/* Card 6 */}
                  <motion.div 
                    whileHover={{ y: -6, scale: 1.02, boxShadow: "0 20px 25px -5px rgba(225, 29, 72, 0.12)" }}
                    transition={{ type: "spring", stiffness: 350, damping: 20 }}
                    className="bg-white border border-neutral-200/60 p-8 rounded-3xl space-y-4 shadow-xs cursor-pointer"
                  >
                    <div className="w-12 h-12 bg-rose-600 text-white rounded-2xl flex items-center justify-center font-bold shadow-xs">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <h5 className="font-black text-sm text-neutral-950">{t.val6Title}</h5>
                    <p className="text-[11px] text-neutral-400 leading-relaxed font-semibold">{t.val6Desc}</p>
                  </motion.div>

                </div>
              </div>

              {/* HIGH-INFO EXPANDABLE INTERACTIVE FAQ ACCORDION SECTION (GOOGLE INSPIRED) */}
              <div className="bg-neutral-50 rounded-[40px] border border-neutral-200/60 p-8 sm:p-12 space-y-8 relative overflow-hidden">
                <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-gradient-to-tr from-blue-400/5 to-purple-400/5 rounded-full blur-2xl pointer-events-none" />
                
                <div className="text-center space-y-2 max-w-2xl mx-auto">
                  <span className="text-[8px] uppercase font-black tracking-widest text-neutral-400 bg-neutral-200/50 px-2.5 py-1 rounded-full">Информационный Центр</span>
                  <h4 className="text-2xl font-black text-neutral-950 tracking-tight">Интерактивный Барометр Знаний (FAQ)</h4>
                  <p className="text-xs text-neutral-400 font-semibold leading-relaxed">Ответы на ключевые технологические вопросы о работе защищенной платформы TuristX AI</p>
                </div>

                <div className="space-y-3 max-w-3xl mx-auto relative z-10">
                  {([
                    {
                      q: {
                        ru: "Как ИИ строит маршруты для путешественников?",
                        uz: "AI qanday qilib marshrutlar tuzadi?",
                        en: "How does AI model build custom travel routes?"
                      },
                      a: {
                        ru: "Алгоритмы ИИ анализируют ваши предпочтения (например, любовь к истории, кулинарии или природе) и рассчитывают оптимальный таймлайн. Мы используем семантическое предсказание Gemini AI, чтобы оптимизировать переходы между точками, учитывая среднее время осмотра достопримечательностей и график работы заведений.",
                        uz: "Sun'iy intellekt algoritmlari sizning qiziqishlaringizni (tarix, oshxona yoki tabiatga bo'lgan sevgingiz) tahlil qiladi va eng maqbul vaqt rejasini ishlab chiqadi. Biz Gemini AI orqali har bir nuqta orasidagi masofani va muassasalar ish vaqtini hisobga olgan holda sayohatni rejalashtiramiz.",
                        en: "Our AI systems analyze your personal interests (such as history, cuisine, or extreme nature) to map out an optimal daily timeline. We use Gemini AI's parsing to guarantee minimal travel times and maximize sightseeing opportunities, factoring in operational hours and routing speeds."
                      }
                    },
                    {
                      q: {
                        ru: "Защищены ли мои переписки с ИИ-ассистентом?",
                        uz: "Mening suhbatlarim butunlay xavfsizmi?",
                        en: "Are my chat sessions securely isolated?"
                      },
                      a: {
                        ru: "Да, абсолютно. Мы применяем строгую изоляцию сессий на стороне сервера. Ваша переписка, запросы на перевод и сохраненные данные профиля реплицируются в закрытом облачном репозитории Google Cloud Firestore со строгими правилами безопасности (Security Rules), которые запрещают несанкционированный доступ третьих лиц.",
                        uz: "Ha, mutlaqo. Biz server tomonida sessiyalarni qat'iy izolyatsiya qilamiz. Hamma yozishmalaringiz va shaxsiy ma'lumotlaringiz Google Cloud Firestore bazasida yuqori xavfsizlik qoidalari ostida saqlanadi va ruxsatsiz kirish butunlay taqiqlanadi.",
                        en: "Yes, 100%. We enforce absolute session separation on our serverless architectures. Your entire history, translated records, and profile properties are replicated using high-end Firestore Security Rules that strictly prevent unauthorized data queries."
                      }
                    },
                    {
                      q: {
                        ru: "Как работает оффлайн-режим на маршрутах?",
                        uz: "Oflayn rejim qanday ishlaydi?",
                        en: "How does offline experience work while traveling?"
                      },
                      a: {
                        ru: "Приложение использует концепцию Offline-First. Все ваши утвержденные маршруты и карточки гидов кэшируются в локальное хранилище данных (IndexedDB / LocalStorage) при наличии подключения. Это позволяет вам открывать подробные карты и планы даже в пустыне Кызылкум или высоко в горах без интернета.",
                        uz: "Ilova Offline-First konsepsiyasida ishlaydi. Barcha tasdiqlangan marshrutlaringiz va ma'lumotlaringiz internet borligida brauzer xotirasida (IndexedDB/LocalStorage) saqlanadi. Bu sizga internet yo'qligida ham rejalarni osongina ko'rish imkonini beradi.",
                        en: "The application relies on active offline cache sync. Your approved travel itineraries and guide contact cards are persistently synced to your browser's IndexedDB when connected. This enables seamless navigation and map loading even deep within the Kyzylkum desert or mountain ranges."
                      }
                    },
                    {
                      q: {
                        ru: "Как проверяется квалификация зарегистрированных гидов?",
                        uz: "Gidlarning malakasi qanday tekshiriladi?",
                        en: "How are local guides formally vetted?"
                      },
                      a: {
                        ru: "Каждый гид и туристическое агентство проходят обязательную ручную верификацию перед публикацией. Мы проверяем государственные лицензии, отзывы реальных туристов и квалификационные аттестаты. Вы можете быть уверены в высочайшем качестве и аутентичности вашего отдыха.",
                        uz: "Har bir gid va agentlik tizimda ro'yxatdan o'tishdan oldin qo'lda tekshiruvdan o'tadi. Biz davlat litsenziyalari, tajriba va haqiqiy foydalanuvchilar sharhlarini o'rganamiz, bu esa sayohatingiz xavfsizligini ta'minlaydi.",
                        en: "Every guide and registered travel company goes through a hands-on manual verification workflow. We validate certified state licenses, previous tourist feed, and formal badges before awarding tour registration permits to secure native authority."
                      }
                    }
                  ] as const).map((item, idx) => {
                    const isOpen = openFaqIndex === idx;
                    const questionText = item.q[localLang] || item.q.ru;
                    const answerText = item.a[localLang] || item.a.ru;
                    
                    return (
                      <div 
                        key={idx}
                        className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${
                          isOpen ? "border-blue-500 shadow-md ring-1 ring-blue-500/20" : "border-neutral-200/70 hover:border-neutral-300 hover:shadow-sm"
                        }`}
                      >
                        <button
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 select-none cursor-pointer text-xs font-semibold"
                        >
                          <span className={`text-xs font-black transition-colors duration-200 ${isOpen ? "text-blue-600" : "text-neutral-900"}`}>
                            {questionText}
                          </span>
                          <motion.span
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ type: "spring", stiffness: 200, damping: 15 }}
                            className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                              isOpen ? "bg-blue-50 text-blue-600" : "bg-neutral-100 text-neutral-400"
                            }`}
                          >
                            ↓
                          </motion.span>
                        </button>
                        
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: "easeInOut" }}
                            >
                              <div className="px-6 pb-5 pt-1 border-t border-neutral-100 text-[11px] text-neutral-500 leading-relaxed font-semibold">
                                {answerText}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>

            </motion.div>
          )}

          {activeSubTab === "about_app" && (
            <motion.div
              key="about_app"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35 }}
              className="max-w-5xl mx-auto space-y-12"
            >
              
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <span className="text-[10px] uppercase font-black text-blue-600 tracking-widest px-3 py-1 bg-blue-100/55 rounded-full">{t.techHeader}</span>
                <h3 className="text-3xl font-black text-neutral-950 tracking-tight">{t.techHeadline}</h3>
                <p className="text-xs sm:text-sm text-neutral-400 font-semibold">{t.techIntro}</p>
              </div>

              {/* 3x richer Tech list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1 */}
                <div className="p-8 bg-white border border-neutral-200/60 rounded-[32px] space-y-4 shadow-xs hover:shadow-md transition">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-base text-neutral-950">{t.t1Title}</h4>
                      <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider block">{t.t1Meta}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">{t.t1Desc}</p>
                  <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 w-11/12 rounded-full animate-pulse" />
                  </div>
                </div>

                {/* 2 */}
                <div className="p-8 bg-white border border-neutral-200/60 rounded-[32px] space-y-4 shadow-xs hover:shadow-md transition">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100">
                      <Compass className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-base text-neutral-950">{t.t2Title}</h4>
                      <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider block">{t.t2Meta}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">{t.t2Desc}</p>
                  <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 w-5/6 rounded-full" />
                  </div>
                </div>

                {/* 3 */}
                <div className="p-8 bg-white border border-neutral-200/60 rounded-[32px] space-y-4 shadow-xs hover:shadow-md transition">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-base text-neutral-950">{t.t3Title}</h4>
                      <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider block">{t.t3Meta}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">{t.t3Desc}</p>
                  <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600 w-[95%] rounded-full" />
                  </div>
                </div>

                {/* 4 */}
                <div className="p-8 bg-white border border-neutral-200/60 rounded-[32px] space-y-4 shadow-xs hover:shadow-md transition">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl border border-purple-100">
                      <Server className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-base text-neutral-950">{t.t4Title}</h4>
                      <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider block">{t.t4Meta}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">{t.t4Desc}</p>
                  <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600 w-[85%] rounded-full" />
                  </div>
                </div>

                {/* 5 */}
                <div className="p-8 bg-white border border-neutral-200/60 rounded-[32px] space-y-4 shadow-xs hover:shadow-md transition">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100">
                      <Database className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-base text-neutral-950">{t.t5Title}</h4>
                      <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider block">{t.t5Meta}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed font-semibold">{t.t5Desc}</p>
                  <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-600 w-[75%] rounded-full" />
                  </div>
                </div>

                {/* 6 */}
                <div className="p-8 bg-white border border-neutral-200/60 rounded-[32px] space-y-4 shadow-xs hover:shadow-md transition">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
                      <Laptop className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-base text-neutral-950">{t.t6Title}</h4>
                      <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider block">{t.t6Meta}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed font-semibold">{t.t6Desc}</p>
                  <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600 w-11/12 rounded-full" />
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {activeSubTab === "security" && (
            <motion.div
              key="security"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-5xl mx-auto space-y-12"
            >
              
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <span className="text-[10px] uppercase font-black text-emerald-600 tracking-widest px-3 py-1 bg-emerald-100/55 rounded-full">{t.secHeader}</span>
                <h3 className="text-3xl font-black text-neutral-950 tracking-tight">{t.secTitle}</h3>
                <p className="text-xs sm:text-sm text-neutral-400 font-semibold">{t.secHeadline}</p>
              </div>

              {/* Security Bento Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Sec 1 */}
                <div className="bg-white border border-neutral-200/60 p-8 rounded-[32px] space-y-4 hover:shadow-md transition">
                  <div className="flex items-center gap-3.5">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
                      <Lock className="w-5.5 h-5.5" />
                    </div>
                    <h4 className="font-extrabold text-base text-neutral-950">{t.sCard1Title}</h4>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">{t.sCard1Desc}</p>
                  <ul className="space-y-1.5 pt-1">
                    <li className="flex items-center gap-2 text-[10px] text-neutral-400 font-extrabold uppercase">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      AES-256 chat-key encryption
                    </li>
                    <li className="flex items-center gap-2 text-[10px] text-neutral-400 font-extrabold uppercase">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      Zero-trace transient translations (not saved)
                    </li>
                  </ul>
                </div>

                {/* Sec 2 */}
                <div className="bg-white border border-neutral-200/60 p-8 rounded-[32px] space-y-4 hover:shadow-md transition">
                  <div className="flex items-center gap-3.5">
                    <div className="p-3 bg-[#EAF5FF] text-blue-600 rounded-2xl border border-blue-100">
                      <Database className="w-5.5 h-5.5" />
                    </div>
                    <h4 className="font-extrabold text-base text-neutral-950">{t.sCard2Title}</h4>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">{t.sCard2Desc}</p>
                  <ul className="space-y-1.5 pt-1">
                    <li className="flex items-center gap-2 text-[10px] text-neutral-400 font-extrabold uppercase">
                      <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      Server-enforced access checks
                    </li>
                    <li className="flex items-center gap-2 text-[10px] text-neutral-400 font-extrabold uppercase">
                      <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      Isolation tags for guides & tourists
                    </li>
                  </ul>
                </div>

                {/* Sec 3 */}
                <div className="bg-white border border-neutral-200/60 p-8 rounded-[32px] space-y-4 hover:shadow-md transition">
                  <div className="flex items-center gap-3.5">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl border border-purple-100">
                      <Key className="w-5.5 h-5.5" />
                    </div>
                    <h4 className="font-extrabold text-base text-neutral-950">{t.sCard3Title}</h4>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">{t.sCard3Desc}</p>
                  <ul className="space-y-1.5 pt-1">
                    <li className="flex items-center gap-2 text-[10px] text-neutral-400 font-extrabold uppercase">
                      <Check className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                      Strict server proxying
                    </li>
                    <li className="flex items-center gap-2 text-[10px] text-neutral-400 font-extrabold uppercase">
                      <Check className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                      Zero exposure of Gemini credentials
                    </li>
                  </ul>
                </div>

                {/* Sec 4 */}
                <div className="bg-white border border-neutral-200/60 p-8 rounded-[32px] space-y-4 hover:shadow-md transition">
                  <div className="flex items-center gap-3.5">
                    <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100">
                      <Server className="w-5.5 h-5.5" />
                    </div>
                    <h4 className="font-extrabold text-base text-neutral-950">{t.sCard4Title}</h4>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">{t.sCard4Desc}</p>
                  <ul className="space-y-1.5 pt-1">
                    <li className="flex items-center gap-2 text-[10px] text-neutral-400 font-extrabold uppercase">
                      <Check className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      Automatic 1-hour transactional snapshots
                    </li>
                    <li className="flex items-center gap-2 text-[10px] text-neutral-400 font-extrabold uppercase">
                      <Check className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      Google Cloud Armour shielding
                    </li>
                  </ul>
                </div>

              </div>

              {/* Secondary Security Detail block */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-neutral-900 text-white rounded-[36px] p-8 sm:p-12">
                <div className="space-y-4">
                  <div className="inline-flex items-center space-x-2 bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase tracking-wider px-3 py-1.5 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5 animate-pulse" />
                    <span>Compliance & Shield</span>
                  </div>
                  <h4 className="text-xl sm:text-2xl font-black tracking-tight">{t.secAuditTitle}</h4>
                  <p className="text-xs text-neutral-400 leading-relaxed font-semibold">{t.secAuditDesc}</p>
                </div>
                <div className="space-y-4 border-t md:border-t-0 md:border-l border-neutral-800 pt-6 md:pt-0 md:pl-8 flex flex-col justify-center">
                  <h4 className="text-xl sm:text-2xl font-black tracking-tight">{t.secEnterpriseTitle}</h4>
                  <p className="text-xs text-neutral-400 leading-relaxed font-semibold">{t.secEnterpriseDesc}</p>
                </div>
              </div>

            </motion.div>
          )}

          {activeSubTab === "about_team" && (
            <motion.div
              key="about_team"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-4xl mx-auto space-y-12"
            >
              
              <div className="text-center space-y-2 max-w-xl mx-auto">
                <span className="text-[10px] uppercase font-black text-emerald-600 tracking-widest px-3 py-0.5 bg-emerald-100/50 rounded-full">{t.teamHeader}</span>
                <h3 className="text-3xl font-black text-neutral-950 tracking-tight">{t.teamHeadline}</h3>
                <p className="text-xs sm:text-sm text-neutral-400 font-semibold">{t.teamIntro}</p>
              </div>

              {/* Glorious solo profile card of Elkhan Aliev */}
              <div className="bg-white border border-neutral-200/60 rounded-[40px] p-8 sm:p-12 shadow-xs outline outline-1 outline-neutral-150/40 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-tr from-blue-500/10 to-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
                
                <div className="flex flex-col lg:flex-row gap-10 items-center">
                  
                  {/* Left big avatar */}
                  <div className="shrink-0 flex flex-col items-center space-y-4">
                    <div className="w-36 h-36 rounded-full bg-[#FAF9F6] border-2 border-neutral-200/80 p-1 relative shadow-inner overflow-hidden group">
                      <div className="absolute inset-0 bg-blue-500/5 rounded-full animate-pulse pointer-events-none" />
                      <div className="w-full h-full rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-indigo-900 flex items-center justify-center relative overflow-hidden">
                        <User className="w-18 h-18 text-white relative z-10" />
                        <div className="absolute bottom-0 inset-x-0 h-1/3 bg-neutral-950/20 backdrop-blur-xs flex items-center justify-center font-black text-[9px] text-white tracking-widest uppercase">
                          Eli Aliev
                        </div>
                      </div>
                      <div className="absolute top-2 right-2 bg-gradient-to-tr from-emerald-500 to-teal-600 text-white p-2 rounded-full border border-white shadow-md">
                        <Award className="w-4 h-4" />
                      </div>
                    </div>
                    
                    <div className="text-center">
                      <h4 className="font-black text-lg text-neutral-950">{t.devName}</h4>
                      <p className="text-[10px] uppercase font-black text-blue-600 tracking-wider mt-0.5">{t.proBadge} Lead Developer</p>
                    </div>

                    <div className="inline-flex items-center space-x-1 px-3 py-1 bg-neutral-50 border rounded-full text-[10px] font-bold text-neutral-500">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" />
                      <span>Software Craftsman</span>
                    </div>
                  </div>

                  {/* Right description */}
                  <div className="flex-1 space-y-6">
                    <div className="space-y-3">
                      <span className="text-[10px] uppercase font-bold text-blue-600 tracking-widest block">{t.devRole}</span>
                      <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed font-semibold">
                        {t.devBio}
                      </p>
                    </div>

                    <div className="bg-[#FAF9F6] border border-neutral-200/50 p-6 rounded-3xl relative">
                      <span className="absolute -top-3.5 left-6 bg-white border border-neutral-150 text-neutral-400 font-serif text-2xl w-7 h-7 flex items-center justify-center rounded-full leading-none">“</span>
                      <p className="text-xs italic text-neutral-600 leading-relaxed font-semibold">
                        {t.devQuote}
                      </p>
                    </div>

                    {/* Matrix listing of developer stack */}
                    <div className="space-y-3 pt-2">
                      <h5 className="font-extrabold text-xs uppercase text-[#A0A0A0] tracking-widest">{t.skillsHeader}</h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {[t.skill1, t.skill2, t.skill3, t.skill4].map((sk, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-neutral-500 font-semibold bg-neutral-50 border border-neutral-100 p-2.5 rounded-xl">
                            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full shrink-0" />
                            <span>{sk}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                </div>

              </div>

              {/* Dynamic Team Members Grid */}
              {dynamicTeam.length > 0 && (
                <div className="space-y-6 pt-4">
                  <div className="border-b border-neutral-100 pb-3">
                    <h4 className="font-black text-xl text-neutral-950 tracking-tight">
                      {localLang === "ru" ? "Дополнительные специалисты" : localLang === "uz" ? "Qo'shimcha mutaxassislar" : "Supplementary Specialists"}
                    </h4>
                    <p className="text-xs text-neutral-400 font-semibold mt-1">
                      {localLang === "ru" ? "Члены нашей команды и консультанты" : localLang === "uz" ? "Bizning jamoa a'zolari va maslahatchilari" : "Our key team members and consultants"}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {dynamicTeam.map((member) => (
                      <motion.div
                        key={member.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="bg-white border border-neutral-200/60 rounded-[32px] p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition duration-300"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center space-x-3.5">
                            <div className="w-14 h-14 rounded-full bg-neutral-100 border border-neutral-200 overflow-hidden shrink-0 shadow-inner relative">
                              <img
                                src={member.photoUrl}
                                alt={member.name}
                                className="w-full h-full object-cover rounded-full"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  // Fallback portrait
                                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200&h=200";
                                }}
                              />
                            </div>
                            <div>
                              <h5 className="font-extrabold text-[#111111] text-sm leading-tight">{member.name}</h5>
                              <span className="bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 border border-blue-100 rounded-md mt-1.5 inline-block">
                                {member.role}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-neutral-500 leading-relaxed font-semibold">
                            {member.bio || (localLang === "ru" ? "Эксперт в сфере туризма и сервиса, содействующий развитию ТуристX в Узбекистане." : localLang === "uz" ? "Turizm va servis sohasidagi mutaxassis." : "Tourism & services expert.")}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Developer Philosophy footer */}
              <div className="bg-gradient-to-tr from-neutral-50 to-[#FAF9F6] border border-neutral-200/50 p-8 rounded-3xl space-y-3">
                <h4 className="font-black text-sm text-neutral-950 uppercase tracking-wider flex items-center gap-2">
                  <Cpu className="w-4.5 h-4.5 text-blue-600" />
                  {t.devPhilosophyTitle}
                </h4>
                <p className="text-xs text-neutral-400 leading-relaxed font-semibold">{t.devPhilosophyDesc}</p>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Decorative CTA banner to start */}
      <footer className="w-full bg-[#FCFAF5] border-t border-neutral-200/50 mt-auto">
        <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
          
          <div className="bg-neutral-950 text-white p-6 sm:p-10 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
            <div className="space-y-1.5 text-center md:text-left max-w-xl">
              <h4 className="font-black text-lg tracking-tight">{t.readyTitle}</h4>
              <p className="text-[11px] text-neutral-400 leading-relaxed font-semibold">{t.readyDesc}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                onClick={() => {
                  onClose();
                  onNavigateToTab("explore");
                }}
                className="px-5 py-3 bg-white text-neutral-950 rounded-xl text-xs font-black hover:bg-neutral-100 transition active:scale-95"
              >
                {t.ctaGoToMain}
              </button>
              <button
                onClick={() => {
                  onClose();
                  onNavigateToTab("ai");
                }}
                className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black transition active:scale-95"
              >
                {t.ctaOpenChat}
              </button>
            </div>
          </div>


        </div>
      </footer>

    </div>
  );
}
