import { useState, useEffect } from "react";
import { 
  Shield, Plus, Trash2, Check, X, ShieldCheck, 
  Settings, Users, Briefcase, RefreshCw, AlertTriangle,
  LogOut, Compass, TrendingUp, CheckCircle, ShieldAlert,
  Search, UserPlus, Image, FileText, Sparkles, HelpCircle,
  Award, Heart, UserMinus, LayoutDashboard, Sliders, Globe,
  Activity, ArrowRight, Eye, UserCheck, Star, Sparkles as SparklesIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { 
  collection, doc, setDoc, updateDoc, deleteDoc, 
  onSnapshot, getDocs, query, where 
} from "firebase/firestore";
import { CompanyType, UserProfile, TourType, BookingType, TeamMemberType } from "../types";
// @ts-ignore
import brandLogo from "../assets/images/brand_logo_turistx_1780685202289.png";

// Premium preset portraits from Unsplash with soft, premium light gray backgrounds
const PRESET_PORTRAITS = [
  {
    name: "Камила",
    role: "Директор",
    url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=240&h=240"
  },
  {
    name: "Азиз",
    role: "Вице-Президент",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=240&h=240"
  },
  {
    name: "Дониёр",
    role: "Тур-Координатор",
    url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=240&h=240"
  },
  {
    name: "Сабина",
    role: "SMM Куратор",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=240&h=240"
  }
];

const PRESET_ROLES = [
  "Основатель / Founder",
  "Генеральный Директор",
  "Старший Гид-Эксперт",
  "Куратор Направления",
  "SMM Специалист",
  "Разработчик Платформы",
  "Менеджер Поддержки"
];

export default function AdminView() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "companies" | "team" | "users">("dashboard");

  const [companies, setCompanies] = useState<CompanyType[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [tours, setTours] = useState<TourType[]>([]);
  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [team, setTeam] = useState<TeamMemberType[]>([]);
  
  // Create Company Form States
  const [newCompanyName, setNewCompanyName] = useState("");
  const [newCompanyRep, setNewCompanyRep] = useState("");
  const [newCompanyEmail, setNewCompanyEmail] = useState("");
  const [compSuccessMessage, setCompSuccessMessage] = useState("");

  // Create Team Member Form States
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("");
  const [newMemberBio, setNewMemberBio] = useState("");
  const [newMemberPhoto, setNewMemberPhoto] = useState("");
  const [newMemberActiveBadge, setNewMemberActiveBadge] = useState("");
  const [newMemberTitleSpecialty, setNewMemberTitleSpecialty] = useState("");
  const [newMemberQuote, setNewMemberQuote] = useState("");
  const [newMemberSpecialties, setNewMemberSpecialties] = useState("");
  const [teamSuccessMessage, setTeamSuccessMessage] = useState("");
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);

  // Promote Admin State
  const [promoteEmail, setPromoteEmail] = useState("");
  const [promoteSuccessMessage, setPromoteSuccessMessage] = useState("");

  // Search/Filter states
  const [companySearch, setCompanySearch] = useState("");
  const [userSearch, setUserSearch] = useState("");

  // Real-time listen to all registered companies
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "companies"), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as CompanyType));
      setCompanies(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "companies"));
    return () => unsub();
  }, []);

  // Real-time listen to all registered user profiles
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "users"), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile));
      setUsersList(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "users"));
    return () => unsub();
  }, []);

  // Real-time count of tours in system
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "tours"), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as TourType));
      setTours(list);
    });
    return () => unsub();
  }, []);

  // Real-time count of bookings in system
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "bookings"), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as BookingType));
      setBookings(list);
    });
    return () => unsub();
  }, []);

  // Real-time listen to organization team
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "team"), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as TeamMemberType));
      setTeam(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "team"));
    return () => unsub();
  }, []);

  // Company Provisioning
  const handleCreateCompany = async () => {
    if (!newCompanyName.trim() || !newCompanyRep.trim() || !newCompanyEmail.trim()) return;
    
    try {
      const repEmailClean = newCompanyEmail.trim().toLowerCase();
      const compRef = doc(collection(db, "companies"));
      
      const payload: CompanyType = {
        id: compRef.id,
        name: newCompanyName.trim(),
        representativeName: newCompanyRep.trim(),
        email: repEmailClean,
        status: "active",
        createdAt: new Date().toISOString()
      };

      await setDoc(compRef, payload);

      const userRef = doc(db, "users", repEmailClean);
      await setDoc(userRef, {
        id: repEmailClean,
        firstName: newCompanyRep.trim().split(" ")[0] || "Представитель",
        lastName: newCompanyRep.trim().split(" ")[1] || "Агентства",
        email: repEmailClean,
        role: "company",
        status: "active",
        companyId: compRef.id,
        createdAt: new Date().toISOString()
      });

      setCompSuccessMessage(`Агентство "${newCompanyName}" успешно поставлено на учет!`);
      setNewCompanyName("");
      setNewCompanyRep("");
      setNewCompanyEmail("");

      setTimeout(() => setCompSuccessMessage(""), 5000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "companies");
    }
  };

  // Create or Update Organization Team Member
  const handleCreateTeamMember = async () => {
    if (!newMemberName.trim() || !newMemberRole.trim()) return;

    try {
      const isEditing = !!editingMemberId;
      const targetId = isEditing ? editingMemberId : doc(collection(db, "team")).id;
      const memberRef = doc(db, "team", targetId);
      
      const payload: TeamMemberType = {
        id: targetId,
        name: newMemberName.trim(),
        role: newMemberRole.trim(),
        bio: newMemberBio.trim() || "",
        photoUrl: newMemberPhoto.trim() || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=240&h=240",
        createdAt: isEditing 
          ? (team.find(m => m.id === targetId)?.createdAt || new Date().toISOString()) 
          : new Date().toISOString(),
        activeBadge: newMemberActiveBadge.trim() || "Team Member",
        titleSpecialty: newMemberTitleSpecialty.trim() || newMemberRole.trim().toUpperCase(),
        quote: newMemberQuote.trim() || "",
        specialties: newMemberSpecialties.trim() 
          ? newMemberSpecialties.split(",").map(s => s.trim()).filter(Boolean) 
          : []
      };

      await setDoc(memberRef, payload);

      setTeamSuccessMessage(isEditing 
        ? `Сведения о "${newMemberName}" успешно изменены!` 
        : `Сотрудник ${newMemberName} зачислен в состав коллектива!`
      );
      
      setNewMemberName("");
      setNewMemberRole("");
      setNewMemberBio("");
      setNewMemberPhoto("");
      setNewMemberActiveBadge("");
      setNewMemberTitleSpecialty("");
      setNewMemberQuote("");
      setNewMemberSpecialties("");
      setEditingMemberId(null);

      setTimeout(() => setTeamSuccessMessage(""), 5000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "team");
    }
  };

  const startEditingMember = (member: TeamMemberType) => {
    setEditingMemberId(member.id);
    setNewMemberName(member.name);
    setNewMemberRole(member.role);
    setNewMemberBio(member.bio || "");
    setNewMemberPhoto(member.photoUrl || "");
    setNewMemberActiveBadge(member.activeBadge || "");
    setNewMemberTitleSpecialty(member.titleSpecialty || "");
    setNewMemberQuote(member.quote || "");
    setNewMemberSpecialties(member.specialties ? member.specialties.join(", ") : "");
  };

  const cancelEditingMember = () => {
    setEditingMemberId(null);
    setNewMemberName("");
    setNewMemberRole("");
    setNewMemberBio("");
    setNewMemberPhoto("");
    setNewMemberActiveBadge("");
    setNewMemberTitleSpecialty("");
    setNewMemberQuote("");
    setNewMemberSpecialties("");
  };

  // Team Member Deletion
  const handleDeleteTeamMember = async (id: string, name: string) => {
    if (!confirm(`Вы действительно хотите исключить сотрудника "${name}" из команды?`)) return;
    try {
      await deleteDoc(doc(db, "team", id));
    } catch (err) {
      console.error("Error deleting team member", err);
    }
  };

  // Toggle Freeze Status
  const handleToggleFreeze = async (company: CompanyType) => {
    const targetStatus = company.status === "active" ? "frozen" : "active";
    
    try {
      await updateDoc(doc(db, "companies", company.id), {
        status: targetStatus
      });

      const assocUserQuery = query(collection(db, "users"), where("companyId", "==", company.id));
      const assocUserDocs = await getDocs(assocUserQuery);
      for (const ud of assocUserDocs.docs) {
        await updateDoc(doc(db, "users", ud.id), { status: targetStatus });
      }

      if (targetStatus === "frozen") {
        const bookingsQuery = query(
          collection(db, "bookings"), 
          where("companyId", "==", company.id),
          where("status", "in", ["pending", "approved"])
        );
        const relatedBookings = await getDocs(bookingsQuery);
        for (const bd of relatedBookings.docs) {
          await updateDoc(doc(db, "bookings", bd.id), { status: "cancelled" });
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Promoting Admin rights
  const handlePromoteAdmin = async () => {
    if (!promoteEmail.trim()) return;
    const cleanEmail = promoteEmail.trim().toLowerCase();

    try {
      const ref = doc(db, "users", cleanEmail);
      await setDoc(ref, {
        id: cleanEmail,
        firstName: "System Admin",
        lastName: "Admin",
        role: "admin",
        status: "active",
        createdAt: new Date().toISOString()
      }, { merge: true });

      setPromoteSuccessMessage(`Пользователь ${promoteEmail} повышен до Администратора платформы!`);
      setPromoteEmail("");
       
      setTimeout(() => setPromoteSuccessMessage(""), 5000);
    } catch (e) {
      console.error(e);
    }
  };

  // Delete User Account
  const handleDeleteUser = async (id: string) => {
    if (!confirm("Вы действительно хотите удалить данного пользователя? Это сотрет его аккаунт из системы.")) return;
    try {
      await deleteDoc(doc(db, "users", id));
    } catch (err) {
      console.error("Error deleting user profile: ", err);
    }
  };

  // Total Statistics Calculations
  const statsTouristsCount = usersList.filter(u => u.role === "tourist").length;
  const statsGuidesCount = usersList.filter(u => u.role === "guide").length;
  const statsCompaniesCount = companies.length;
  const statsToursCount = tours.length;
  const statsBookingsCount = bookings.length;

  // Filtered lists
  const filteredCompanies = companies.filter(c => 
    c.name.toLowerCase().includes(companySearch.toLowerCase()) ||
    c.representativeName.toLowerCase().includes(companySearch.toLowerCase()) ||
    c.email.toLowerCase().includes(companySearch.toLowerCase())
  );

  const filteredUsers = usersList.filter(u => 
    (u.firstName + " " + u.lastName).toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.id.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="relative min-h-screen bg-[#0B0D12] text-neutral-200 overflow-hidden font-sans pb-24 select-none">
      
      {/* Dynamic Background Glass Ambiance */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-500/5 rounded-full blur-[160px] opacity-40 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-purple-500/5 rounded-full blur-[160px] opacity-40 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 relative z-10 space-y-12">
        
        {/* Header */}
        <div className="backdrop-blur-2xl bg-[#141822]/80 border border-neutral-800/60 rounded-[40px] p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-neutral-800 rounded-full shrink-0 border border-neutral-700/30 flex items-center justify-center overflow-hidden shadow-lg">
              <img 
                src={brandLogo} 
                alt="TuristX Corporate Logo" 
                className="w-full h-full object-contain p-2 filter brightness-110 rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="font-extrabold text-white text-3xl sm:text-4xl tracking-tight leading-none">
                Администрирование
              </h1>
              <p className="text-sm text-neutral-400 font-medium tracking-wide mt-2">
                TuristX Management Core • System Active
              </p>
            </div>
          </div>

          <button 
            onClick={() => auth.signOut()}
            className="flex items-center space-x-2 px-6 py-4 bg-neutral-850 hover:bg-neutral-800 text-white rounded-2xl text-sm font-semibold transition-all duration-300 scale-active shadow-lg border border-neutral-700/40"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span>Выйти</span>
          </button>
        </div>

        {/* Navigation */}
        <div className="flex justify-center">
          <div className="flex p-1.5 bg-[#12151E]/90 backdrop-blur-3xl border border-neutral-800/60 rounded-3xl w-full max-w-2xl gap-2 shadow-xl">
            {[
              { id: "dashboard", icon: LayoutDashboard, label: "Инфопанель" },
              { id: "companies", icon: Briefcase, label: "Агентства" },
              { id: "team", icon: Users, label: "Команда" },
              { id: "users", icon: Shield, label: "Доступ" }
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center justify-center space-x-3 py-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-300 flex-1 ${
                    isSelected
                      ? "bg-[#1C202E] text-white shadow-md border border-neutral-700/40"
                      : "text-neutral-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isSelected ? "text-blue-400" : ""}`} />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. APPLE GLASS PANELS CONTAINER */}
        <AnimatePresence mode="wait">
          
          {/* TAB 1: METRICS & CONTEXT STATS */}
          {activeTab === "dashboard" && (
            <motion.div
              key="dashboard-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {/* Premium Apple iOS Widget Style Bento Grid */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
                
                {/* Stats widget 1 */}
                <div className="backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 p-5 rounded-3xl flex flex-col justify-between hover:border-neutral-700/50 hover:bg-[#1C2130]/80 transition-all duration-400 h-36 group shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-neutral-400 uppercase font-black tracking-wider">Агентства</span>
                    <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20">
                      <Briefcase className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-3.5xl font-black text-white tracking-tight mt-2">{statsCompaniesCount}</div>
                    <p className="text-[9px] text-neutral-400 mt-1 font-semibold">Облачные операторы</p>
                  </div>
                </div>

                {/* Stats widget 2 */}
                <div className="backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 p-5 rounded-3xl flex flex-col justify-between hover:border-neutral-700/50 hover:bg-[#1C2130]/80 transition-all duration-400 h-36 group shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-neutral-400 uppercase font-black tracking-wider">Команда</span>
                    <div className="p-2 bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/20">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-3.5xl font-black text-white tracking-tight mt-2">{team.length}</div>
                    <p className="text-[9px] text-neutral-400 mt-1 font-semibold">Персонал на сайте</p>
                  </div>
                </div>

                {/* Stats widget 3 */}
                <div className="backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 p-5 rounded-3xl flex flex-col justify-between hover:border-neutral-700/50 hover:bg-[#1C2130]/80 transition-all duration-400 h-36 group shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-neutral-400 uppercase font-black tracking-wider">Гиды</span>
                    <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-3.5xl font-black text-white tracking-tight mt-2">{statsGuidesCount}</div>
                    <p className="text-[9px] text-neutral-400 mt-1 font-semibold">Сертифицировано в БД</p>
                  </div>
                </div>

                {/* Stats widget 4 */}
                <div className="backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 p-5 rounded-3xl flex flex-col justify-between hover:border-neutral-700/50 hover:bg-[#1C2130]/80 transition-all duration-400 h-36 group shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-neutral-400 uppercase font-black tracking-wider">Туры</span>
                    <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20">
                      <Compass className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-3.5xl font-black text-white tracking-tight mt-2">{statsToursCount}</div>
                    <p className="text-[9px] text-neutral-400 mt-1 font-semibold">Предложений онлайн</p>
                  </div>
                </div>

                {/* Stats widget 5 */}
                <div className="col-span-2 md:col-span-1 backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 p-5 rounded-3xl flex flex-col justify-between hover:border-neutral-700/50 hover:bg-[#1C2130]/80 transition-all duration-400 h-36 group shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-neutral-400 uppercase font-black tracking-wider">Заказы</span>
                    <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400 border border-cyan-500/20">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-3.5xl font-black text-white tracking-tight mt-2">{statsBookingsCount}</div>
                    <p className="text-[9px] text-neutral-400 mt-1 font-semibold">Всего приобретено</p>
                  </div>
                </div>

              </div>

              {/* Informative Guidance Deck with Glass Effect */}
              <div className="backdrop-blur-2xl bg-[#141822]/50 border border-neutral-800/60 rounded-3xl p-6 relative overflow-hidden shadow-xl">
                <div className="absolute -right-16 -bottom-16 w-56 h-56 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
                
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-2.5">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                      <h3 className="font-bold text-white text-base">Инструкция администратора TuristX</h3>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed max-w-3xl font-medium">
                      Эта панель синхронизирует учетные записи, замораживает коммерческих партнеров и позволяет наполнять сайт новыми кадрами. Все разделы интерактивны и обновляются без перезагрузки системы. Наведите курсор или тапните по любому объекту, чтобы просмотреть расширенные сведения.
                    </p>
                  </div>

                  <div className="flex space-x-3 shrink-0">
                    <button 
                      onClick={() => setActiveTab("team")}
                      className="px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700 active:scale-95 transition-all shadow-md flex items-center space-x-1.5 cursor-pointer"
                    >
                      <span>Редактировать команду</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* System Infrastructure Metrics block */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 rounded-[28px] p-6 shadow-xl space-y-4">
                  <div className="flex items-center space-x-2.5 border-b border-neutral-800/60 pb-3">
                    <Activity className="w-4.5 h-4.5 text-neutral-450" />
                    <h4 className="font-bold text-neutral-300 text-xs uppercase tracking-wider">База данных & Безопасность</h4>
                  </div>
                  
                  <div className="space-y-3.5 font-medium">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-400">Сервер хранения данных</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                        Связь установлена
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-400">Статус конфигурации Rules</span>
                      <span className="text-emerald-300 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-lg border border-emerald-500/20 text-[10px]">
                        Защищено
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-400">Версия ядра Сontrol Panel</span>
                      <span className="font-mono text-neutral-200 text-[11px] bg-neutral-900/60 border border-neutral-800 px-2 py-0.5 rounded-md">
                        v5.4.1-AppleGlass
                      </span>
                    </div>
                  </div>
                </div>

                <div className="backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 rounded-[28px] p-6 shadow-xl space-y-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center space-x-2.5 border-b border-neutral-800/60 pb-3 mb-3">
                      <Settings className="w-4.5 h-4.5 text-neutral-450" />
                      <h4 className="font-bold text-neutral-300 text-xs uppercase tracking-wider">Контакты Центра Поддержки</h4>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed font-medium">
                      Для сброса структуры, архивирования старых бронирований или получения логов входа направьте обращение с корпоративного адреса главному координатору поддержки.
                    </p>
                  </div>
                  <div className="pt-2">
                    <span className="text-[10px] font-mono text-white bg-neutral-900 border border-neutral-800 px-3.5 py-2 rounded-xl inline-block tracking-wide">
                      support-email: tech@turistx.com
                    </span>
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* TAB 2: COMPANIES/AGENCIES REGISTER */}
          {activeTab === "companies" && (
            <motion.div
              key="companies-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              
              {/* Left Column: Form */}
              <div className="lg:col-span-12 xl:col-span-5 backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 rounded-[30px] p-6 shadow-xl flex flex-col justify-between h-fit gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 border-b border-neutral-800/60 pb-3">
                    <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/10">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm">Учёт нового агентства</h3>
                      <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-black mt-0.5">Уполномочить в системе</p>
                    </div>
                  </div>

                  {compSuccessMessage && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-emerald-500/10 text-emerald-300 rounded-xl border border-emerald-500/20 text-xs font-bold flex items-center gap-2.5"
                    >
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
                      <span>{compSuccessMessage}</span>
                    </motion.div>
                  )}

                  <div className="space-y-3.5">
                    <div className="flex flex-col space-y-1.5">
                      <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Название организации</label>
                      <input 
                        type="text" 
                        value={newCompanyName}
                        onChange={(e) => setNewCompanyName(e.target.value)}
                        placeholder="Например: Silk Road Caravans"
                        className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl p-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/25 text-xs font-semibold transition duration-200"
                      />
                    </div>

                    <div className="flex flex-col space-y-1.5">
                      <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">ФИО Уполномоченного Лица</label>
                      <input 
                        type="text" 
                        value={newCompanyRep}
                        onChange={(e) => setNewCompanyRep(e.target.value)}
                        placeholder="Например: Рахим Рустамов"
                        className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl p-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/25 text-xs font-semibold transition duration-200"
                      />
                    </div>

                    <div className="flex flex-col space-y-1.5">
                      <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Электронный адрес (режим Google авторизации)</label>
                      <input 
                        type="email" 
                        value={newCompanyEmail}
                        onChange={(e) => setNewCompanyEmail(e.target.value)}
                        placeholder="rahim@gmail.com"
                        className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl p-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/25 text-xs font-semibold transition duration-200"
                      />
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handleCreateCompany}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold transition duration-200 active:scale-98 shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Зарегистрировать партнёра</span>
                </button>
              </div>

              {/* Right Column: Interactive Registry of operators */}
              <div className="lg:col-span-12 xl:col-span-7 backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 rounded-[30px] p-6 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800/60 pb-3">
                  <div>
                    <h4 className="font-bold text-white text-sm">Действующие компании ({filteredCompanies.length})</h4>
                    <p className="text-[10px] text-neutral-400 font-medium">Временная приостановка или ручное лицензирование туроператоров</p>
                  </div>
                  
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Поиск по названию..."
                      value={companySearch}
                      onChange={(e) => setCompanySearch(e.target.value)}
                      className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-blue-500 w-full sm:w-48 transition font-medium"
                    />
                  </div>
                </div>

                {filteredCompanies.length === 0 ? (
                  <div className="py-20 text-center space-y-2">
                    <Briefcase className="w-8 h-8 text-neutral-600 mx-auto" />
                    <p className="text-xs text-neutral-400 font-semibold">Список пуст.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-neutral-800/60 max-h-[460px] overflow-y-auto pr-1 space-y-2">
                    {filteredCompanies.map(comp => {
                      const isFrozen = comp.status === "frozen";
                      return (
                        <div key={comp.id} className="flex items-center justify-between py-3.5 hover:bg-white/[0.02] px-3.5 rounded-2xl transition duration-150 border border-transparent hover:border-neutral-800/40">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center space-x-2.5">
                              <h5 className="font-bold text-white text-xs truncate max-w-[180px] sm:max-w-[240px]">{comp.name}</h5>
                              {isFrozen ? (
                                <span className="bg-red-500/10 text-red-450 text-[8px] font-black px-1.5 py-0.5 rounded-md border border-red-500/10 uppercase tracking-widest">Фриз</span>
                              ) : (
                                <span className="bg-emerald-500/10 text-emerald-400 text-[8px] font-black px-1.5 py-0.5 rounded-md border border-emerald-500/10 uppercase tracking-widest">Лицензия</span>
                              )}
                            </div>
                            <p className="text-[10px] text-neutral-400 leading-none truncate font-bold">
                              {comp.representativeName} • <span className="font-mono text-neutral-300 font-semibold">{comp.email}</span>
                            </p>
                          </div>

                          <button 
                            onClick={() => handleToggleFreeze(comp)}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-black tracking-wide transition scale-active shadow-md cursor-pointer ${
                              isFrozen 
                                ? "bg-white text-[#0B0D12] hover:bg-neutral-100" 
                                : "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/10"
                            }`}
                          >
                            {isFrozen ? "Разморозить" : "Блокировать"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </motion.div>
          )}

          {/* TAB 3: CONSTRUCTOR OF PORTFOLIO TEAM MEMBERS WITH LIVE PREVIEW */}
          {activeTab === "team" && (
            <motion.div
              key="team-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Visual Form builder */}
                <div className="lg:col-span-12 xl:col-span-7 backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 rounded-[30px] p-6 shadow-xl space-y-5">
                  <div className="flex items-center space-x-3 border-b border-neutral-800/60 pb-3">
                    <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/10">
                      <UserPlus className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm">Добавить сотрудника в команду</h3>
                      <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-black mt-0.5">Ввод нового лица в систему "О нас"</p>
                    </div>
                  </div>

                  {teamSuccessMessage && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-emerald-500/10 text-emerald-300 rounded-xl border border-emerald-500/20 text-xs font-bold flex items-center gap-2.5"
                    >
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{teamSuccessMessage}</span>
                    </motion.div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col space-y-1.5 font-medium">
                      <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">ФИО Специалиста</label>
                      <input 
                        type="text" 
                        value={newMemberName}
                        onChange={(e) => setNewMemberName(e.target.value)}
                        placeholder="Например: Aliev Elxan"
                        className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl p-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/25 text-xs font-semibold"
                      />
                    </div>

                    <div className="flex flex-col space-y-1.5 font-medium">
                      <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Должность в компании</label>
                      <input 
                        type="text" 
                        value={newMemberRole}
                        onChange={(e) => setNewMemberRole(e.target.value)}
                        placeholder="Например: PRO LEAD DEVELOPER"
                        className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl p-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/25 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  {/* Preset Roles Picker & Quick Creator Template */}
                  <div className="space-y-2 font-semibold">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] uppercase font-bold text-neutral-400 tracking-wider block">Быстрые пресеты ролей и шаблоны:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setNewMemberName("Aliev Elxan");
                          setNewMemberRole("PRO LEAD DEVELOPER");
                          setNewMemberActiveBadge("Software Craftsman");
                          setNewMemberTitleSpecialty("ASOSCHI, BOSH AI ARXITEKTORI VA DASTURCHI");
                          setNewMemberBio("Проектирует интеллектуальные разговорные агентные системы, алгоритмы реального времени для картографии верстки, SOS шилды и высоко контрастный современный дизайн.");
                          setNewMemberQuote("Моя цель — превратить сложный, хаотичный процесс планирования путешествия в настоящее удовольствие, в котором технологии ИИ незаметно помогают на каждом шагу без навязчивого интерфейса.");
                          setNewMemberSpecialties("Google Gemini Flash Integration, Cloud Run Container Instances, Firestore Multi-tenant Security, Voice dialect text synthesis");
                          setNewMemberPhoto("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=240&h=240");
                        }}
                        className="text-[9px] font-black px-2.5 py-1 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 shadow-md transition-all cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <SparklesIcon className="w-3 h-3" />
                        <span>✨ Шаблон: Aliev Elxan (Восстановить меня)</span>
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_ROLES.map((roleText, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setNewMemberRole(roleText)}
                          className={`text-[9px] font-black px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                            newMemberRole === roleText 
                              ? "bg-white text-[#0B0D12] border-white" 
                              : "bg-white/5 text-neutral-300 border-neutral-800/60 hover:border-neutral-700/65"
                          }`}
                        >
                          {roleText}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col space-y-1.5 font-medium">
                      <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Звание / Тэг под аватаром</label>
                      <input 
                        type="text" 
                        value={newMemberActiveBadge}
                        onChange={(e) => setNewMemberActiveBadge(e.target.value)}
                        placeholder="Например: Software Craftsman или Team Lead"
                        className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl p-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/25 text-xs font-semibold"
                      />
                    </div>

                    <div className="flex flex-col space-y-1.5 font-medium">
                      <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Заголовок специализации (верхняя строка)</label>
                      <input 
                        type="text" 
                        value={newMemberTitleSpecialty}
                        onChange={(e) => setNewMemberTitleSpecialty(e.target.value)}
                        placeholder="Например: ASOSCHI, BOSH AI ARXITEKTORI VA DASTURCHI"
                        className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl p-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/25 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col space-y-1.5 font-medium">
                    <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Описание деятельности (чем занимается в компании)</label>
                    <textarea 
                      rows={2}
                      value={newMemberBio}
                      onChange={(e) => setNewMemberBio(e.target.value)}
                      placeholder="Например: Проектирует интеллектуальные разговорные агентные системы и высоко контрастный современный дизайн."
                      className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl p-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/25 text-xs font-semibold resize-none"
                    />
                  </div>

                  <div className="flex flex-col space-y-1.5 font-medium">
                    <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Личная цитата / Кредо (в блоке цитирования)</label>
                    <input 
                      type="text" 
                      value={newMemberQuote}
                      onChange={(e) => setNewMemberQuote(e.target.value)}
                      placeholder="Например: «Моя цель — превратить сложный процесс в настоящее удовольствие...»"
                      className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl p-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/25 text-xs font-semibold"
                    />
                  </div>

                  <div className="flex flex-col space-y-1.5 font-medium">
                    <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Ключевая экспертиза / Навыки (через запятую)</label>
                    <input 
                      type="text" 
                      value={newMemberSpecialties}
                      onChange={(e) => setNewMemberSpecialties(e.target.value)}
                      placeholder="Например: Google Gemini Flash Integration, Cloud Run, Full-Stack React"
                      className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl p-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/25 text-xs font-semibold"
                    />
                  </div>

                  {/* Photo Selection */}
                  <div className="space-y-3.5">
                    <div className="flex flex-col space-y-1.5 font-medium">
                      <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Ссылка на портрет (URL)</label>
                      <input 
                        type="text" 
                        value={newMemberPhoto}
                        onChange={(e) => setNewMemberPhoto(e.target.value)}
                        placeholder="Или выберите пресет ниже..."
                        className="bg-[#0B0D12] border border-neutral-800/60 text-neutral-200 placeholder-neutral-550 rounded-xl p-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/25 text-xs font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 font-semibold">
                      <span className="text-[9px] uppercase font-bold text-neutral-400 tracking-wider block">Пресеты демонстрационных фотографий Unsplash:</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {PRESET_PORTRAITS.map((pt, idx) => {
                          const isActive = newMemberPhoto === pt.url;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setNewMemberName(pt.name);
                                setNewMemberRole(pt.role);
                                setNewMemberPhoto(pt.url);
                              }}
                              className={`flex items-center space-x-2.5 p-2 bg-[#0B0D12] hover:bg-white/5 rounded-xl border transition-all text-left shrink-0 cursor-pointer ${
                                isActive ? "border-blue-500 bg-blue-500/5" : "border-neutral-800/60 hover:border-neutral-700/60"
                              }`}
                            >
                              <img 
                                src={pt.url} 
                                alt={pt.name} 
                                className="w-8 h-8 rounded-full object-cover shrink-0 border border-neutral-800" 
                                referrerPolicy="no-referrer"
                              />
                              <div className="min-w-0">
                                <p className="text-[9px] font-black text-white truncate">{pt.name}</p>
                                <p className="text-[8px] text-neutral-450 truncate leading-none mt-0.5 font-bold">{pt.role}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex gap-2">
                    {editingMemberId && (
                      <button 
                        type="button"
                        onClick={cancelEditingMember}
                        className="px-4 py-3.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-extrabold transition duration-200 active:scale-98 cursor-pointer shrink-0"
                      >
                        Отмена
                      </button>
                    )}
                    <button 
                      onClick={handleCreateTeamMember}
                      className="flex-1 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold transition duration-200 active:scale-98 shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4 text-cyan-300 shrink-0" />
                      <span>{editingMemberId ? "Сохранить изменения" : "Передать в публикацию"}</span>
                    </button>
                  </div>
                </div>

                {/* Right Column: Live Apple-card Widget Preview */}
                <div className="lg:col-span-12 xl:col-span-5 backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 rounded-[30px] p-6 shadow-xl flex flex-col justify-between relative overflow-hidden h-fit">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 text-neutral-350 border-b border-neutral-800/60 pb-2 ml-1">
                      <Eye className="w-4 h-4 text-blue-400" />
                      <span className="text-[10px] uppercase font-black tracking-wider block">Живой предпросмотр Apple-виджета</span>
                    </div>

                    {/* Highly stylized dark card preview resembling the elite AboutView style */}
                    <div className="bg-[#0B0D12]/90 text-white rounded-[24px] p-5 shadow-2xl border border-neutral-850 flex flex-col justify-between gap-4 scale-[0.98] transition duration-200 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
                      
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3.5">
                          <div className="w-12 h-12 rounded-full bg-slate-950 border border-white/10 overflow-hidden shrink-0 relative">
                            <img
                              src={newMemberPhoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=240&h=240"}
                              alt="Live Preview Frame"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div>
                            <h5 className="font-extrabold text-white text-xs tracking-tight truncate max-w-[150px]">
                              {newMemberName || "Полноценное имя"}
                            </h5>
                            <span className="text-[8px] uppercase font-bold text-neutral-300 px-1.5 py-0.5 bg-neutral-800 border border-neutral-750/50 rounded mt-1 inline-block">
                              {newMemberRole || "Отображаемая роль"}
                            </span>
                          </div>
                        </div>

                        {newMemberActiveBadge && (
                          <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-white/5 border border-white/10 rounded-full text-[8px] text-slate-300 font-mono">
                            <span className="w-1 h-1 bg-cyan-400 rounded-full animate-ping" />
                            <span>{newMemberActiveBadge}</span>
                          </div>
                        )}

                        {newMemberTitleSpecialty && (
                          <span className="text-[8px] uppercase font-mono text-cyan-400 tracking-wider block leading-none">
                            {newMemberTitleSpecialty}
                          </span>
                        )}

                        <p className="text-[10px] text-slate-300 leading-relaxed font-semibold">
                          {newMemberBio || "Анкета: описание того, чем занимается специалист в команде."}
                        </p>

                        {newMemberQuote && (
                          <div className="bg-slate-950/60 border border-white/5 p-3 rounded-xl">
                            <p className="text-[9px] italic text-slate-400 leading-normal font-medium">
                              &ldquo;{newMemberQuote}&rdquo;
                            </p>
                          </div>
                        )}

                        {newMemberSpecialties && (
                          <div className="flex flex-wrap gap-1">
                            {newMemberSpecialties.split(",").map((sk, idx) => (
                              <span key={idx} className="text-[8px] text-slate-300 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
                                • {sk.trim()}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-neutral-850 pt-3 text-[8.5px] font-bold text-neutral-500 uppercase tracking-widest leading-none">
                        <span>Корпоративная анкета</span>
                        <span className="text-cyan-400">TuristX Elite</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 bg-neutral-900 border border-neutral-800/60 rounded-2xl text-[9.5px] text-neutral-400 leading-normal font-semibold mt-6">
                    Этот шаблон моделирует карточку, которая отображается в разделе <span className="text-white font-bold">"О нас"</span>. После зачисления все гости Вашего сайта смогут ознакомиться с портфолио в интерактивном режиме.
                  </div>
                </div>

              </div>

              {/* Live roster with interactive entries */}
              <div className="backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 rounded-[30px] p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-800/60 pb-3">
                  <div>
                    <h4 className="font-bold text-white text-sm">Действующий кадровый состав ({team.length})</h4>
                    <p className="text-[10px] text-neutral-400 font-medium">Удаление сотрудников из базы публикации</p>
                  </div>
                  <span className="bg-neutral-900 border border-neutral-800/60 px-3 py-1.5 text-neutral-350 text-[9px] font-black uppercase tracking-wider rounded-xl">
                    Управление сайтом
                  </span>
                </div>

                {team.length === 0 ? (
                  <div className="text-center py-16 space-y-2">
                    <Users className="w-8 h-8 text-neutral-600 mx-auto animate-pulse" />
                    <p className="text-xs text-neutral-400 font-bold">Коллектив на сайте пуст. Отображается стандартный шаблон по умолчанию.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {team.map((member) => (
                      <motion.div 
                        key={member.id} 
                        layout
                        className="bg-[#11131A] border border-neutral-850 hover:border-neutral-700/60 hover:bg-[#151922] rounded-2xl p-4 flex flex-col justify-between items-center text-center gap-3 relative overflow-hidden group transition-all duration-300 shadow-md"
                      >
                        <div className="w-14 h-14 rounded-full bg-neutral-900 border border-neutral-800 p-0.5 relative overflow-hidden shrink-0 shadow-inner">
                          <img 
                            src={member.photoUrl} 
                            alt={member.name}
                            className="w-full h-full object-cover rounded-full"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=240&h=240";
                            }}
                          />
                        </div>
                        <div>
                          <h5 className="font-extrabold text-white text-xs tracking-tight line-clamp-1">{member.name}</h5>
                          <span className="text-[8px] uppercase font-bold text-neutral-300 px-1.5 py-0.5 bg-neutral-800 border border-neutral-750/50 rounded-md mt-1 inline-block">{member.role}</span>
                          <p className="text-[10px] text-neutral-400 line-clamp-2 mt-1.5 leading-relaxed italic font-semibold">
                            {member.bio ? `"${member.bio}"` : "Слоган отсутствует"}
                          </p>
                        </div>
                        <div className="flex gap-2 w-full">
                          <button
                            onClick={() => startEditingMember(member)}
                            className="flex-1 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 hover:text-blue-300 rounded-xl text-[10px] font-bold transition duration-200 flex items-center justify-center gap-1 border border-blue-500/10 cursor-pointer"
                          >
                            <UserPlus className="w-3 h-3" />
                            <span>Изменить</span>
                          </button>
                          <button
                            onClick={() => handleDeleteTeamMember(member.id, member.name)}
                            className="py-1.5 px-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-xl text-[10px] font-bold transition duration-200 flex items-center justify-center border border-red-500/10 cursor-pointer shrink-0"
                            title="Исключить"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

            </motion.div>
          )}

          {/* TAB 4: PRIVILEGES, ELEVATIONS & USER PROFILE ACCOUNTS */}
          {activeTab === "users" && (
            <motion.div
              key="users-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              
              {/* Promotion area */}
              <div className="backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 rounded-[30px] p-6 shadow-xl space-y-4 max-w-4xl mx-auto">
                <div className="flex items-center space-x-3 border-b border-neutral-800/60 pb-3">
                  <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/10">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">Управление правами доступа</h3>
                    <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-black mt-0.5">Присвоить статус Администратора пользователям</p>
                  </div>
                </div>

                {promoteSuccessMessage && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-3 bg-emerald-500/10 text-emerald-300 rounded-xl border border-emerald-500/20 text-xs font-bold flex items-center gap-2.5"
                  >
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{promoteSuccessMessage}</span>
                  </motion.div>
                )}

                <div className="flex flex-col md:flex-row items-end gap-3.5 pt-2">
                  <div className="flex-1 space-y-1.5 w-full font-medium">
                    <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Email (Google Account) нового со-администратора</label>
                    <input 
                      type="email" 
                      value={promoteEmail}
                      onChange={(e) => setPromoteEmail(e.target.value)}
                      placeholder="Например: companion@travel.com"
                      className="w-full bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl p-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/25 text-xs font-semibold transition duration-200"
                    />
                  </div>
                  <button 
                    onClick={handlePromoteAdmin}
                    className="px-6 py-3 bg-blue-600 text-white hover:bg-blue-700 rounded-xl text-xs font-extrabold transition duration-200 active:scale-95 shrink-0 shadow-lg h-[46px] cursor-pointer"
                  >
                    Выдать права администрирования
                  </button>
                </div>

                <div className="p-3.5 bg-amber-500/[0.02] rounded-xl border border-amber-500/15 text-[9.5px] text-amber-500/90 leading-relaxed font-black uppercase tracking-wide">
                  Внимание: Коллеги с правами Администратора наделяются неограниченными полномочиями по удалению учетных записей туристов, редактированию реестра активных операторов и наполнению команды. Проверяйте корректность вводимого почтового ящика!
                </div>
              </div>

              {/* Roster of users in database */}
              <div className="backdrop-blur-2xl bg-[#141822]/60 border border-neutral-800/60 rounded-[30px] p-6 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800/60 pb-3">
                  <div>
                    <h4 className="font-bold text-white text-sm">Реестр учётных записей в облаке ({filteredUsers.length})</h4>
                    <p className="text-[10px] text-neutral-400 font-medium font-semibold">Управляйте учетными профилями клиентов, сопровождающих гидов и партнёров</p>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Имя или электронная почта..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="bg-[#0B0D12] border border-neutral-800/60 text-white placeholder-neutral-550 rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-blue-500 w-full sm:w-52 transition font-medium"
                    />
                  </div>
                </div>

                {filteredUsers.length === 0 ? (
                  <div className="py-20 text-center">
                    <p className="text-xs text-neutral-400 font-semibold">Поиск не дал результатов.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[480px] overflow-y-auto pr-1">
                    {filteredUsers.map(u => (
                      <div key={u.id} className="bg-[#11131A] border border-neutral-850 hover:border-neutral-700/60 hover:bg-[#151922] p-4 rounded-2xl flex items-center justify-between gap-3 transition duration-155">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className="font-extrabold text-white text-xs truncate">{u.firstName} {u.lastName}</span>
                            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                              u.role === "admin" 
                                ? "bg-blue-500/10 text-blue-400 border-blue-500/20" 
                                : u.role === "company" 
                                ? "bg-purple-500/10 text-purple-400 border-purple-500/25" 
                                : u.role === "guide" 
                                ? "bg-amber-500/10 text-amber-400 border-amber-500/25" 
                                : "bg-neutral-800 text-neutral-400 border-neutral-700/60"
                            }`}>
                              {u.role}
                            </span>
                          </div>
                          <p className="text-[10px] text-neutral-400 font-mono truncate font-bold">
                            ID: <span className="text-neutral-350 font-semibold">{u.email || u.id}</span>
                          </p>
                          {u.phoneOrTelegram && (
                            <p className="text-[10px] text-neutral-400 font-bold leading-none">
                              Телефон: <span className="text-neutral-300 font-semibold">{u.phoneOrTelegram}</span>
                            </p>
                          )}
                        </div>

                        <button 
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-2 bg-red-400/10 hover:bg-red-400/20 text-red-400 rounded-xl text-[10px] font-bold transition flex items-center justify-center gap-1.5 shrink-0 scale-active border border-red-500/10 cursor-pointer"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                          <span>Стереть</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </motion.div>
          )}

        </AnimatePresence>

      </div>

    </div>
  );
}
