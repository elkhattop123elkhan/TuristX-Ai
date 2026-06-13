import { useState, useEffect } from "react";
import { 
  Plus, Play, Check, Trash2, ShieldAlert, Award, FileText, Calendar, 
  Map, BarChart2, DollarSign, Activity, Users, Globe, Trash, Settings,
  LogOut, Edit
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "../lib/i18n";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { 
  collection, query, where, onSnapshot, doc, setDoc, 
  deleteDoc, updateDoc, getDocs, getDoc 
} from "firebase/firestore";
import { TourType, BookingType, UserProfile, CompanyType } from "../types";
// @ts-ignore
import brandLogo from "../assets/images/brand_logo_turistx_1780685202289.png";

export default function CompanyView() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"profile" | "guides" | "tours" | "bookings" | "analytics">("profile");

  // Dynamic Company Details
  const [companyProfile, setCompanyProfile] = useState<CompanyType | null>(null);
  const [compName, setCompName] = useState("");
  const [compRep, setCompRep] = useState("");
  const [compSocials, setCompSocials] = useState({ telegram: "", whatsapp: "", phone: "", website: "" });
  const [priceItemCount, setPriceItemCount] = useState("");
  const [priceItems, setPriceItems] = useState<string[]>([]);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Guide Management States
  const [guidesList, setGuidesList] = useState<UserProfile[]>([]);
  const [newGuideName, setNewGuideName] = useState("");
  const [newGuideLastName, setNewGuideLastName] = useState("");
  const [newGuideEmail, setNewGuideEmail] = useState("");
  const [guideSuccessMessage, setGuideSuccessMessage] = useState("");

  // Tours States
  const [myTours, setMyTours] = useState<TourType[]>([]);
  const [newTourTitle, setNewTourTitle] = useState("");
  const [newTourDesc, setNewTourDesc] = useState("");
  const [newTourRoute, setNewTourRoute] = useState("");
  const [newTourPrice, setNewTourPrice] = useState<number>(100);
  const [newTourDates, setNewTourDates] = useState(""); // Comma split e.g. "2026-06-10, 2026-06-15"
  const [newTourPhoto, setNewTourPhoto] = useState("");
  const [newTourMaxPeople, setNewTourMaxPeople] = useState<number>(15);
  const [newTourGuideId, setNewTourGuideId] = useState<string>("");
  const [editingTourId, setEditingTourId] = useState<string | null>(null);
  const [tourSuccessMessage, setTourSuccessMessage] = useState("");

  // Inbound Bookings Manager
  const [inboundBookings, setInboundBookings] = useState<BookingType[]>([]);

  // Simulation Metrics Counters (for SVG Analytics)
  const [liveStreamRate, setLiveStreamRate] = useState(45); // Current simulated database operations/sec
  
  const user = auth.currentUser;

  // Real-time server load fluctuations simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveStreamRate(Math.floor(Math.random() * 25) + 35);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Sync company record based on representative email
  useEffect(() => {
    if (!user) return;
    
    const qCompanies = query(collection(db, "companies"), where("email", "==", user.email));
    const unsub = onSnapshot(qCompanies, (snap) => {
      if (!snap.empty) {
        const d = snap.docs[0].data() as CompanyType;
        const cId = snap.docs[0].id;
        const fullProfile = { id: cId, ...d };
        setCompanyProfile(fullProfile);
        setCompName(fullProfile.name || "");
        setCompRep(fullProfile.representativeName || "");
        setCompSocials({
          telegram: fullProfile.socials?.telegram || "",
          whatsapp: fullProfile.socials?.whatsapp || "",
          phone: fullProfile.socials?.phone || "",
          website: fullProfile.socials?.website || ""
        });
        setPriceItems(fullProfile.priceLists || []);
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, "companies"));

    return () => unsub();
  }, [user]);

  // Sync guides associated with this company
  useEffect(() => {
    if (!companyProfile) return;
    
    // Query users collection where role is guide and companyId matches
    const qGuides = query(
      collection(db, "users"), 
      where("role", "==", "guide"), 
      where("companyId", "==", companyProfile.id)
    );

    const unsub = onSnapshot(qGuides, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile));
      setGuidesList(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "users"));

    return () => unsub();
  }, [companyProfile]);

  // Sync tours uploaded by this company
  useEffect(() => {
    if (!companyProfile) return;
    const qTours = query(collection(db, "tours"), where("companyId", "==", companyProfile.id));
    const unsub = onSnapshot(qTours, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as TourType));
      setMyTours(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "tours"));
    return () => unsub();
  }, [companyProfile]);

  // Sync bookings directed to this company's tours
  useEffect(() => {
    if (!companyProfile) return;
    const qBookings = query(collection(db, "bookings"), where("companyId", "==", companyProfile.id));
    const unsub = onSnapshot(qBookings, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as BookingType));
      list.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
      setInboundBookings(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "bookings"));
    return () => unsub();
  }, [companyProfile]);

  // Save Settings Changes
  const handleSaveSettings = async () => {
    if (!companyProfile) return;

    try {
      await updateDoc(doc(db, "companies", companyProfile.id), {
        name: compName,
        representativeName: compRep,
        socials: compSocials,
        priceLists: priceItems
      });

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  // Add guide directly mapped under this company
  const handleAddGuide = async () => {
    if (!newGuideName.trim() || !newGuideLastName.trim() || !newGuideEmail.trim() || !companyProfile) return;
    
    try {
      // Save guide placeholder in users collection using their email as key so that upon auth registration they synchronize!
      const emailId = newGuideEmail.trim().toLowerCase();
      const ref = doc(db, "users", emailId); // Lookup can match on email
      
      const guideData = {
        id: emailId, // placeholder ID matching email lookup
        firstName: newGuideName.trim(),
        lastName: newGuideLastName.trim(),
        email: emailId,
        role: "guide",
        status: "active",
        companyId: companyProfile.id,
        createdAt: new Date()
      };

      await setDoc(ref, guideData);
      setGuideSuccessMessage("Гид успешно добавлен в систему!");
      setNewGuideName("");
      setNewGuideLastName("");
      setNewGuideEmail("");

      setTimeout(() => setGuideSuccessMessage(""), 4000);
    } catch (e) {
      console.error("Failed adding guide profile:", e);
    }
  };

  // Terminate Guide Association
  const handleRemoveGuide = async (guideId: string) => {
    if (!confirm("Вы уверены, что хотите лишить гида полномочий и отвязать его от вашей компании?")) return;
    try {
      await deleteDoc(doc(db, "users", guideId));
    } catch (e) {
      console.error(e);
    }
  };

  // Create or Update Tour Package
  const handleCreateTour = async () => {
    if (!newTourTitle.trim() || !newTourDesc.trim() || !companyProfile) return;
    
    // Split dates by comma
    const parsedDates = newTourDates
      .split(",")
      .map(item => item.trim())
      .filter(item => item.length > 0);

    if (parsedDates.length === 0) {
      parsedDates.push(new Date().toISOString().split("T")[0]); // Default today
    }

    // Get selected guide's details
    const selectedGuide = guidesList.find(g => g.id === newTourGuideId);
    const guideName = selectedGuide ? `${selectedGuide.firstName} ${selectedGuide.lastName}`.trim() : "";

    try {
      const isEditing = !!editingTourId;
      const targetId = isEditing ? editingTourId : doc(collection(db, "tours")).id;
      const ref = doc(db, "tours", targetId);
      
      const payload: TourType = {
        id: targetId,
        companyId: companyProfile.id,
        title: newTourTitle.trim(),
        description: newTourDesc.trim(),
        routeDescription: newTourRoute.trim(),
        price: Number(newTourPrice),
        dates: parsedDates,
        maxPeople: newTourMaxPeople > 0 ? Number(newTourMaxPeople) : 0,
        guideId: newTourGuideId || "",
        guideName: guideName || "",
        photoUrl: newTourPhoto.trim() || "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7",
        createdAt: isEditing 
          ? (myTours.find(t => t.id === targetId)?.createdAt || new Date()) 
          : new Date()
      };

      await setDoc(ref, payload);
      setTourSuccessMessage(isEditing ? "Тур пакет успешно изменен!" : "Тур пакет успешно добавлен!");
      
      // Reset inputs
      setNewTourTitle("");
      setNewTourDesc("");
      setNewTourRoute("");
      setNewTourPrice(100);
      setNewTourDates("");
      setNewTourPhoto("");
      setNewTourMaxPeople(15);
      setNewTourGuideId("");
      setEditingTourId(null);

      setTimeout(() => setTourSuccessMessage(""), 4000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "tours");
    }
  };

  const startEditingTour = (tour: TourType) => {
    setEditingTourId(tour.id);
    setNewTourTitle(tour.title);
    setNewTourDesc(tour.description);
    setNewTourRoute(tour.routeDescription || "");
    setNewTourPrice(tour.price);
    setNewTourDates(tour.dates.join(", "));
    setNewTourPhoto(tour.photoUrl || "");
    setNewTourMaxPeople(tour.maxPeople || 15);
    setNewTourGuideId(tour.guideId || "");
  };

  const cancelEditingTour = () => {
    setEditingTourId(null);
    setNewTourTitle("");
    setNewTourDesc("");
    setNewTourRoute("");
    setNewTourPrice(100);
    setNewTourDates("");
    setNewTourPhoto("");
    setNewTourMaxPeople(15);
    setNewTourGuideId("");
  };

  // Delete tour
  const handleDeleteTour = async (tourId: string) => {
    if (!confirm("Вы действительно хотите полностью удалить этот тур?")) return;
    try {
      await deleteDoc(doc(db, "tours", tourId));
    } catch (e) {
      console.error(e);
    }
  };

  // Bookings Approval Tracker
  const handleBookingDecision = async (bookingId: string, decision: "approved" | "cancelled") => {
    try {
      await updateDoc(doc(db, "bookings", bookingId), {
        status: decision
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddPriceItem = () => {
    if (!priceItemCount.trim()) return;
    setPriceItems([...priceItems, priceItemCount.trim()]);
    setPriceItemCount("");
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F5F7] text-gray-900 font-sans pb-12">
      
      {/* Background Orbs */}
      <div className="fixed top-0 right-0 w-[800px] h-[800px] bg-blue-100 rounded-full blur-[160px] opacity-60 pointer-events-none -z-10" />
      <div className="fixed bottom-0 left-0 w-[800px] h-[800px] bg-purple-100 rounded-full blur-[160px] opacity-60 pointer-events-none -z-10" />

      {/* Brand Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-8 mt-12 px-8 border-b border-gray-200/40">
        <div className="flex items-center space-x-6">
          <div className="w-16 h-16 p-2 bg-white rounded-full shrink-0 shadow-lg shadow-black/5 border border-white/50 flex items-center justify-center overflow-hidden">
            <img 
              src={brandLogo} 
              alt="TuristX AI Logo" 
              className="w-full h-full object-contain rounded-full"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h2 className="font-extrabold text-gray-950 text-2xl leading-tight">
              {companyProfile ? companyProfile.name : "Кабинет Агентства"}
            </h2>
            <p className="text-sm text-gray-500 uppercase tracking-widest font-semibold font-mono">Representative Console</p>
          </div>
        </div>

        {/* LOGOUT BUTTON */}
        <button 
          onClick={() => auth.signOut()}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-white hover:bg-rose-50 border border-gray-200 hover:border-rose-200 text-gray-800 hover:text-rose-600 rounded-2xl text-xs font-extrabold transition-all duration-300 shadow-sm hover:shadow active:scale-[0.98] cursor-pointer self-start sm:self-auto shrink-0"
        >
          <LogOut className="w-4 h-4 text-rose-500 shrink-0 animate-pulse" />
          <span>{t("signOut")}</span>
        </button>
      </div>

      {companyProfile?.status === "frozen" ? (
        <div className="p-12 bg-rose-50 border border-rose-200 rounded-[40px] text-center text-rose-800 space-y-4 shadow-lg shadow-rose-200/50 mx-6">
          <ShieldAlert className="w-16 h-16 text-rose-600 mx-auto" />
          <h3 className="font-bold text-lg">Компания Заморожена!</h3>
          <p className="text-sm max-w-lg mx-auto">Ваша компания была заблокирована суперадминистратором системы TuristX AI в связи с неоплатой услуг либо нарушением кодекса. Ваши туры временно скрыты с веб-сайта для туристов.</p>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row gap-8 px-6">
          
          {/* Sidebar Tabs */}
          <aside className="w-full md:w-64 shrink-0 flex flex-row md:flex-col overflow-x-auto md:overflow-visible gap-3 pb-4 md:pb-0 select-none font-semibold">
            <button 
              onClick={() => setActiveTab("profile")}
              className={`px-6 py-4 text-sm rounded-2xl transition text-left whitespace-nowrap flex items-center gap-3 ${
                activeTab === "profile" ? "bg-white text-gray-950 shadow-sm border border-white/50" : "hover:bg-white/50 text-gray-600"
              }`}
            >
              <Settings className="w-5 h-5 animate-spin-slow" />
              <span>{t("companyProfile")}</span>
            </button>
            <button 
              onClick={() => setActiveTab("guides")}
              className={`px-4 py-2.5 text-xs rounded-xl transition text-left whitespace-nowrap flex items-center gap-2 ${
                activeTab === "guides" ? "bg-blue-600 text-white shadow-md shadow-blue-500/10" : "hover:bg-neutral-200/50 text-neutral-600"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>{t("companyGuides")}</span>
            </button>
            <button 
              onClick={() => setActiveTab("tours")}
              className={`px-4 py-2.5 text-xs rounded-xl transition text-left whitespace-nowrap flex items-center gap-2 ${
                activeTab === "tours" ? "bg-blue-600 text-white shadow-md shadow-blue-500/10" : "hover:bg-neutral-200/50 text-neutral-600"
              }`}
            >
              <Map className="w-4 h-4" />
              <span>{t("companyTours")}</span>
            </button>
            <button 
              onClick={() => setActiveTab("bookings")}
              className={`px-4 py-2.5 text-xs rounded-xl transition text-left whitespace-nowrap flex items-center gap-2 ${
                activeTab === "bookings" ? "bg-blue-600 text-white shadow-md shadow-blue-500/10" : "hover:bg-neutral-200/50 text-neutral-600"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>{t("companyBookings")}</span>
            </button>
            <button 
              onClick={() => setActiveTab("analytics")}
              className={`px-4 py-2.5 text-xs rounded-xl transition text-left whitespace-nowrap flex items-center gap-2 ${
                activeTab === "analytics" ? "bg-blue-600 text-white shadow-md shadow-blue-500/10" : "hover:bg-neutral-200/50 text-neutral-600"
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              <span>{t("companyAnalytics")}</span>
            </button>

            {/* Sidebar Logout helper button */}
            <hr className="border-gray-200 my-2 hidden md:block" />
            <button 
              onClick={() => auth.signOut()}
              className="px-4 py-2.5 text-xs text-red-600 hover:text-red-700 hover:bg-red-50/50 rounded-xl transition text-left whitespace-nowrap flex items-center gap-2 cursor-pointer font-bold border border-transparent hover:border-red-100"
            >
              <LogOut className="w-4 h-4 text-red-500 shrink-0" />
              <span>{t("signOut")}</span>
            </button>
          </aside>

          {/* Core subview rendering */}
          <section className="flex-grow">
            <AnimatePresence mode="wait">

              {/* VIEW: SETTINGS PROFILE */}
              {activeTab === "profile" && (
                <motion.div 
                  key="profile" 
                  initial={{ opacity: 0, x: 10 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -10 }}
                  className="bg-white border text-xs border-neutral-200 rounded-3xl p-6 shadow-sm space-y-4"
                >
                  <h3 className="font-bold text-sm text-neutral-800 border-b pb-2">Компания Настройки профиля</h3>
                  
                  {savedSuccess && (
                    <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-700 font-semibold mb-2">Настройки успешно обновлены в базе!</div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 col-span-2">
                      <label className="text-[10px] uppercase font-bold text-neutral-400">Название Туристической Компании</label>
                      <input 
                        type="text" 
                        value={compName}
                        onChange={(e) => setCompName(e.target.value)}
                        className="w-full bg-neutral-50 border rounded-xl p-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none focus:bg-white text-xs text-neutral-800"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold text-neutral-400">Имя и Фамилия Представителя</label>
                      <input 
                        type="text" 
                        value={compRep}
                        onChange={(e) => setCompRep(e.target.value)}
                        className="w-full bg-neutral-50 border rounded-xl p-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none focus:bg-white text-xs text-neutral-800"
                      />
                    </div>
                    <div className="space-y-1.5 flex flex-col justify-end">
                      <label className="text-[10px] uppercase font-bold text-neutral-400">Контактный Email представителя</label>
                      <input 
                        type="text" 
                        value={companyProfile?.email || ""}
                        disabled
                        className="w-full bg-neutral-100 border text-neutral-400 rounded-xl p-2.5 text-xs select-none"
                      />
                    </div>
                  </div>

                  {/* Social links */}
                  <div className="space-y-3 pt-2">
                    <h4 className="font-bold text-[10px] uppercase text-neutral-400">Ссылки на Соцсети</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <input 
                        type="text" 
                        placeholder="Telegram Username (e.g., @my_agency)"
                        value={compSocials.telegram}
                        onChange={(e) => setCompSocials({ ...compSocials, telegram: e.target.value })}
                        className="bg-neutral-50 border rounded-lg p-2 focus:ring-1 focus:ring-blue-500 text-neutral-800"
                      />
                      <input 
                        type="text" 
                        placeholder="WhatsApp Link"
                        value={compSocials.whatsapp}
                        onChange={(e) => setCompSocials({ ...compSocials, whatsapp: e.target.value })}
                        className="bg-neutral-50 border rounded-lg p-2 focus:ring-1 focus:ring-blue-500 text-neutral-800"
                      />
                      <input 
                        type="text" 
                        placeholder="Официальный телефон"
                        value={compSocials.phone}
                        onChange={(e) => setCompSocials({ ...compSocials, phone: e.target.value })}
                        className="bg-neutral-50 border rounded-lg p-2 focus:ring-1 focus:ring-blue-500 text-neutral-800"
                      />
                      <input 
                        type="text" 
                        placeholder="Веб-сайт"
                        value={compSocials.website}
                        onChange={(e) => setCompSocials({ ...compSocials, website: e.target.value })}
                        className="bg-neutral-50 border rounded-lg p-2 focus:ring-1 focus:ring-blue-500 text-neutral-800"
                      />
                    </div>
                  </div>

                  {/* Price Lists options */}
                  <div className="space-y-3 pt-2">
                    <h4 className="font-bold text-[10px] uppercase text-neutral-400">Прайс-листы услуг</h4>
                    <div className="flex space-x-2">
                      <input 
                        type="text" 
                        value={priceItemCount}
                        onChange={(e) => setPriceItemCount(e.target.value)}
                        placeholder="Например: Аренда автобуса - $150 в день"
                        className="flex-grow bg-neutral-50 border text-neutral-800 rounded-lg p-2 text-xs"
                      />
                      <button 
                        onClick={handleAddPriceItem}
                        className="px-4 py-2 bg-neutral-900 border text-white rounded-lg text-xs font-semibold scale-active transition"
                      >
                        Добавить
                      </button>
                    </div>

                    <div className="space-y-1 mt-2">
                      {priceItems.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-neutral-50 border p-2 rounded-lg text-neutral-700">
                          <span>{item}</span>
                          <button 
                            onClick={() => setPriceItems(priceItems.filter((_, i) => i !== idx))}
                            className="text-rose-600 hover:text-rose-700 pointer-events-auto bg-transparent border-none p-0"
                          >
                            <Trash2 className="w-4 h-4 pointer-events-none" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <button 
                      onClick={handleSaveSettings}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/15 scale-active transition"
                    >
                      Сохранить настройки
                    </button>
                  </div>
                </motion.div>
              )}

              {/* VIEW: MANAGE GUIDES */}
              {activeTab === "guides" && (
                <motion.div 
                  key="guides" 
                  initial={{ opacity: 0, x: 10 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  {/* Register Guide form */}
                  <div className="bg-white border text-xs border-neutral-200 rounded-3xl p-6 shadow-sm space-y-4">
                    <h3 className="font-bold text-sm text-neutral-800 border-b pb-2">{t("addGuide")}</h3>

                    {guideSuccessMessage && (
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-700 font-semibold mb-2">{guideSuccessMessage}</div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input 
                        type="text" 
                        value={newGuideName}
                        onChange={(e) => setNewGuideName(e.target.value)}
                        placeholder={t("guideNameForm")}
                        className="bg-neutral-50 border rounded-xl p-2.5 focus:ring-1 focus:ring-blue-500 transition text-neutral-800 text-xs"
                      />
                      <input 
                        type="text" 
                        value={newGuideLastName}
                        onChange={(e) => setNewGuideLastName(e.target.value)}
                        placeholder={t("guideSurnameForm")}
                        className="bg-neutral-50 border rounded-xl p-2.5 focus:ring-1 focus:ring-blue-500 transition text-neutral-800 text-xs"
                      />
                      <input 
                        type="email" 
                        value={newGuideEmail}
                        onChange={(e) => setNewGuideEmail(e.target.value)}
                        placeholder={t("guideEmail")}
                        className="bg-neutral-50 border rounded-xl p-2.5 focus:ring-1 focus:ring-blue-500 transition text-neutral-800 text-xs"
                      />
                    </div>

                    <button 
                      onClick={handleAddGuide}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-500/10 scale-active transition"
                    >
                      {t("addGuide")}
                    </button>
                  </div>

                  {/* Guides list directory */}
                  <div className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-sm space-y-3">
                    <h4 className="font-extrabold text-neutral-950 text-xs uppercase tracking-wider text-neutral-400">Список прикрепленных гидов</h4>
                    
                    {guidesList.length === 0 ? (
                      <p className="text-center text-xs text-neutral-400 py-6">{t("noGuides")}</p>
                    ) : (
                      <div className="divide-y divide-neutral-100 select-none">
                        {guidesList.map(guide => (
                          <div key={guide.id} className="flex items-center justify-between py-3">
                            <div>
                              <h5 className="font-bold text-neutral-800 text-xs">{guide.firstName} {guide.lastName}</h5>
                              <span className="text-[10px] text-neutral-400 font-mono italic block">{guide.email}</span>
                            </div>
                            <button 
                              onClick={() => handleRemoveGuide(guide.id)}
                              className="px-3 py-1 bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 hover:text-rose-700 rounded-lg text-xs font-semibold"
                            >
                              Отвязать
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* VIEW: MANAGE TOURS INVENTORY */}
              {activeTab === "tours" && (
                <motion.div 
                  key="tours" 
                  initial={{ opacity: 0, x: 10 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  {/* Create / Edit tour package card */}
                  <div className="bg-white border text-xs border-neutral-200 rounded-3xl p-6 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b pb-2">
                      <h3 className="font-bold text-sm text-neutral-800">
                        {editingTourId ? "⭐️ Редактирование Тур Пакета" : t("addTour")}
                      </h3>
                      {editingTourId && (
                        <button 
                          onClick={cancelEditingTour}
                          className="px-3 py-1 text-[10px] bg-neutral-100 hover:bg-neutral-200 text-neutral-600 rounded-lg font-bold"
                        >
                          Отменить редактирование
                        </button>
                      )}
                    </div>

                    {tourSuccessMessage && (
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-700 font-semibold mb-2">{tourSuccessMessage}</div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1 col-span-2">
                        <label className="text-[10px] uppercase font-bold text-neutral-400">{t("tourTitle")}</label>
                        <input 
                          type="text" 
                          value={newTourTitle} 
                          onChange={(e) => setNewTourTitle(e.target.value)}
                          placeholder="Тур 'Легенды Узбекистана: Самарканд и Бухара'"
                          className="w-full bg-neutral-50 border rounded-xl p-2.5 text-neutral-800 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white focus:outline-none transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-neutral-400">{t("tourRouteShort")}</label>
                        <input 
                          type="text" 
                          value={newTourRoute} 
                          onChange={(e) => setNewTourRoute(e.target.value)}
                          placeholder="Ташкент -> Самарканд -> Бухара"
                          className="w-full bg-neutral-50 border rounded-xl p-2.5 text-neutral-800 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white focus:outline-none transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-neutral-400">{t("tourPrice")}</label>
                        <input 
                          type="number" 
                          value={newTourPrice} 
                          onChange={(e) => setNewTourPrice(Number(e.target.value))}
                          className="w-full bg-neutral-50 border rounded-xl p-2.5 text-neutral-800 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white focus:outline-none transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-neutral-400">{t("tourDatesComma")} (через запятую)</label>
                        <input 
                          type="text" 
                          value={newTourDates} 
                          onChange={(e) => setNewTourDates(e.target.value)}
                          placeholder="2026-06-10, 2026-06-15, 2026-06-25"
                          className="w-full bg-neutral-50 border rounded-xl p-2.5 text-neutral-800 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white focus:outline-none transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-neutral-400">{t("tourPhoto")}</label>
                        <input 
                          type="text" 
                          value={newTourPhoto} 
                          onChange={(e) => setNewTourPhoto(e.target.value)}
                          placeholder="Прямая URL ссылка на изображение"
                          className="w-full bg-neutral-50 border rounded-xl p-2.5 text-neutral-800 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white focus:outline-none transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-neutral-400">Лимит вместимости (макс. количество участников)</label>
                        <input 
                          type="number" 
                          min={0}
                          value={newTourMaxPeople} 
                          onChange={(e) => setNewTourMaxPeople(Number(e.target.value))}
                          placeholder="Например: 15 (0 — без ограничений)"
                          className="w-full bg-neutral-50 border rounded-xl p-2.5 text-neutral-800 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white focus:outline-none transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-neutral-400">Назначить / передать гиду</label>
                        <select
                          value={newTourGuideId}
                          onChange={(e) => setNewTourGuideId(e.target.value)}
                          className="w-full bg-neutral-50 border rounded-xl p-2.5 text-neutral-800 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white focus:outline-none transition"
                        >
                          <option value="">-- Без назначенного гида --</option>
                          {guidesList.map(g => (
                            <option key={g.id} value={g.id}>
                              👤 {g.firstName} {g.lastName} ({g.email})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1 col-span-2">
                        <label className="text-[10px] uppercase font-bold text-neutral-400">{t("tourDesc")}</label>
                        <textarea 
                          rows={3}
                          value={newTourDesc} 
                          onChange={(e) => setNewTourDesc(e.target.value)}
                          className="w-full bg-neutral-50 border rounded-xl p-2.5 text-neutral-800 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white focus:outline-none transition"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={handleCreateTour}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-500/10 scale-active transition"
                      >
                        {editingTourId ? "Сохранить изменения" : t("addTour")}
                      </button>
                      {editingTourId && (
                        <button 
                          onClick={cancelEditingTour}
                          className="px-6 py-2.5 bg-neutral-200 hover:bg-neutral-300 text-neutral-800 rounded-xl font-bold transition"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Tours listed cards */}
                  <div className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-sm space-y-3">
                    <h4 className="font-extrabold text-neutral-950 text-xs uppercase tracking-wider text-neutral-400">Наши опубликованные туры</h4>

                    {myTours.length === 0 ? (
                      <p className="text-center text-xs text-neutral-400 py-6">{t("noTours")}</p>
                    ) : (
                      <div className="grid grid-cols-1 gap-4">
                        {myTours.map(tour => (
                          <div key={tour.id} className="flex flex-col sm:flex-row gap-4 p-3 bg-neutral-50 rounded-2xl border border-neutral-100">
                            {tour.photoUrl && (
                              <img src={tour.photoUrl} alt={tour.title} className="w-full sm:w-28 h-20 object-cover rounded-xl" />
                            )}
                            <div className="flex-grow flex flex-col justify-between">
                              <div>
                                <div className="flex items-center justify-between">
                                  <h5 className="font-bold text-neutral-800 text-xs">{tour.title}</h5>
                                  <span className="font-bold text-blue-600 text-xs">${tour.price}</span>
                                </div>
                                <p className="text-[10px] text-neutral-500 line-clamp-2 mt-0.5">{tour.description}</p>
                                <p className="text-[9px] text-neutral-400 mt-1 italic">Даты: {tour.dates.join(", ")}</p>
                                
                                {/* Capacity & Guide Info */}
                                <div className="flex flex-wrap gap-2 mt-2">
                                  <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-sky-50 text-sky-600 border border-sky-150 rounded">
                                    Вместимость: {tour.maxPeople && tour.maxPeople > 0 ? `${tour.maxPeople} чел.` : "Без ограничений"}
                                  </span>
                                  {tour.guideName && (
                                    <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-150 rounded">
                                      👤 Гид: {tour.guideName}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="flex gap-2 mt-3">
                                <button 
                                  onClick={() => {
                                    startEditingTour(tour);
                                    // Scroll to form smoothly
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                  }}
                                  className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-[10px] font-bold transition flex items-center gap-1"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                  <span>Редактировать</span>
                                </button>

                                <button 
                                  onClick={() => handleDeleteTour(tour.id)}
                                  className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg text-[10px] font-bold transition flex items-center gap-1"
                                >
                                  <Trash className="w-3.5 h-3.5" />
                                  <span>{t("delete")}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* VIEW: TOURISTS APPLICATIONS BOOKINGS */}
              {activeTab === "bookings" && (
                <motion.div 
                  key="bookings" 
                  initial={{ opacity: 0, x: 10 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -10 }}
                  className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-sm space-y-4"
                >
                  <h3 className="font-bold text-sm text-neutral-800 border-b pb-2">Заказы клиентов в реальном времени</h3>

                  {inboundBookings.length === 0 ? (
                    <p className="text-center text-xs text-neutral-400 py-12">Входящих бронирований пока нет.</p>
                  ) : (
                    <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                      {inboundBookings.map(b => (
                        <div key={b.id} className="border p-4 rounded-2xl bg-neutral-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center space-x-2">
                              <span className="text-[10px] text-neutral-400 font-mono">ID: {b.id}</span>
                              {b.status === "approved" && (
                                <span className="bg-emerald-50 text-emerald-600 text-[9px] font-bold px-1.5 py-0.5 rounded border border-emerald-200 uppercase">{t("statusApproved")}</span>
                              )}
                              {b.status === "pending" && (
                                <span className="bg-amber-50 text-amber-600 text-[9px] font-bold px-1.5 py-0.5 rounded border border-amber-200 uppercase">{t("statusPending")}</span>
                              )}
                              {b.status === "cancelled" && (
                                <span className="bg-rose-50 text-rose-600 text-[9px] font-bold px-1.5 py-0.5 rounded border border-rose-200 uppercase">{t("statusCancelled")}</span>
                              )}
                            </div>

                            <p className="text-xs font-bold text-neutral-800 leading-tight">Тур: <span className="text-neutral-600">{b.tourName || "Загрузка..."}</span></p>
                            
                            <div className="grid grid-cols-2 gap-4 text-[11px] pt-1 text-neutral-500">
                              <div>
                                <p className="font-semibold text-[9px] text-neutral-400 uppercase">Клиент</p>
                                <p className="font-medium text-neutral-700">{b.touristName} ({b.touristPhone})</p>
                              </div>
                              <div>
                                <p className="font-semibold text-[9px] text-neutral-400 uppercase">Желаемая дата</p>
                                <p className="font-medium text-neutral-700">{b.date}</p>
                              </div>
                            </div>
                          </div>

                          {b.status === "pending" && (
                            <div className="flex space-x-2">
                              <button 
                                onClick={() => handleBookingDecision(b.id, "approved")}
                                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition scale-active"
                              >
                                Подтвердить
                              </button>
                              <button 
                                onClick={() => handleBookingDecision(b.id, "cancelled")}
                                className="px-3 py-1.5 bg-neutral-200 hover:bg-neutral-300 text-neutral-600 rounded-xl text-xs font-bold transition"
                              >
                                Отклонить
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* VIEW: COMPOSITE ANALYTICS */}
              {activeTab === "analytics" && (
                <motion.div 
                  key="analytics" 
                  initial={{ opacity: 0, x: 10 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  {/* Grid trackers cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white border rounded-3xl p-4 flex items-center space-x-3.5 shadow-sm">
                      <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
                        <DollarSign className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral-400 font-bold uppercase block">{t("analyticsSales")}</span>
                        <h4 className="font-black text-neutral-800 text-base">${inboundBookings.filter(b => b.status === "approved").reduce((acc, current) => acc + (current.price || 0), 0)}</h4>
                      </div>
                    </div>

                    <div className="bg-white border rounded-3xl p-4 flex items-center space-x-3.5 shadow-sm">
                      <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
                        <Users className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral-400 font-bold uppercase block">{t("analyticsActiveUsers")}</span>
                        <h4 className="font-black text-neutral-800 text-base">{guidesList.length + 1} Агентов</h4>
                      </div>
                    </div>

                    <div className="bg-white border rounded-3xl p-4 flex items-center space-x-3.5 shadow-sm">
                      <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl animate-spin-slow">
                        <Activity className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral-400 font-bold uppercase block">{t("analyticsServerLoad")}</span>
                        <h4 className="font-red text-indigo-600 text-base italic">{liveStreamRate} ops/sec</h4>
                      </div>
                    </div>
                  </div>

                  {/* Custom Minimal responsive SVG Analytical Chart */}
                  <div className="bg-white border border-neutral-200 rounded-3xl p-5 shadow-sm space-y-2 select-none">
                    <div className="flex items-center justify-between border-b pb-2 mb-2">
                      <h4 className="font-bold text-xs uppercase text-neutral-400">График спроса по турам (Live Sales Indicator)</h4>
                      <span className="text-[10px] text-neutral-400 font-bold uppercase">Dynamic chart</span>
                    </div>

                    <svg viewBox="0 0 500 220" className="w-full h-auto text-neutral-400 mt-4 overflow-visible">
                      {/* Grid wires */}
                      <line x1="40" y1="20" x2="480" y2="20" stroke="#f0f0f0" strokeDasharray="3,3" />
                      <line x1="40" y1="70" x2="480" y2="70" stroke="#f0f0f0" strokeDasharray="3,3" />
                      <line x1="40" y1="120" x2="480" y2="120" stroke="#f0f0f0" strokeDasharray="3,3" />
                      <line x1="40" y1="170" x2="480" y2="170" stroke="#eaeaea" />

                      {/* Smooth Area Path */}
                      <path 
                        d="M 40,170 Q 110,60 180,110 T 320,30 T 480,90 L 480,170 L 40,170 Z" 
                        fill="url(#grad)" 
                        opacity="0.1" 
                      />
                      
                      {/* Line Stroke with gradient */}
                      <path 
                        d="M 40,170 Q 110,60 180,110 T 320,30 T 480,90" 
                        fill="none" 
                        stroke="#3182ce" 
                        strokeWidth="3.5" 
                        strokeLinecap="round" 
                      />

                      {/* Landmarks indicators */}
                      <circle cx="110" cy="88" r="4.5" fill="#3182ce" stroke="white" strokeWidth="1.5" />
                      <circle cx="250" cy="70" r="4.5" fill="#3182ce" stroke="white" strokeWidth="1.5" />
                      <circle cx="320" cy="30" r="4.5" fill="#3182ce" stroke="white" strokeWidth="1.5" />

                      {/* Gradients */}
                      <defs>
                        <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#3182ce" />
                          <stop offset="100%" stopColor="#ffffff" />
                        </linearGradient>
                      </defs>

                      {/* Graph labels */}
                      <text x="35" y="195" className="text-[10px] font-bold fill-neutral-400">Ташкент</text>
                      <text x="160" y="195" className="text-[10px] font-bold fill-neutral-400">Самарканд</text>
                      <text x="300" y="195" className="text-[10px] font-bold fill-neutral-400">Бухара</text>
                      <text x="440" y="195" className="text-[10px] font-bold fill-neutral-400">Хива</text>
                    </svg>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </section>

        </div>
      )}

    </div>
  );
}
