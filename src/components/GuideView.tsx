import { useState, useEffect, useRef } from "react";
import { 
  Plus, Play, LogOut, Check, Trash2, Send, MessageSquare, MapPin, 
  Users, Bell, Trash, RefreshCw, Layers, ShieldCheck, Compass, Users2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "../lib/i18n";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { 
  collection, doc, setDoc, updateDoc, deleteDoc, 
  onSnapshot, query, orderBy, serverTimestamp, getDocs, where
} from "firebase/firestore";
import { RoomType, MessageType, NewsAnnouncementType, ParticipantType, PlaceStop, TourType, BookingType } from "../types";
// @ts-ignore
import brandLogo from "../assets/images/brand_logo_turistx_1780685202289.png";

// Helper function to generate an 8-character random alphanumeric string
function generateRoomCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export default function GuideView() {
  const { t } = useTranslation();
  const [activeRoom, setActiveRoom] = useState<RoomType | null>(null);
  const [roomMessages, setRoomMessages] = useState<MessageType[]>([]);
  const [roomParticipants, setRoomParticipants] = useState<ParticipantType[]>([]);
  const [roomNews, setRoomNews] = useState<NewsAnnouncementType[]>([]);
  
  // Creation Form State
  const [placesList, setPlacesList] = useState<PlaceStop[]>([]);
  const [newPlaceName, setNewPlaceName] = useState("");
  const [newPlaceTime, setNewPlaceTime] = useState("");
  const [newPlacePhoto, setNewPlacePhoto] = useState("");

  // Room interaction states
  const [chatText, setChatText] = useState("");
  const [newsText, setNewsText] = useState("");
  const [showActiveRoomConsole, setShowActiveRoomConsole] = useState(false);
  const [sessTab, setSessTab] = useState<"chat" | "map" | "tourists">("chat");
  const [assignedTours, setAssignedTours] = useState<TourType[]>([]);
  const [matchingBookings, setMatchingBookings] = useState<BookingType[]>([]);

  const user = auth.currentUser;
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync existing active rooms on launch
  useEffect(() => {
    if (!user) return;
    const qRooms = collection(db, "rooms");
    const unsub = onSnapshot(qRooms, (snap) => {
      // Find space room where this guide is hosting
      const myRooms = snap.docs
        .map(d => ({ id: d.id, ...d.data() } as RoomType))
        .filter(r => r.guideId === user.uid && r.status === "active");
      
      if (myRooms.length > 0) {
        setActiveRoom(myRooms[0]);
        setShowActiveRoomConsole(true);
      } else {
        setActiveRoom(null);
        setShowActiveRoomConsole(false);
      }
    }, (err) => handleFirestoreError(err, OperationType.LIST, "rooms"));
    return () => unsub();
  }, [user]);

  // Sync room internals if there is an active session
  useEffect(() => {
    if (!activeRoom) return;

    // Direct Messages
    const msgRef = collection(db, `rooms/${activeRoom.id}/messages`);
    const qMsg = query(msgRef, orderBy("createdAt", "asc"));
    const unsubMsg = onSnapshot(qMsg, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as MessageType));
      setRoomMessages(list);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 200);
    }, (err) => handleFirestoreError(err, OperationType.LIST, `rooms/${activeRoom.id}/messages`));

    // Participants List
    const partRef = collection(db, `rooms/${activeRoom.id}/participants`);
    const unsubPart = onSnapshot(partRef, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as ParticipantType));
      setRoomParticipants(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, `rooms/${activeRoom.id}/participants`));

    // Announcements Feed
    const newsRef = collection(db, `rooms/${activeRoom.id}/news`);
    const qNews = query(newsRef, orderBy("createdAt", "desc"));
    const unsubNews = onSnapshot(qNews, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as NewsAnnouncementType));
      setRoomNews(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, `rooms/${activeRoom.id}/news`));

    return () => {
      unsubMsg();
      unsubPart();
      unsubNews();
    };
  }, [activeRoom]);

  // Synchronise assigned tours and customer bookings assigned to this guide
  useEffect(() => {
    if (!user) return;
    const qTours = query(collection(db, "tours"), where("guideId", "==", user.uid));
    const unsubTours = onSnapshot(qTours, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as TourType));
      setAssignedTours(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "tours"));

    const unsubBookings = onSnapshot(collection(db, "bookings"), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as BookingType));
      setMatchingBookings(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "bookings"));

    return () => {
      unsubTours();
      unsubBookings();
    };
  }, [user]);

  // Reject booking assigned to this guide
  const handleRejectBookingByGuide = async (bookingId: string) => {
    if (!confirm("Вы действительно хотите отклонить этого участника из вашего тура?")) return;
    try {
      await updateDoc(doc(db, "bookings", bookingId), {
        status: "cancelled"
      });
    } catch (e) {
      console.error("Error cancelling booking by guide:", e);
    }
  };

  // Room Creation Action
  const handleOpenRoom = async () => {
    if (!user) return;
    try {
      const generatedCode = generateRoomCode();
      const ref = doc(db, "rooms", generatedCode);
      
      const payload: RoomType = {
        id: generatedCode,
        guideId: user.uid,
        guideName: user.displayName || "Professional Guide",
        companyId: "comp_standalone",
        status: "active",
        route: placesList,
        createdAt: new Date()
      };

      await setDoc(ref, payload);
      setActiveRoom(payload);
      setShowActiveRoomConsole(true);
      setPlacesList([]);
      setNewPlaceName("");
      setNewPlaceTime("");
      setNewPlacePhoto("");
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "rooms");
    }
  };

  // Terminate active room
  const handleFinishExcursion = async () => {
    if (!activeRoom) return;
    if (!confirm("Вы действительно хотите завершить экскурсию? Это навсегда удалит комнату и всех участников.")) return;

    try {
      const rId = activeRoom.id;
      
      // Remove all participants documents
      const partDocs = await getDocs(collection(db, `rooms/${rId}/participants`));
      for (const d of partDocs.docs) {
        await deleteDoc(doc(db, `rooms/${rId}/participants`, d.id));
      }

      // Transition structure to completed, then delete room completely or set finished state
      await updateDoc(doc(db, "rooms", rId), { status: "completed" });
      await deleteDoc(doc(db, "rooms", rId));
      
      setActiveRoom(null);
      setShowActiveRoomConsole(false);
      setRoomMessages([]);
      setRoomParticipants([]);
      setRoomNews([]);
    } catch (e) {
      console.error(e);
    }
  };

  // Add stop inside active room in real-time
  const handleAddLiveStop = async () => {
    if (!newPlaceName.trim() || !newPlaceTime.trim() || !activeRoom) return;
    
    const newStop: PlaceStop = {
      id: Math.random().toString(),
      name: newPlaceName.trim(),
      time: newPlaceTime.trim(),
      photoUrl: newPlacePhoto.trim() || "https://images.unsplash.com/photo-1488646953014-85cb44e25828"
    };

    try {
      const updatedRoute = [...activeRoom.route, newStop];
      await updateDoc(doc(db, "rooms", activeRoom.id), {
        route: updatedRoute
      });
      
      // Update intermediate state
      setActiveRoom(prev => prev ? { ...prev, route: updatedRoute } : null);
      
      setNewPlaceName("");
      setNewPlaceTime("");
      setNewPlacePhoto("");
    } catch (e) {
      console.error("Live save path failed:", e);
    }
  };

  // Remove stop from route timeline in real-time
  const handleRemoveLiveStop = async (stopId: string) => {
    if (!activeRoom) return;
    
    try {
      const updatedRoute = activeRoom.route.filter(p => p.id !== stopId);
      await updateDoc(doc(db, "rooms", activeRoom.id), {
        route: updatedRoute
      });
      
      setActiveRoom(prev => prev ? { ...prev, route: updatedRoute } : null);
    } catch (e) {
      console.error(e);
    }
  };

  // Broadcast Notification
  const handlePublishAnnouncement = async () => {
    if (!newsText.trim() || !activeRoom) return;
    try {
      const ref = doc(collection(db, `rooms/${activeRoom.id}/news`));
      await setDoc(ref, {
        id: ref.id,
        text: newsText.trim(),
        createdAt: serverTimestamp()
      });
      setNewsText("");
    } catch (e) {
      console.error(e);
    }
  };

  // Live Tour Chat
  const handleSendChatMessage = async () => {
    if (!chatText.trim() || !activeRoom || !user) return;
    try {
      const ref = doc(collection(db, `rooms/${activeRoom.id}/messages`));
      await setDoc(ref, {
        id: ref.id,
        senderId: user.uid,
        senderName: user.displayName || "Guide Advisor",
        senderRole: "guide",
        text: chatText.trim(),
        createdAt: serverTimestamp()
      });
      setChatText("");
    } catch (e) {
      console.error(e);
    }
  };

  // Admin Kick tourist out of room
  const handleKickParticipant = async (participantId: string) => {
    if (!activeRoom) return;
    try {
      await deleteDoc(doc(db, `rooms/${activeRoom.id}/participants`, participantId));
    } catch (e) {
      console.error(e);
    }
  };

  // Creation setup timeline controls
  const handleLocalAddStop = () => {
    if (!newPlaceName.trim() || !newPlaceTime.trim()) return;
    const stop: PlaceStop = {
      id: Math.random().toString(),
      name: newPlaceName.trim(),
      time: newPlaceTime.trim(),
      photoUrl: newPlacePhoto.trim() || "https://images.unsplash.com/photo-1488646953014-85cb44e25828"
    };

    setPlacesList(prev => [...prev, stop]);
    setNewPlaceName("");
    setNewPlaceTime("");
    setNewPlacePhoto("");
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F5F7] text-gray-900 font-sans pb-10">
      
      {/* Background Orbs */}
      <div className="fixed top-0 right-0 w-[800px] h-[800px] bg-blue-100 rounded-full blur-[160px] opacity-60 pointer-events-none -z-10" />
      <div className="fixed bottom-0 left-0 w-[800px] h-[800px] bg-purple-100 rounded-full blur-[160px] opacity-60 pointer-events-none -z-10" />

      {/* Brand Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-8 mt-12 px-6 border-b border-gray-200/40">
        <div className="flex items-center space-x-6">
          <div className="w-14 h-14 bg-white rounded-full shrink-0 shadow-lg shadow-black/5 border border-white/50 flex items-center justify-center overflow-hidden">
            <img 
              src={brandLogo} 
              alt="TuristX AI Logo" 
              className="w-full h-full object-contain p-2 rounded-full"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h2 className="font-extrabold text-gray-950 text-2xl leading-tight">
              {t("guideDashboard")}
            </h2>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold font-mono">Guide Control Center</p>
          </div>
        </div>

        {/* LOGOUT BUTTON */}
        <button 
          onClick={() => auth.signOut()}
          className="flex items-center justify-center space-x-2 px-5 py-3 bg-white hover:bg-rose-50 border border-gray-200 hover:border-rose-200 text-gray-800 hover:text-rose-600 rounded-2xl text-xs font-extrabold transition-all duration-300 shadow-sm hover:shadow active:scale-[0.98] cursor-pointer self-start sm:self-auto shrink-0 animate-fade-in"
        >
          <LogOut className="w-4 h-4 text-rose-500 shrink-0 animate-pulse" />
          <span>{t("signOut")}</span>
        </button>
      </div>

      {!showActiveRoomConsole ? (
        <div className="space-y-8 px-6">
          {/* Dashboard Guide instructions card */}
          <div className="bg-gray-900 rounded-[32px] p-8 text-white shadow-xl space-y-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl"></div>
            <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase mb-2 inline-block">Guide Hub</span>
            <h3 className="text-xl font-bold tracking-tight">Запустите интерактивную сессию с туристами</h3>
            <p className="text-sm text-gray-300 max-w-md leading-relaxed">
              Вы можете за секунду сгенерировать уникальную комнату. Туристы войдут по полученному 8-значному коду, 
              смогут читать ваши новости, смотреть маршрут и точки пребывания, а также общаться в живом чате.
            </p>
          </div>

          {/* Creation card */}
          <div className="bg-white/70 backdrop-blur-3xl border border-white/50 rounded-[40px] p-8 shadow-[0_10px_30px_rgba(0,0,0,0.05)] space-y-6">
            <h3 className="font-bold text-gray-950 text-lg flex items-center gap-2 border-b border-gray-200 pb-4">
              <Compass className="w-6 h-6 text-blue-600" />
              {t("guideCreateRoom")}
            </h3>

            {/* Timeline Config */}
            <div className="space-y-3">
              <h4 className="font-bold text-neutral-400 uppercase text-[10px] tracking-wide">Заполните ключевые точки маршрута</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input 
                  type="text" 
                  value={newPlaceName}
                  onChange={(e) => setNewPlaceName(e.target.value)}
                  placeholder={t("placeName")}
                  className="bg-neutral-50 border sm:col-span-1 rounded-xl p-2 focus:ring-1 focus:ring-blue-500 transition text-xs"
                />
                <input 
                  type="text" 
                  value={newPlaceTime}
                  onChange={(e) => setNewPlaceTime(e.target.value)}
                  placeholder={t("placeTime")}
                  className="bg-neutral-50 border rounded-xl p-2 focus:ring-1 focus:ring-blue-500 transition text-xs"
                />
                <input 
                  type="text" 
                  value={newPlacePhoto}
                  onChange={(e) => setNewPlacePhoto(e.target.value)}
                  placeholder={t("placePhotoUrl")}
                  className="bg-neutral-50 border rounded-xl p-2 focus:ring-1 focus:ring-blue-500 transition text-xs"
                />
              </div>

              <button 
                onClick={handleLocalAddStop}
                className="px-4 py-2 bg-neutral-900 border text-white rounded-xl font-semibold scale-active transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{t("addPlace")}</span>
              </button>
            </div>

            {/* Configured stops list */}
            {placesList.length > 0 && (
              <div className="bg-neutral-50 p-4 rounded-2xl border space-y-2">
                <h5 className="font-bold text-neutral-500 uppercase text-[9px] tracking-widest mb-1">Спланированный маршрут:</h5>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {placesList.map((stop, i) => (
                    <div key={stop.id} className="flex items-center justify-between bg-white border p-2 rounded-xl">
                      <div className="flex items-center space-x-2">
                        <span className="w-5 h-5 bg-blue-100 text-blue-600 font-bold rounded-full flex items-center justify-center text-[10px]">{i+1}</span>
                        <div className="text-[11px]">
                          <span className="font-bold text-neutral-800">{stop.name}</span>
                          <span className="text-neutral-400 font-mono ml-2">({stop.time})</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => setPlacesList(placesList.filter(item => item.id !== stop.id))}
                        className="text-rose-600 hover:text-rose-700 bg-transparent"
                      >
                        <Trash2 className="w-4 h-4 pointer-events-none" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2">
              <button 
                onClick={handleOpenRoom}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/15 scale-active transition flex items-center gap-1.5"
              >
                <Play className="w-4 h-4" />
                <span>{t("createRoomBtn")}</span>
              </button>
            </div>
          </div>

          {/* ASSIGNED TOURS & DELEGATED BOOKINGS AREA */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* ASSIGNED TOURS CARD */}
            <div className="bg-white/70 backdrop-blur-3xl border border-white/50 rounded-[40px] p-8 shadow-[0_10px_30px_rgba(0,0,0,0.05)] space-y-4">
              <h3 className="font-bold text-gray-950 text-base flex items-center gap-2 border-b border-gray-200 pb-3">
                <Compass className="w-5 h-5 text-blue-600 animate-spin-slow" />
                <span>Мои закрепленные тур-пакеты ({assignedTours.length})</span>
              </h3>

              {assignedTours.length === 0 ? (
                <p className="text-xs text-neutral-400 py-4 text-center">Агентство пока не назначило вам активные туры.</p>
              ) : (
                <div className="space-y-3">
                  {assignedTours.map(t => {
                    const tourBookings = matchingBookings.filter(b => b.tourId === t.id && b.status !== "cancelled");
                    const maxCap = t.maxPeople || 0;
                    return (
                      <div key={t.id} className="p-3 bg-neutral-50 rounded-2xl border border-neutral-150/40">
                        <h4 className="font-bold text-xs text-neutral-800">{t.title}</h4>
                        <p className="text-[10px] text-neutral-500 line-clamp-1 mt-0.5">{t.description}</p>
                        <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono font-bold">
                          <span className="text-blue-600">${t.price}</span>
                          <span className="px-2 py-0.5 rounded bg-white border">
                            Загрузка: {tourBookings.length} / {maxCap > 0 ? maxCap : "∞"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* MANAGED CLIENT BOOKINGS (REJECT THEM HERE!) */}
            <div className="bg-white/70 backdrop-blur-3xl border border-white/50 rounded-[40px] p-8 shadow-[0_10px_30px_rgba(0,0,0,0.05)] space-y-4">
              <h3 className="font-bold text-gray-950 text-base flex items-center gap-2 border-b border-gray-200 pb-3">
                <Users2 className="w-5 h-5 text-indigo-600" />
                <span>Бронирования и состав групп</span>
              </h3>

              {assignedTours.length === 0 ? (
                <p className="text-xs text-neutral-400 py-4 text-center">Нет назначенных туров для просмотра участников.</p>
              ) : (
                <div className="space-y-3">
                  {(() => {
                    const myTourIds = assignedTours.map(t => t.id);
                    const relevantBookings = matchingBookings.filter(b => myTourIds.includes(b.tourId));

                    if (relevantBookings.length === 0) {
                      return <p className="text-xs text-neutral-400 py-4 text-center">Зарегистрированных участников пока нет.</p>;
                    }

                    return relevantBookings.map(b => {
                      const associatedTour = assignedTours.find(t => t.id === b.tourId);
                      return (
                        <div key={b.id} className="p-3 bg-neutral-50 rounded-2xl border border-neutral-150/40 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <h5 className="font-bold text-xs text-neutral-800">{b.touristName}</h5>
                                <p className="text-[10px] text-neutral-500 font-mono italic">{b.touristPhone}</p>
                              </div>
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded font-mono ${
                                b.status === "approved" 
                                  ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                                  : b.status === "cancelled"
                                  ? "bg-rose-50 text-rose-600 border border-rose-100"
                                  : "bg-amber-50 text-amber-600 border border-amber-100"
                              }`}>
                                {b.status?.toUpperCase() || "PENDING"}
                              </span>
                            </div>
                            <p className="text-[10px] text-neutral-600 mt-1.5 font-semibold">
                              Тур: <span className="text-neutral-800">{associatedTour?.title || b.tourTitle}</span>
                            </p>
                            <p className="text-[9px] text-neutral-400 font-mono mt-0.5">Дата: {b.date}</p>
                          </div>

                          {b.status !== "cancelled" && (
                            <button
                              onClick={() => handleRejectBookingByGuide(b.id)}
                              className="self-end px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 hover:text-rose-700 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer"
                            >
                              Отклонить участника
                            </button>
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border rounded-3xl overflow-hidden shadow-md flex flex-col min-h-[500px]">
          
          {/* Active room console header */}
          <div className="bg-neutral-900 p-4 text-white flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-500 text-white rounded-xl animate-pulse">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest block">АКТИВНАЯ ЭКСКУРСИЯ</span>
                <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2">
                  Код: <span className="font-mono text-white select-all">{activeRoom.id}</span>
                </h3>
              </div>
            </div>

            <button 
              onClick={handleFinishExcursion}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-500/20 transition"
            >
              {t("finishExcursion")}
            </button>
          </div>

          {/* Quick Broadcast Notification Bar */}
          <div className="bg-neutral-50 px-4 py-3 border-b flex flex-col sm:flex-row gap-2 shrink-0">
            <input 
              type="text" 
              value={newsText}
              onChange={(e) => setNewsText(e.target.value)}
              placeholder={t("announcementPlaceholder")}
              className="flex-grow bg-white border border-neutral-200 text-neutral-800 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
            />
            <button 
              onClick={handlePublishAnnouncement}
              className="px-4 py-1.5 bg-neutral-950 hover:bg-neutral-900 border text-white rounded-xl text-xs font-medium scale-active transition flex items-center justify-center gap-1.5"
            >
              <Bell className="w-4 h-4" />
              <span>Опубликовать</span>
            </button>
          </div>

          {/* Tabs: Live Chat vs Timeline vs Participants */}
          <div className="flex border-b border-neutral-200 h-10 bg-neutral-50 px-2 shrink-0">
            <button 
              onClick={() => setSessTab("chat")}
              className={`px-4 text-xs font-bold transition border-b-2 ${
                sessTab === "chat" ? "border-blue-600 text-blue-600" : "border-transparent text-neutral-500"
              }`}
            >
              {t("chatTab")} ({roomMessages.length})
            </button>
            <button 
              onClick={() => setSessTab("map")}
              className={`px-4 text-xs font-bold transition border-b-2 ${
                sessTab === "map" ? "border-blue-600 text-blue-600" : "border-transparent text-neutral-500"
              }`}
            >
              Спланировать точки ({activeRoom.route.length})
            </button>
            <button 
              onClick={() => setSessTab("tourists")}
              className={`px-4 text-xs font-bold transition border-b-2 ${
                sessTab === "tourists" ? "border-blue-600 text-blue-600" : "border-transparent text-neutral-500"
              }`}
            >
              {t("participants")} ({roomParticipants.length})
            </button>
          </div>

          {/* TABS BODY */}
          <div className="flex-grow overflow-y-auto min-h-[300px]">

            {/* TAB: CHAT */}
            {sessTab === "chat" && (
              <div className="flex flex-col h-full bg-neutral-50">
                <div className="flex-grow p-4 space-y-3 h-[250px] overflow-y-auto">
                  {roomMessages.length === 0 ? (
                    <p className="text-center text-xs text-neutral-400 py-12">В чате пока нет сообщений.</p>
                  ) : (
                    roomMessages.map(msg => {
                      const isMe = msg.senderId === user?.uid;
                      return (
                        <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                          <div className={`max-w-[80%] rounded-2xl p-2.5 shadow-sm text-xs ${
                            isMe ? "bg-neutral-900 text-white" : "bg-white text-neutral-800 border"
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

                {/* Sender */}
                <div className="p-3 bg-white border-t border-neutral-200 flex space-x-2 shrink-0">
                  <input 
                    type="text" 
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendChatMessage()}
                    placeholder="Напишите туристам..."
                    className="flex-grow bg-neutral-100 border border-neutral-200 text-neutral-800 px-3 py-2 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                  />
                  <button 
                    onClick={handleSendChatMessage}
                    className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl scale-active transition"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* TAB: DYNAMIC ROUTE MAP & PLANNING */}
            {sessTab === "map" && (
              <div className="p-5 space-y-5 bg-white h-full">
                <div className="flex items-center justify-between border-b pb-2">
                  <h4 className="font-bold text-xs uppercase text-neutral-400">Управление точками маршрута Live</h4>
                </div>

                {/* Edit map layout inline */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-neutral-50 p-3.5 rounded-2xl border text-xs">
                  <input 
                    type="text" 
                    value={newPlaceName}
                    onChange={(e) => setNewPlaceName(e.target.value)}
                    placeholder="Название места"
                    className="bg-white border rounded-xl p-2 focus:ring-1 focus:ring-blue-500 transition"
                  />
                  <input 
                    type="text" 
                    value={newPlaceTime}
                    onChange={(e) => setNewPlaceTime(e.target.value)}
                    placeholder="Время пребывания (14:30)"
                    className="bg-white border rounded-xl p-2 focus:ring-1 focus:ring-blue-500 transition"
                  />
                  <input 
                    type="text" 
                    value={newPlacePhoto}
                    onChange={(e) => setNewPlacePhoto(e.target.value)}
                    placeholder="Фото URL (прямая ссылка)"
                    className="bg-white border rounded-xl p-2 focus:ring-1 focus:ring-blue-500 transition"
                  />
                  <button 
                    onClick={handleAddLiveStop}
                    className="md:col-span-3 py-2 bg-neutral-900 border text-white rounded-xl font-bold hover:bg-neutral-800 scale-active transition text-xs"
                  >
                    + Добавить точку на лету
                  </button>
                </div>

                {/* Route stops listed */}
                {activeRoom.route.length === 0 ? (
                  <p className="text-center text-xs text-neutral-400 py-6">В маршруте нет ни одной точки.</p>
                ) : (
                  <div className="divide-y max-h-64 overflow-y-auto select-none">
                    {activeRoom.route.map((p, idx) => (
                      <div key={p.id} className="flex items-center justify-between py-3">
                        <div className="flex items-center space-x-3.5">
                          {p.photoUrl && (
                            <img src={p.photoUrl} alt={p.name} className="w-14 h-10 object-cover rounded-lg" />
                          )}
                          <div>
                            <span className="text-[10px] bg-neutral-100 text-neutral-500 font-bold px-1.5 py-0.5 rounded mr-1">#{idx+1}</span>
                            <span className="text-xs text-neutral-400 font-mono italic">{p.time}</span>
                            <h5 className="font-bold text-xs text-neutral-800 mt-0.5">{p.name}</h5>
                          </div>
                        </div>

                        <button 
                          onClick={() => handleRemoveLiveStop(p.id)}
                          className="p-1 px-2.5 bg-rose-50 border border-thin hover:bg-rose-100 border-rose-200 text-rose-600 rounded-lg text-xs font-semibold"
                        >
                          Убрать
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: TOURISTS / MODERATE */}
            {sessTab === "tourists" && (
              <div className="p-4 bg-white h-full space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h4 className="font-bold text-xs uppercase text-neutral-400">Список подключенных туристов</h4>
                  <span className="text-xs text-blue-600 font-bold">{roomParticipants.length} вошли в комнату</span>
                </div>

                {roomParticipants.length === 0 ? (
                  <div className="text-center py-12 text-neutral-400 text-xs">
                    <Users2 className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
                    <p>Туристы пока не подключились к группе.</p>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Поделитесь 8-значным паролем комнаты: <span className="font-mono font-bold text-neutral-700">{activeRoom.id}</span></p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {roomParticipants.map(tourist => (
                      <div key={tourist.id} className="flex items-center justify-between border p-3 rounded-2xl bg-neutral-50 hover:bg-neutral-100/50 transition">
                        <div>
                          <h5 className="font-bold text-xs text-neutral-800">{tourist.name}</h5>
                          <span className="text-[10px] text-neutral-400 block">{tourist.phoneOrTelegram}</span>
                        </div>

                        <button 
                          onClick={() => handleKickParticipant(tourist.id)}
                          className="px-2.5 py-1 text-rose-600 hover:text-white bg-white/40 hover:bg-rose-600 border border-rose-200/80 rounded-xl text-[10px] font-bold transition scale-active"
                        >
                          {t("kick")}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
