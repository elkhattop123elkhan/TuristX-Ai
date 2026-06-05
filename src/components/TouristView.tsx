import { useState, useEffect, useRef } from "react";
import { 
  Search, Calendar, Compass, MessageSquare, User, Briefcase, Key, Bell, Send, 
  MapPin, CheckCircle, Clock, XCircle, ArrowRight, ShieldAlert, Sparkles, UserCheck 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "../lib/i18n";
import { 
  db, auth, handleFirestoreError, OperationType 
} from "../lib/firebase";
import { 
  collection, query, where, onSnapshot, doc, setDoc, addDoc, getDoc, 
  getDocs, deleteDoc, updateDoc, serverTimestamp, orderBy, arrayUnion 
} from "firebase/firestore";
import { TourType, BookingType, RoomType, MessageType, NewsAnnouncementType } from "../types";

// Pre-defined premium guide tour details for mock destinations
const MOCK_DESTINATIONS = [
  {
    id: "dest_samarkand",
    title: { ru: "Регистан, Самарканд", uz: "Registon, Samarqand", en: "Registan, Samarkand" },
    desc: { 
      ru: "Жемчужина Центральной Азии. Три величественных медресе XV-XVII веков.", 
      uz: "Markaziy Osiyo durdonasi. XV-XVII asrlarga oid uchta muhtasham madrasa.", 
      en: "The heart of Samarkand. Three magnificent medieval madrasahs of the 15-17th centuries." 
    },
    photo: "https://images.unsplash.com/photo-1627915570075-8bdac2b37c02?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "dest_bukhara",
    title: { ru: "Минарет Калян, Бухара", uz: "Minorai Kalon, Buxoro", en: "Kalyan Minaret, Bukhara" },
    desc: { 
      ru: "Древний символ Бухары, возвышающийся на 46 метров, построенный в 1127 году.", 
      uz: "Buxoroning qadimiy belgisi, 1127-yilda qurilgan muhtasham 46 metrlik minora.", 
      en: "An ancient symbol of Bukhara rising 46 meters tall, constructed in 1127." 
    },
    photo: "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "dest_khiva",
    title: { ru: "Ичан-Кала, Хива", uz: "Ichan-Qal'a, Xiva", en: "Itchan Kala, Khiva" },
    desc: { 
      ru: "Уникальный город-музей под открытым небом, окруженный мощными глиняными стенами.", 
      uz: "Baquvvat loy devorlar bilan o'ralgan ochiq osmon ostidagi noyob muzey-shahar.", 
      en: "A unique open-air museum city protected by imposing historic defensive clay walls." 
    },
    photo: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80"
  }
];

export default function TouristView() {
  const { t, language } = useTranslation();
  const [activeTab, setActiveTab] = useState<"explore" | "bookings" | "excursion" | "ai" | "profile">("explore");
  
  // States
  const [searchTerm, setSearchTerm] = useState("");
  const [tours, setTours] = useState<TourType[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [selectedTour, setSelectedTour] = useState<TourType | null>(null);
  
  // Booking Form State
  const [bookingDate, setBookingDate] = useState("");
  const [bookingName, setBookingName] = useState("");
  const [bookingPhone, setBookingPhone] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  
  // My Bookings Data
  const [myBookings, setMyBookings] = useState<BookingType[]>([]);
  
  // Dynamic Realtime Excursion Room Connection State
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [activeRoom, setActiveRoom] = useState<RoomType | null>(null);
  const [roomMessages, setRoomMessages] = useState<MessageType[]>([]);
  const [roomNews, setRoomNews] = useState<NewsAnnouncementType[]>([]);
  const [currentMessageText, setCurrentMessageText] = useState("");
  const [roomError, setRoomError] = useState("");
  const [kickedByGuide, setKickedByGuide] = useState(false);
  const [excurTab, setExcurTab] = useState<"chat" | "map">("chat");

  // Push notifications simulation list
  const [notifications, setNotifications] = useState<Array<{ id: string; text: string; time: Date }>>([]);
  const [showNotificationInbox, setShowNotificationInbox] = useState(false);

  // AI assistant chat state
  const [aiChat, setAiChat] = useState<Array<{ role: "user" | "model"; text: string }>>([
    { role: "model", text: t("aiGreeting") }
  ]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Profile management states
  const [profFirstName, setProfFirstName] = useState("");
  const [profLastName, setProfLastName] = useState("");
  const [profBirthYear, setProfBirthYear] = useState<number>(2000);
  const [profGender, setProfGender] = useState<"male" | "female" | "other">("male");
  const [profPhoneOrTelegram, setProfPhoneOrTelegram] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const user = auth.currentUser;

  // Sync profile details on launch
  useEffect(() => {
    if (!user) return;
    const path = `users/${user.uid}`;
    const unsub = onSnapshot(doc(db, "users", user.uid), (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setProfFirstName(d.firstName || "");
        setProfLastName(d.lastName || "");
        setProfBirthYear(d.birthYear || 2000);
        setProfGender(d.gender || "male");
        setProfPhoneOrTelegram(d.phoneOrTelegram || "");
        setBookingName(`${d.firstName || ""} ${d.lastName || ""}`.trim());
        setBookingPhone(d.phoneOrTelegram || "");
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, path));
    return () => unsub();
  }, [user]);

  // Sync available tours + active companies
  useEffect(() => {
    // Check and seed real tours if empty
    const checkAndSeed = async () => {
      try {
        const qTUsers = await getDocs(collection(db, "tours"));
        if (qTUsers.empty) {
          // Seed agencies so they can hold tours
          await setDoc(doc(db, "companies", "comp_oqyol_premium"), {
            id: "comp_oqyol_premium",
            name: "Oq-Yo'l Premium Travel",
            representativeName: "Зокир Хасанов",
            email: "company@oqyol.com",
            socials: {
              telegram: "@oqyol_travel_premium",
              whatsapp: "+998901234567",
              phone: "+998901234567",
              website: "https://oqyol-travel.uz"
            },
            priceLists: ["Эконом пакет: $100", "Стандарт пакет: $150", "Все включено Люкс: $220"],
            status: "active",
            createdAt: new Date()
          });

          await setDoc(doc(db, "companies", "comp_silkroad_discovery"), {
            id: "comp_silkroad_discovery",
            name: "Silk Road Discovery",
            representativeName: "Камила Махмудова",
            email: "travel@silkroad.uz",
            socials: {
              telegram: "@silkroad_discovery",
              whatsapp: "+998909876543",
              phone: "+998909876543",
              website: "https://silkroad-tours.com"
            },
            priceLists: ["Групповые туры: $180", "Индивидуальный VIP: $280"],
            status: "active",
            createdAt: new Date()
          });

          // Seed real travel tours packages
          await setDoc(doc(db, "tours", "tour_samarkand_premium"), {
            id: "tour_samarkand_premium",
            companyId: "comp_oqyol_premium",
            title: "Легенды Древнего Самарканда (Люкс)",
            description: "Полноценный двухдневный культурно-исторический маршрут. Архитектурный ансамбль Регистан, мавзолей Гур-Эмир, мечеть Биби-Ханым и легендарный Сиабский базар. Проживание в отеле 4*, комфортабельный трансфер и русскоязычные гиды включены в стоимость.",
            routeDescription: "Ташкент ➔ Самарканд ➔ Регистан ➔ Гур-Эмир ➔ Базар Сиаб",
            price: 150,
            dates: ["2026-06-15", "2026-06-22", "2026-07-01"],
            photoUrl: "https://images.unsplash.com/photo-1627915570075-8bdac2b37c02?auto=format&fit=crop&w=800&q=80",
            createdAt: new Date()
          });

          await setDoc(doc(db, "tours", "tour_bukhara_secrets"), {
            id: "tour_bukhara_secrets",
            companyId: "comp_oqyol_premium",
            title: "Тайны Священной Бухары (Все включено)",
            description: "Уникальный авторский тур по средневековым улочкам Бухары. Вы посетите великий Минарет Калян, старинную цитадель Арк, медресе Чор-Минор и площадь Ляби-Хауз. Вечер с фольклорным шоу и традиционным праздничным пловом в историческом медресе.",
            routeDescription: "Бухара ➔ Минарет Калян ➔ Крепость Арк ➔ Чор-Минор ➔ Ляби-Хауз",
            price: 220,
            dates: ["2026-06-18", "2026-06-25", "2026-07-05"],
            photoUrl: "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=800&q=80",
            createdAt: new Date()
          });

          await setDoc(doc(db, "tours", "tour_khiva_tales"), {
            id: "tour_khiva_tales",
            companyId: "comp_silkroad_discovery",
            title: "Хива – Живая Сказка Востока",
            description: "Эксклюзивный экскурсионный маршрут в самое сердце пустыни — древнюю крепость Ичан-Кала. Знаменитый Минарет Кальта-Минар, древняя пятничная Джума-мечеть с резными деревянными колоннами, дворец Тош-Ховли и ужин на террасе с панорамным видом на закат над Хивой.",
            routeDescription: "Хива ➔ Ичан-Кала ➔ Джума-Мечеть ➔ Тош-Ховли ➔ Закат над пустыней",
            price: 280,
            dates: ["2026-06-20", "2026-06-30", "2026-07-10"],
            photoUrl: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80",
            createdAt: new Date()
          });
        }
      } catch (errSeeding) {
        console.warn("Seeding logic skipped/already done or network is slow:", errSeeding);
      }
    };
    checkAndSeed();

    const unsubCompanies = onSnapshot(collection(db, "companies"), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setCompanies(list);
    });

    const unsubTours = onSnapshot(collection(db, "tours"), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as TourType));
      setTours(list);
    });

    return () => {
      unsubCompanies();
      unsubTours();
    };
  }, []);

  // Sync current tourist bookings in real-time
  useEffect(() => {
    if (!user) return;
    const qBookings = query(collection(db, "bookings"), where("touristId", "==", user.uid));
    const unsub = onSnapshot(qBookings, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as BookingType));
      // Sort bookings locally by newest
      list.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
      setMyBookings(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "bookings"));
    return () => unsub();
  }, [user]);

  // Monitor active excursions room membership
  useEffect(() => {
    if (!activeRoom || !user) return;
    
    // Check if tourist is kicked/deleted from participants list in real-time
    const pRef = doc(db, `rooms/${activeRoom.id}/participants`, user.uid);
    const unsubParticipant = onSnapshot(pRef, (snap) => {
      if (!snap.exists()) {
        // Automatically kicked out by guide
        setActiveRoom(null);
        setKickedByGuide(true);
        addNotification(`Kicked from excursion room [${activeRoom.id}]`);
        setTimeout(() => setKickedByGuide(false), 8000);
      }
    });

    // Sync room messages
    const msgRef = collection(db, `rooms/${activeRoom.id}/messages`);
    const qMsg = query(msgRef, orderBy("createdAt", "asc"));
    const unsubMsg = onSnapshot(qMsg, (snap) => {
      const msgs = snap.docs.map(d => ({ id: d.id, ...d.data() } as MessageType));
      setRoomMessages(msgs);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 200);
    });

    // Sync room news updates
    const newsRef = collection(db, `rooms/${activeRoom.id}/news`);
    const qNews = query(newsRef, orderBy("createdAt", "desc"));
    const unsubNews = onSnapshot(qNews, (snap) => {
      const newsList = snap.docs.map(d => ({ id: d.id, ...d.data() } as NewsAnnouncementType));
      setRoomNews(newsList);
    });

    // Monitor if guide terminates excursion session in real time
    const roomSnapRef = doc(db, "rooms", activeRoom.id);
    const unsubRoom = onSnapshot(roomSnapRef, (snap) => {
      if (!snap.exists() || snap.data()?.status === "completed") {
        setActiveRoom(null);
        setRoomError(t("roomDeleted"));
      }
    });

    return () => {
      unsubParticipant();
      unsubMsg();
      unsubNews();
      unsubRoom();
    };
  }, [activeRoom, user]);

  const addNotification = (text: string) => {
    setNotifications(prev => [
      { id: Math.random().toString(), text, time: new Date() },
      ...prev
    ]);
  };

  // Profile Save Action
  const handleSaveProfile = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid), {
        firstName: profFirstName,
        lastName: profLastName,
        birthYear: Number(profBirthYear),
        gender: profGender,
        phoneOrTelegram: profPhoneOrTelegram
      });
      setProfileSaved(true);
      addNotification("Профиль успешно обновлен!");
      setTimeout(() => setProfileSaved(false), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  // Booking Execution
  const handleCreateBooking = async () => {
    if (!selectedTour || !user) return;
    if (!bookingDate || !bookingName || !bookingPhone) return;

    try {
      const ref = doc(collection(db, "bookings"));
      const payload: BookingType = {
        id: ref.id,
        tourId: selectedTour.id,
        tourName: selectedTour.title,
        companyId: selectedTour.companyId,
        touristId: user.uid,
        touristName: bookingName,
        touristPhone: bookingPhone,
        date: bookingDate,
        price: selectedTour.price,
        status: "pending",
        createdAt: new Date()
      };

      await setDoc(ref, payload);
      setBookingSuccess(true);
      addNotification(`Успешное бронирование тура: ${selectedTour.title}`);
      
      setTimeout(() => {
        setBookingSuccess(false);
        setSelectedTour(null);
      }, 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "bookings");
    }
  };

  // Room Connection Execution
  const handleConnectExcursion = async () => {
    if (!roomCodeInput.trim() || !user) return;
    setRoomError("");
    const cleanedCode = roomCodeInput.trim();

    try {
      const roomDoc = await getDoc(doc(db, "rooms", cleanedCode));
      if (!roomDoc.exists() || roomDoc.data().status === "completed") {
        setRoomError(t("invalidCode"));
        return;
      }

      // Add user to room's participants list
      const partRef = doc(db, `rooms/${cleanedCode}/participants`, user.uid);
      await setDoc(partRef, {
        id: user.uid,
        name: `${profFirstName} ${profLastName}`.trim() || user.displayName || user.email?.split("@")[0] || "Tourist",
        phoneOrTelegram: profPhoneOrTelegram || "None",
        joinedAt: new Date()
      });

      setActiveRoom({ id: roomDoc.id, ...roomDoc.data() } as RoomType);
      addNotification(`Успешно подключились к комнате: ${cleanedCode}`);
      setRoomCodeInput("");
    } catch (e) {
      setRoomError("Ошибка соединения. Пожалуйста, попробуйте еще раз.");
    }
  };

  // Leave active excursion room
  const handleLeaveRoom = async () => {
    if (!activeRoom || !user) return;
    try {
      await deleteDoc(doc(db, `rooms/${activeRoom.id}/participants`, user.uid));
      setActiveRoom(null);
    } catch (e) {
      console.error(e);
    }
  };

  // Transmission of live messages during the excursion
  const handleSendRoomMessage = async () => {
    if (!currentMessageText.trim() || !activeRoom || !user) return;
    try {
      const ref = doc(collection(db, `rooms/${activeRoom.id}/messages`));
      await setDoc(ref, {
        id: ref.id,
        senderId: user.uid,
        senderName: `${profFirstName} ${profLastName}`.trim() || user.displayName || user.email?.split("@")[0] || "Tourist",
        senderRole: "tourist",
        text: currentMessageText.trim(),
        createdAt: serverTimestamp()
      });
      setCurrentMessageText("");
    } catch (e) {
      console.error(e);
    }
  };

  // Transmission of query payload to TuristX AI stateless server endpoint
  const handleSendAiMessage = async () => {
    if (!aiInput.trim()) return;
    const textPrompt = aiInput.trim();
    setAiInput("");
    
    // Add User prompt immediately
    const updatedHistory = [...aiChat, { role: "user" as const, text: textPrompt }];
    setAiChat(updatedHistory);
    setAiLoading(true);

    try {
      // Map structures correctly matching our backend expectations: `contents` param array of parts
      const apiContents = updatedHistory.map(item => ({
        role: item.role,
        parts: [{ text: item.text }]
      }));

      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: apiContents })
      });
      const data = await res.json();
      
      if (res.ok && data.text) {
        setAiChat(prev => [...prev, { role: "model", text: data.text }]);
      } else {
        setAiChat(prev => [...prev, { role: "model", text: t("aiError") }]);
      }
    } catch (e) {
      console.error("Gemini frontend error:", e);
      setAiChat(prev => [...prev, { role: "model", text: t("aiError") }]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSuggestionClick = (prompt: string) => {
    setAiInput(prompt);
  };

  // Calculations
  const filteredTours = tours.filter(tour => {
    const term = searchTerm.toLowerCase();
    const belongingCompany = companies.find(c => c.id === tour.companyId);
    const companyName = belongingCompany ? belongingCompany.name.toLowerCase() : "";
    return (
      tour.title.toLowerCase().includes(term) ||
      tour.description.toLowerCase().includes(term) ||
      companyName.includes(term)
    );
  });

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50 text-neutral-900 font-sans pb-20">
      
      {/* Dynamic Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border-b border-neutral-200">
        <div className="flex items-center space-x-2">
          <div className="p-2.5 bg-blue-600 rounded-xl text-white">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-semibold tracking-tight text-neutral-900 text-lg">TuristX <span className="text-blue-600 font-bold">AI</span></h1>
            <p className="text-[10px] text-neutral-500 tracking-widest uppercase font-semibold">Tourist Gateway</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Notifications Triggers */}
          <div className="relative">
            <button 
              id="btn_notifications"
              onClick={() => setShowNotificationInbox(!showNotificationInbox)}
              className="p-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900 rounded-full transition relative"
            >
              <Bell className="w-5 h-5" />
              {notifications.length > 0 && (
                <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
              )}
            </button>
            
            {showNotificationInbox && (
              <div className="absolute right-0 mt-2 w-80 bg-white/95 backdrop-blur-lg border border-neutral-200 shadow-2xl rounded-2xl p-4 z-40">
                <div className="flex items-center justify-between pb-2 border-b border-neutral-100 mb-2">
                  <span className="font-semibold text-xs text-neutral-600 uppercase">{t("notifications")}</span>
                  <button onClick={() => setNotifications([])} className="text-[10px] text-blue-600 hover:underline">Clear</button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-center text-xs text-neutral-400 py-4">{t("noNotifications")}</p>
                  ) : (
                    notifications.map(notif => (
                      <div key={notif.id} className="text-xs p-2 bg-neutral-50 rounded-lg border-l-4 border-blue-500">
                        <p className="text-neutral-700 font-medium">{notif.text}</p>
                        <span className="text-[9px] text-neutral-400">{notif.time.toLocaleTimeString()}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Responsive Views */}
      <main className="max-w-4xl mx-auto w-full px-4 pt-6 flex-grow">
        <AnimatePresence mode="wait">
          
          {/* VIEW: EXPLORE */}
          {activeTab === "explore" && (
            <motion.div 
              key="explore" 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Header Showcase */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-6 -mt-6 w-36 h-36 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute bottom-0 left-0 -ml-6 -mb-6 w-36 h-36 bg-blue-500/20 rounded-full blur-2xl"></div>
                <span className="bg-white/25 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase mb-3 inline-block">Explore Central Asia</span>
                <h2 className="text-2xl font-bold tracking-tight mb-2 leading-tight">{t("welcome")}</h2>
                <p className="text-xs text-blue-100 max-w-md leading-relaxed">{t("subtitle")}</p>
              </div>

              {/* Dynamic Attractions Row */}
              <div className="space-y-3">
                <h3 className="font-bold text-neutral-800 text-lg tracking-tight">Историческое Наследие</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {MOCK_DESTINATIONS.map(item => (
                    <div key={item.id} className="flex flex-col bg-white border border-neutral-200/60 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition">
                      <img src={item.photo} alt={item.title[language as "ru"]} className="h-36 w-full object-cover" />
                      <div className="p-3.5 space-y-1 bg-white">
                        <h4 className="font-bold text-xs uppercase text-blue-600 tracking-wider">Spot highlight</h4>
                        <h5 className="font-semibold text-neutral-800 text-sm">{item.title[language as "ru"] || item.title.ru}</h5>
                        <p className="text-xs text-neutral-500 line-clamp-3 leading-relaxed mt-1">{item.desc[language as "ru"] || item.desc.ru}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Search Widget */}
              <div className="relative">
                <Search className="absolute left-4 top-3.5 text-neutral-400 w-5 h-5" />
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="w-full bg-white border border-neutral-200 text-neutral-800 pl-12 pr-4 py-3 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition text-sm font-medium"
                />
              </div>

              {/* Live Tours Flow */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-neutral-800 text-lg tracking-tight">Доступные туры от Агентств</h3>
                  <span className="text-xs text-neutral-400 font-semibold uppercase">{filteredTours.length} tours found</span>
                </div>

                {filteredTours.length === 0 ? (
                  <div className="bg-white border rounded-2xl p-8 text-center">
                    <Compass className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
                    <p className="text-sm text-neutral-500">Туров не найдено. Попробуйте сменить запрос.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {filteredTours.map(tour => {
                      const agency = companies.find(c => c.id === tour.companyId);
                      const isFrozen = agency ? agency.status === "frozen" : false;
                      if (isFrozen) return null; // Frozen companies are hidden!

                      return (
                        <div key={tour.id} className="bg-white border border-neutral-200 rounded-2xl p-4 flex flex-col md:flex-row gap-4 shadow-sm hover:shadow-md transition relative">
                          {tour.photoUrl && (
                            <img src={tour.photoUrl} alt={tour.title} className="md:w-36 h-28 object-cover rounded-xl shrink-0" />
                          )}
                          <div className="flex-grow flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="bg-blue-500/10 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                                  {agency ? agency.name : "Company"}
                                </span>
                                <span className="font-bold text-lg text-blue-600">${tour.price}</span>
                              </div>
                              <h4 className="font-bold text-neutral-800 text-sm mt-1 leading-tight">{tour.title}</h4>
                              <p className="text-xs text-neutral-500 line-clamp-2 mt-1">{tour.description}</p>
                              {tour.routeDescription && (
                                <p className="text-[10px] text-neutral-400 mt-1 italic">Маршрут: {tour.routeDescription}</p>
                              )}
                            </div>

                            <button 
                              onClick={() => {
                                setSelectedTour(tour);
                                setBookingDate(tour.dates[0] || "");
                              }}
                              className="self-start mt-3 px-4 py-1.5 bg-neutral-900 border border-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold scale-active transition"
                            >
                              {t("bookNow")}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* VIEW: MY BOOKINGS */}
          {activeTab === "bookings" && (
            <motion.div 
              key="bookings" 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <h2 className="font-extrabold text-neutral-900 text-xl tracking-tight flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                {t("touristBookings")}
              </h2>

              {myBookings.length === 0 ? (
                <div className="bg-white border rounded-2xl p-12 text-center text-neutral-500">
                  <Calendar className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
                  <p className="text-sm font-semibold mb-1">У вас пока нет оформленных броней.</p>
                  <p className="text-xs text-neutral-400">Перейдите во вкладку исследований для выбора вашего первого тура!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myBookings.map(b => (
                    <div key={b.id} className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-sm relative">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-neutral-500 font-mono select-all">#{b.id}</span>
                        <div className="flex items-center space-x-1.5">
                          {b.status === "approved" && (
                            <span className="flex items-center space-x-1 text-emerald-600 text-[10px] font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                              <CheckCircle className="w-3 h-3" /> <span>{t("statusApproved")}</span>
                            </span>
                          )}
                          {b.status === "pending" && (
                            <span className="flex items-center space-x-1 text-amber-600 text-[10px] font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                              <Clock className="w-3 h-3" /> <span>{t("statusPending")}</span>
                            </span>
                          )}
                          {b.status === "cancelled" && (
                            <span className="flex items-center space-x-1 text-rose-600 text-[10px] font-bold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                              <XCircle className="w-3 h-3" /> <span>{t("statusCancelled")}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className="font-bold text-neutral-800 text-sm mb-1">{b.tourName || "Забронированный тур"}</h3>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-neutral-100">
                        <div>
                          <p className="text-neutral-400 text-[10px] uppercase font-bold">Дата поездки</p>
                          <p className="text-neutral-700 font-medium">{b.date}</p>
                        </div>
                        <div>
                          <p className="text-neutral-400 text-[10px] uppercase font-bold">Оплачено/Стоимость</p>
                          <p className="text-neutral-700 font-medium">${b.price}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* VIEW: LIVE EXCURSION */}
          {activeTab === "excursion" && (
            <motion.div 
              key="excursion" 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {!activeRoom ? (
                <div className="bg-white border rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="text-center py-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-full inline-block mb-3">
                      <Key className="w-6 h-6" />
                    </div>
                    <h2 className="font-bold text-neutral-900 text-base">{t("connectToExcursion")}</h2>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto mt-1">Введите 8-значный число-буквенный пароль, предоставленный вашим персональным гидом.</p>
                  </div>

                  {kickedByGuide && (
                    <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-700 flex items-start space-x-2">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{t("kickMessage")}</span>
                    </div>
                  )}

                  {roomError && (
                    <p className="text-center text-xs text-rose-600 font-semibold">{roomError}</p>
                  )}

                  <div className="max-w-xs mx-auto space-y-3">
                    <input 
                      type="text" 
                      value={roomCodeInput}
                      onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                      placeholder="Например: EXCU8891"
                      className="w-full bg-neutral-50 border border-neutral-200 text-neutral-800 text-center font-mono font-bold tracking-widest text-base py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition uppercase"
                    />
                    <button 
                      onClick={handleConnectExcursion}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/10 scale-active transition flex items-center justify-center space-x-1"
                    >
                      <span>{t("connectToExcursion")}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col bg-white border border-neutral-200 rounded-3xl overflow-hidden min-h-[500px]">
                  
                  {/* Excursion Room Header */}
                  <div className="bg-neutral-900 p-4 text-white flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse-slow"></span>
                        <h3 className="font-bold text-xs uppercase text-emerald-400 tracking-wider">Live Tour Group</h3>
                      </div>
                      <h4 className="font-bold text-sm text-neutral-100">{activeRoom.guideName} • {activeRoom.id}</h4>
                    </div>

                    <button 
                      onClick={handleLeaveRoom}
                      className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold rounded-lg transition"
                    >
                      Покинуть
                    </button>
                  </div>

                  {/* News Announcements Realtime Banner */}
                  {roomNews.length > 0 && (
                    <div className="bg-amber-50 border-b border-amber-200 p-2.5 px-4 text-xs text-amber-800 flex items-start space-x-2">
                      <Bell className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                      <div className="flex-grow">
                        <span className="font-bold uppercase text-[9px] tracking-wider text-amber-600 block">Объявление гида</span>
                        <p className="font-medium">{roomNews[0].text}</p>
                      </div>
                    </div>
                  )}

                  {/* Tabs: Live Chat vs Interactive Map / Outline */}
                  <div className="flex border-b border-neutral-200 bg-neutral-50 px-2">
                    <button 
                      onClick={() => setExcurTab("chat")}
                      className={`px-4 py-2 text-xs font-bold transition border-b-2 ${
                        excurTab === "chat" ? "border-blue-600 text-blue-600" : "border-transparent text-neutral-500"
                      }`}
                    >
                      {t("chatTab")}
                    </button>
                    <button 
                      onClick={() => setExcurTab("map")}
                      className={`px-4 py-2 text-xs font-bold transition border-b-2 ${
                        excurTab === "map" ? "border-blue-600 text-blue-600" : "border-transparent text-neutral-500"
                      }`}
                    >
                      {t("mapTab")}
                    </button>
                  </div>

                  {/* TAB: CHAT */}
                  {excurTab === "chat" && (
                    <div className="flex-grow flex flex-col justify-between">
                      <div className="p-4 space-y-3 h-[300px] overflow-y-auto bg-neutral-50 flex-grow">
                        {roomMessages.length === 0 ? (
                          <p className="text-center text-xs text-neutral-400 py-12">Чат пуст. Поприветствуйте других путешественников!</p>
                        ) : (
                          roomMessages.map(msg => {
                            const isMe = msg.senderId === user?.uid;
                            return (
                              <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                                <div className={`max-w-[80%] rounded-2xl p-2.5 shadow-sm text-xs ${
                                  isMe ? "bg-blue-600 text-white" : "bg-white text-neutral-800 border"
                                }`}>
                                  {!isMe && (
                                    <span className="text-[9px] block text-blue-600 font-bold tracking-wide uppercase mb-0.5">
                                      {msg.senderName} ({msg.senderRole})
                                    </span>
                                  )}
                                  <p>{msg.text}</p>
                                </div>
                              </div>
                            );
                          })
                        )}
                        <div ref={messagesEndRef} />
                      </div>

                      {/* Chat Input */}
                      <div className="p-3 bg-white border-t border-neutral-200 flex space-x-2">
                        <input 
                          type="text" 
                          value={currentMessageText}
                          onChange={(e) => setCurrentMessageText(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleSendRoomMessage()}
                          placeholder="Наберите сообщение..."
                          className="flex-grow bg-neutral-100 border border-neutral-200 text-neutral-800 rounded-xl px-3 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                        />
                        <button 
                          onClick={handleSendRoomMessage}
                          className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl scale-active transition"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* TAB: INTERACTIVE TOUR MAP / TIMELINE */}
                  {excurTab === "map" && (
                    <div className="p-4 space-y-4 bg-white flex-grow">
                      <div className="flex items-center justify-between border-b pb-2 mb-2">
                        <h4 className="font-bold text-xs uppercase text-neutral-500">Маршрут экскурсии (Обновляется live)</h4>
                        <span className="text-[10px] text-neutral-400 font-medium">Points: {activeRoom.route.length}</span>
                      </div>

                      {activeRoom.route.length === 0 ? (
                        <p className="text-center text-xs text-neutral-400 py-12">Гид пока не заполнил маршрутную карту.</p>
                      ) : (
                        <div className="relative border-l-2 border-blue-500 ml-4 py-2 space-y-4">
                          {activeRoom.route.map((p, idx) => (
                            <div key={p.id || idx} className="relative pl-6">
                              <span className="absolute -left-1.5 top-1.5 w-3.5 h-3.5 bg-blue-600 border-2 border-white rounded-full"></span>
                              <div className="bg-neutral-50 border p-3 rounded-2xl flex flex-col sm:flex-row gap-3">
                                {p.photoUrl && (
                                  <img src={p.photoUrl} alt={p.name} className="w-full sm:w-24 h-16 object-cover rounded-lg" />
                                )}
                                <div>
                                  <div className="flex items-center space-x-2">
                                    <Clock className="w-3.5 h-3.5 text-neutral-400" />
                                    <span className="text-xs font-bold text-neutral-500">{p.time}</span>
                                  </div>
                                  <h5 className="font-bold text-neutral-800 text-xs mt-0.5">{p.name}</h5>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                </div>
              )}
            </motion.div>
          )}

          {/* VIEW: TOURIST CHAT AI */}
          {activeTab === "ai" && (
            <motion.div 
              key="ai" 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col bg-white border border-neutral-200 rounded-3xl overflow-hidden shadow-sm h-[500px]"
            >
              {/* AI Chat Header */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 text-white flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 bg-white/20 rounded-lg text-white">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm tracking-tight">TuristX AI</h3>
                    <p className="text-[10px] text-blue-100">Персональный ИИ-гид</p>
                  </div>
                </div>
              </div>

              {/* Suggestions Chips Panel */}
              <div className="p-2 border-b border-neutral-100 bg-neutral-50 flex space-x-2 overflow-x-auto text-[10px] font-semibold text-neutral-600 shrink-0 select-none">
                <button 
                  onClick={() => handleSuggestionClick("Посоветуй премиальный 2-дневный тур по Самарканду")}
                  className="px-3 py-1 bg-white border rounded-full hover:bg-neutral-100 transition whitespace-nowrap"
                >
                  ✨ Тур по Самарканду
                </button>
                <button 
                  onClick={() => handleSuggestionClick("Расскажи историю площади Регистан")}
                  className="px-3 py-1 bg-white border rounded-full hover:bg-neutral-100 transition whitespace-nowrap"
                >
                  🏛️ Лекция Регистан
                </button>
                <button 
                  onClick={() => handleSuggestionClick("Где лучше поесть плов в Ташкенте?")}
                  className="px-3 py-1 bg-white border rounded-full hover:bg-neutral-100 transition whitespace-nowrap"
                >
                  🍲 Центр плова
                </button>
              </div>

              {/* Chat Container */}
              <div className="flex-grow p-4 space-y-3 overflow-y-auto bg-neutral-50 flex flex-col">
                {aiChat.map((chat, idx) => {
                  const isUser = chat.role === "user";
                  return (
                    <div key={idx} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                      <div className={`p-3 max-w-[85%] rounded-2xl shadow-sm text-xs leading-relaxed ${
                        isUser ? "bg-neutral-900 text-white" : "bg-white text-neutral-800 border"
                      }`}>
                        <p className="whitespace-pre-wrap">{chat.text}</p>
                      </div>
                    </div>
                  );
                })}
                {aiLoading && (
                  <div className="flex justify-start">
                    <div className="p-3 bg-white border rounded-2xl text-xs flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Control Input */}
              <div className="p-3 bg-white border-t border-neutral-100 flex space-x-2 shrink-0">
                <input 
                  type="text" 
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendAiMessage()}
                  placeholder={t("aiInputPlaceholder")}
                  className="flex-grow bg-neutral-100 border border-neutral-200 text-neutral-800 px-3 py-2.5 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                />
                <button 
                  onClick={handleSendAiMessage}
                  className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl scale-active transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* VIEW: TOURIST PROFILE */}
          {activeTab === "profile" && (
            <motion.div 
              key="profile" 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <h2 className="font-extrabold text-neutral-900 text-xl tracking-tight flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Настройки личного профиля
              </h2>

              <div className="bg-white border rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex items-center space-x-3 pb-3 border-b border-neutral-100">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-lg uppercase">
                    {profFirstName[0] || user?.email?.[0] || "U"}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-neutral-800">{profFirstName} {profLastName}</h4>
                    <p className="text-xs text-neutral-500">{user?.email}</p>
                  </div>
                </div>

                {profileSaved && (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-700 flex items-center space-x-2">
                    <UserCheck className="w-4 h-4" />
                    <span>Профиль успешно сохранен в базе данных!</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-neutral-400">{t("firstName")}</label>
                    <input 
                      type="text" 
                      value={profFirstName}
                      onChange={(e) => setProfFirstName(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 text-neutral-800 px-3 py-2 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none focus:bg-white transition"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-neutral-400">{t("lastName")}</label>
                    <input 
                      type="text" 
                      value={profLastName}
                      onChange={(e) => setProfLastName(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 text-neutral-800 px-3 py-2 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none focus:bg-white transition"
                    />
                  </div>
                  <div className="space-y-1.5 flex flex-col">
                    <label className="text-[10px] uppercase font-bold text-neutral-400">{t("gender")}</label>
                    <select 
                      value={profGender}
                      onChange={(e: any) => setProfGender(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 text-neutral-800 px-3 py-2 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none focus:bg-white transition"
                    >
                      <option value="male">{t("male")}</option>
                      <option value="female">{t("female")}</option>
                      <option value="other">{t("other")}</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-neutral-400">{t("birthYear")}</label>
                    <input 
                      type="number" 
                      value={profBirthYear}
                      onChange={(e) => setProfBirthYear(Number(e.target.value))}
                      className="w-full bg-neutral-50 border border-neutral-200 text-neutral-800 px-3 py-2 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none focus:bg-white transition"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-[10px] uppercase font-bold text-neutral-400">{t("phoneOrTelegram")}</label>
                    <input 
                      type="text" 
                      value={profPhoneOrTelegram}
                      onChange={(e) => setProfPhoneOrTelegram(e.target.value)}
                      placeholder="+99890XXXXXXX или @username"
                      className="w-full bg-neutral-50 border border-neutral-200 text-neutral-800 px-3 py-2 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none focus:bg-white transition"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-between">
                  <button 
                    onClick={handleSaveProfile}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/15 scale-active transition"
                  >
                    {t("saveProfile")}
                  </button>

                  <button 
                    onClick={() => auth.signOut()}
                    className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900 rounded-xl text-xs font-bold transition"
                  >
                    {t("signOut")}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Dynamic Booking Modal Widget */}
      <AnimatePresence>
        {selectedTour && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }} 
              animate={{ scale: 1, y: 0 }} 
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white border rounded-3xl p-6 w-full max-w-sm shadow-2xl relative overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b mb-4">
                <h3 className="font-extrabold text-neutral-900 text-sm leading-tight">{t("bookingModalTitle")}</h3>
                <button 
                  onClick={() => setSelectedTour(null)}
                  className="p-1 bg-neutral-100 hover:bg-neutral-200 rounded-full transition text-neutral-500"
                >
                  <XCircle className="w-5 h-5 pointer-events-none" />
                </button>
              </div>

              {bookingSuccess ? (
                <div className="text-center py-6 space-y-3">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-neutral-950 text-sm">Бронирование завершено!</h4>
                  <p className="text-xs text-neutral-400">Маршрут зарезервирован. Мы оповестили туристическое агентство и гида.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Summary */}
                  <div className="bg-neutral-50 p-3 rounded-2xl">
                    <h5 className="font-bold text-xs text-neutral-800 leading-tight">{selectedTour.title}</h5>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Лимит стоимости: ${selectedTour.price} на человека</p>
                  </div>

                  {/* Form */}
                  <div className="space-y-3 text-xs">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-neutral-400">{t("selectDate")}</label>
                      <select 
                        value={bookingDate} 
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full bg-neutral-50 border text-neutral-800 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 transition focus:bg-white"
                      >
                        {selectedTour.dates.map(date => (
                          <option key={date} value={date}>{date}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-neutral-400">ФИО Клиента</label>
                      <input 
                        type="text" 
                        value={bookingName} 
                        onChange={(e) => setBookingName(e.target.value)}
                        className="w-full bg-neutral-50 border text-neutral-800 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 transition"
                        placeholder="Алиев Элхан"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-neutral-400">Контактный телефон</label>
                      <input 
                        type="text" 
                        value={bookingPhone} 
                        onChange={(e) => setBookingPhone(e.target.value)}
                        className="w-full bg-neutral-50 border text-neutral-800 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 transition"
                        placeholder="+99890XXXXXXX"
                      />
                    </div>
                  </div>

                  {/* Booking execution triggers */}
                  <button 
                    onClick={handleCreateBooking}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold scale-active mt-2 transition"
                  >
                    {t("confirmBooking")}
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* iOS styled Fixed Navigation Bottom-Bar */}
      <nav id="bottom_nav" className="fixed bottom-0 left-0 right-0 z-30 bg-white/80 backdrop-blur-md border-t border-neutral-200/80 max-w-lg mx-auto rounded-t-2xl shadow-xl flex items-center justify-around py-3 px-2 safe-bottom">
        <button 
          onClick={() => setActiveTab("explore")}
          className={`flex flex-col items-center space-y-0.5 text-xs font-semibold select-none bg-transparent transition ${
            activeTab === "explore" ? "text-blue-600" : "text-neutral-400"
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-[9px]">{t("touristExplore")}</span>
        </button>

        <button 
          onClick={() => setActiveTab("bookings")}
          className={`flex flex-col items-center space-y-0.5 text-xs font-semibold select-none bg-transparent transition ${
            activeTab === "bookings" ? "text-blue-600" : "text-neutral-400"
          }`}
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[9px]">{t("touristBookings")}</span>
        </button>

        <button 
          onClick={() => setActiveTab("excursion")}
          className={`flex flex-col items-center space-y-0.5 text-xs font-semibold select-none bg-transparent transition ${
            activeTab === "excursion" ? "text-blue-600" : "text-neutral-400"
          }`}
        >
          <Key className="w-5 h-5" />
          <span className="text-[9px]">{t("touristExcursion")}</span>
        </button>

        <button 
          onClick={() => setActiveTab("ai")}
          className={`flex flex-col items-center space-y-0.5 text-xs font-semibold select-none bg-transparent transition ${
            activeTab === "ai" ? "text-blue-600" : "text-neutral-400"
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          <span className="text-[9px]">TuristX AI</span>
        </button>

        <button 
          onClick={() => setActiveTab("profile")}
          className={`flex flex-col items-center space-y-0.5 text-xs font-semibold select-none bg-transparent transition ${
            activeTab === "profile" ? "text-blue-600" : "text-neutral-400"
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[9px]">{t("touristProfile")}</span>
        </button>
      </nav>

    </div>
  );
}
