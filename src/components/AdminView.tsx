import { useState, useEffect } from "react";
import { 
  Shield, Plus, Trash2, Check, X, ShieldCheck, 
  Settings, Users, Briefcase, RefreshCw, AlertTriangle,
  LogOut, Compass, TrendingUp, CheckCircle, ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { 
  collection, doc, setDoc, updateDoc, deleteDoc, 
  onSnapshot, getDocs, query, where, addDoc 
} from "firebase/firestore";
import { CompanyType, UserProfile, TourType, BookingType } from "../types";
// @ts-ignore
import brandLogo from "../assets/images/brand_logo_turistx_1780685202289.png";

export default function AdminView() {
  const [companies, setCompanies] = useState<CompanyType[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [tours, setTours] = useState<TourType[]>([]);
  const [bookings, setBookings] = useState<BookingType[]>([]);
  
  // Create Company Form States
  const [newCompanyName, setNewCompanyName] = useState("");
  const [newCompanyRep, setNewCompanyRep] = useState("");
  const [newCompanyEmail, setNewCompanyEmail] = useState("");
  const [compSuccessMessage, setCompSuccessMessage] = useState("");

  // Promote Admin State
  const [promoteEmail, setPromoteEmail] = useState("");
  const [promoteSuccessMessage, setPromoteSuccessMessage] = useState("");

  const user = auth.currentUser;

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
        createdAt: new Date()
      };

      // 1. Create company record
      await setDoc(compRef, payload);

      // 2. Associate representative inside the users table with appropriate companyId
      const userRef = doc(db, "users", repEmailClean);
      await setDoc(userRef, {
        id: repEmailClean,
        firstName: newCompanyRep.trim().split(" ")[0] || "Rep",
        lastName: newCompanyRep.trim().split(" ")[1] || "Rep",
        email: repEmailClean,
        role: "company",
        status: "active",
        companyId: compRef.id,
        createdAt: new Date()
      });

      setCompSuccessMessage(`Агентство '${newCompanyName}' успешно поставлено на учет!`);
      setNewCompanyName("");
      setNewCompanyRep("");
      setNewCompanyEmail("");

      setTimeout(() => setCompSuccessMessage(""), 5000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "companies");
    }
  };

  // Toggle Freeze Status
  const handleToggleFreeze = async (company: CompanyType) => {
    const targetStatus = company.status === "active" ? "frozen" : "active";
    
    try {
      // 1. Update company status
      await updateDoc(doc(db, "companies", company.id), {
        status: targetStatus
      });

      // 2. Update user representative profile status in users too
      const assocUserQuery = query(collection(db, "users"), where("companyId", "==", company.id));
      const assocUserDocs = await getDocs(assocUserQuery);
      for (const ud of assocUserDocs.docs) {
        await updateDoc(doc(db, "users", ud.id), { status: targetStatus });
      }

      // 3. Auto-cancelling future pending or approved bookings hosted by this agency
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
      // Create or update user profile with admin role mapping
      const ref = doc(db, "users", cleanEmail);
      await setDoc(ref, {
        id: cleanEmail,
        firstName: "System Admin",
        lastName: "Admin",
        role: "admin",
        status: "active",
        createdAt: new Date()
      }, { merge: true });

      setPromoteSuccessMessage(`Пользователь ${promoteEmail} теперь является со-администратором!`);
      setPromoteEmail("");
       
      setTimeout(() => setPromoteSuccessMessage(""), 5000);
    } catch (e) {
      console.error(e);
    }
  };

  // Delete User Account
  const handleDeleteUser = async (id: string) => {
    if (!confirm("Вы действительно хотите удалить данного пользователя из реестра? Это действие необратимо.")) return;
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

  return (
    <div className="flex flex-col min-h-screen text-neutral-900 pb-16 font-sans">
      
      {/* Brand glassmorphic Apple-style Header */}
      <div className="glass-nav rounded-2xl p-5 mb-6 flex items-center justify-between shadow-lg border border-white/40 w-full transition-all duration-300">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 p-0.5 bg-white rounded-2xl shrink-0 shadow-lg border border-neutral-150 flex items-center justify-center overflow-hidden transition-transform hover:rotate-6">
            <img 
              src={brandLogo} 
              alt="TuristX AI Logo" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h2 className="font-extrabold text-neutral-950 text-xl leading-none font-display">Панель Суперадминистратора</h2>
            <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold mt-1">Отказоустойчивая система управления</p>
          </div>
        </div>

        {/* Global Exit SignOut Action explicitly provided */}
        <button 
          onClick={() => auth.signOut()}
          className="flex items-center space-x-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 rounded-xl text-xs font-bold transition duration-200 scale-active shadow-sm"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Выйти из Системы</span>
        </button>
      </div>

      <div className="space-y-6 font-sans">

        {/* APPLE WATER-GLASS REAL-TIME METRICS & ANALYTICS STATUS PANEL */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          
          <div className="glass-card p-4 rounded-[24px] flex flex-col justify-between shadow-sm border-l-4 border-l-blue-500 border border-white/50 min-h-[105px] transition-all duration-300 hover:translate-y-[-2px] hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 font-extrabold uppercase tracking-widest">Туристы</span>
              <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-3xl font-black bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent font-display">{statsTouristsCount}</div>
              <p className="text-[9px] text-neutral-400 mt-0.5">В реестре путеводителей</p>
            </div>
          </div>

          <div className="glass-card p-4 rounded-[24px] flex flex-col justify-between shadow-sm border-l-4 border-l-amber-500 border border-white/50 min-h-[105px] transition-all duration-300 hover:translate-y-[-2px] hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 font-extrabold uppercase tracking-widest">Гиды (Экскурсоводы)</span>
              <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                <ShieldAlert className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-3xl font-black bg-gradient-to-r from-orange-500 to-amber-600 bg-clip-text text-transparent font-display">{statsGuidesCount}</div>
              <p className="text-[9px] text-neutral-400 mt-0.5">Проводят трансляции</p>
            </div>
          </div>

          <div className="glass-card p-4 rounded-[24px] flex flex-col justify-between shadow-sm border-l-4 border-l-purple-500 border border-white/50 min-h-[105px] transition-all duration-300 hover:translate-y-[-2px] hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 font-extrabold uppercase tracking-widest">Агентства</span>
              <div className="p-1.5 bg-purple-50 text-purple-600 rounded-lg">
                <Briefcase className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-3xl font-black bg-gradient-to-r from-purple-600 to-fuchsia-700 bg-clip-text text-transparent font-display">{statsCompaniesCount}</div>
              <p className="text-[9px] text-neutral-400 mt-0.5">Поставщики услуг</p>
            </div>
          </div>

          <div className="glass-card p-4 rounded-[24px] flex flex-col justify-between shadow-sm border-l-4 border-l-sky-500 border border-white/50 min-h-[105px] transition-all duration-300 hover:translate-y-[-2px] hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 font-extrabold uppercase tracking-widest">Активные туры</span>
              <div className="p-1.5 bg-sky-50 text-sky-600 rounded-lg">
                <Compass className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-3xl font-black bg-gradient-to-r from-sky-500 to-indigo-600 bg-clip-text text-transparent font-display">{statsToursCount}</div>
              <p className="text-[9px] text-neutral-400 mt-0.5">Доступны для брони</p>
            </div>
          </div>

          <div className="col-span-2 md:col-span-1 glass-card p-4 rounded-[24px] flex flex-col justify-between shadow-sm border-l-4 border-l-emerald-500 border border-white/50 min-h-[105px] transition-all duration-300 hover:translate-y-[-2px] hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 font-extrabold uppercase tracking-widest">Бронирования</span>
              <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-3xl font-black bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent font-display">{statsBookingsCount}</div>
              <p className="text-[9px] text-neutral-400 mt-0.5">Резервы путешествий</p>
            </div>
          </div>
        </div>

        {/* REGISTRATION & PROVISIONING CONTAINER */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* REGISTER A NEW TRAVEL OPERATOR COMPANY */}
          <div className="glass-card rounded-3xl p-6 shadow-md border border-white/40 space-y-4">
            <div className="flex items-center space-x-2.5 border-b border-neutral-100 pb-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl shadow-md">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-extrabold text-neutral-900 text-sm font-display">Регистрация нового Агентства</h3>
                <p className="text-[10px] text-neutral-400">Ввод представителей авторизованных операторов в Узбекистане</p>
              </div>
            </div>

            {compSuccessMessage && (
              <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-xl border border-emerald-500/10 text-xs font-bold leading-normal flex items-start gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{compSuccessMessage}</span>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-400">Название компании</label>
                <input 
                  type="text" 
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  placeholder="Например: Silk Road Discovery (Samarkand)"
                  className="bg-white border rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500/20 focus:outline-none text-neutral-800 text-xs font-medium"
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-400">ФИО представителя (Директор / Менеджер)</label>
                <input 
                  type="text" 
                  value={newCompanyRep}
                  onChange={(e) => setNewCompanyRep(e.target.value)}
                  placeholder="Например: Камила Махмудова"
                  className="bg-white border rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500/20 focus:outline-none text-neutral-800 text-xs font-medium"
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-400">Email представителя (Вход через Google)</label>
                <input 
                  type="email" 
                  value={newCompanyEmail}
                  onChange={(e) => setNewCompanyEmail(e.target.value)}
                  placeholder="representative@domain.com"
                  className="bg-white border rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500/20 focus:outline-none text-neutral-800 text-xs font-medium"
                />
                <span className="text-[9px] text-neutral-400 font-medium leading-snug">
                  📌 После регистрации представитель авторизуется по этой почте и сможет выставлять туры на витрине.
                </span>
              </div>
            </div>

            <button 
              onClick={handleCreateCompany}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold scale-active transition shadow-md shadow-blue-600/10"
            >
              Зарегистрировать Компанию
            </button>
          </div>

          {/* DELEGATE INTERMEDIATE ADMINISTRATIVE RIGHTS */}
          <div className="glass-card rounded-3xl p-6 shadow-md border border-white/40 space-y-4">
            <div className="flex items-center space-x-2.5 border-b border-neutral-100 pb-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-xl shadow-md">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-extrabold text-neutral-900 text-sm font-display">Назначение Администраторов</h3>
                <p className="text-[10px] text-neutral-400">Передача суперадминистраторских прав со-разработчикам</p>
              </div>
            </div>

            {promoteSuccessMessage && (
               <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-xl border border-emerald-500/10 text-xs font-bold leading-normal flex items-start gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{promoteSuccessMessage}</span>
              </div>
            )}

            <p className="text-[11px] text-neutral-500 leading-normal">
              Введите адрес электронной почты учетной записи Google. Как только пользователь войдет в систему, он автоматически получит полный суперадминистраторский доступ к панели и управлению.
            </p>

            <div className="flex flex-col space-y-1 mt-2">
              <label className="text-[10px] uppercase font-bold text-neutral-400">Email со-администратора</label>
              <div className="flex space-x-2">
                <input 
                  type="email" 
                  value={promoteEmail}
                  onChange={(e) => setPromoteEmail(e.target.value)}
                  placeholder="alievelkhanadmin@gmail.com"
                  className="flex-grow bg-white border rounded-xl p-2.5 text-neutral-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                />
                <button 
                  onClick={handlePromoteAdmin}
                  className="px-5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-bold text-xs transition scale-active shrink-0 shadow-sm"
                >
                  Назначить
                </button>
              </div>
              <span className="text-[9px] text-neutral-400 font-medium leading-snug mt-1">
                ⚠️ Назначайте администраторами только проверенных сотрудников системы.
              </span>
            </div>
          </div>
        </div>

        {/* REAL-TIME OPERATIONS & DIRECTORY DATA */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* REAL OPERATOR AGENCIES DIRECTORY */}
          <div className="glass-card rounded-3xl p-6 shadow-md border border-white/40 space-y-3">
            <h4 className="font-extrabold text-neutral-900 text-xs uppercase tracking-wider font-display border-b pb-2">Каталог зарегистрированных агентств</h4>

            {companies.length === 0 ? (
              <p className="text-center text-xs text-neutral-400 py-8">В системе пока нет зарегистрированных туроператоров.</p>
            ) : (
              <div className="divide-y divide-neutral-200/50 max-h-80 overflow-y-auto pr-1 select-none space-y-1">
                {companies.map(comp => {
                  const isFrozen = comp.status === "frozen";
                  return (
                    <div key={comp.id} className="flex items-center justify-between py-3 transition duration-200 hover:bg-white/40 px-2 rounded-xl">
                      <div>
                        <div className="flex items-center space-x-2">
                          <h5 className="font-bold text-neutral-950 text-xs font-display">{comp.name}</h5>
                          {isFrozen ? (
                            <span className="bg-red-500/10 text-red-600 text-[8px] font-bold px-1.5 py-0.5 rounded border border-red-500/10 uppercase">Заморожен</span>
                          ) : (
                            <span className="bg-emerald-500/10 text-emerald-600 text-[8px] font-bold px-1.5 py-0.5 rounded border border-emerald-500/10 uppercase">Активен</span>
                          )}
                        </div>
                        <span className="text-[10px] text-neutral-500 font-medium block mt-0.5 leading-tight">Представитель: {comp.representativeName} ({comp.email})</span>
                      </div>

                      <button 
                        onClick={() => handleToggleFreeze(comp)}
                        className={`px-3 py-1.5 font-bold text-[11px] rounded-lg transition scale-active shadow-sm ${
                          isFrozen 
                            ? "bg-emerald-500 text-white hover:bg-emerald-600" 
                            : "bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white border border-red-500/15"
                        }`}
                      >
                        {isFrozen ? "Разморозить" : "Деактивировать / Заморозить"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* REAL ACTIVE GLOBAL USERS ACCOUNT DIRECTORY */}
          <div className="glass-card rounded-3xl p-6 shadow-md border border-white/40 space-y-3">
            <h4 className="font-extrabold text-neutral-900 text-xs uppercase tracking-wider font-display border-b pb-2">Реестр пользователей системы</h4>

            {usersList.length === 0 ? (
              <p className="text-center text-xs text-neutral-400 py-8">Пользователи не зарегистрированы.</p>
            ) : (
              <div className="divide-y divide-neutral-200/50 max-h-80 overflow-y-auto pr-1 space-y-1">
                {usersList.map(u => (
                  <div key={u.id} className="flex items-center justify-between py-3 transition duration-200 hover:bg-white/40 px-2 rounded-xl">
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-neutral-900 text-xs font-display">{u.firstName} {u.lastName}</span>
                        <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.2 rounded border ${
                          u.role === "admin" 
                          ? "bg-purple-100 text-purple-700 border-purple-200" 
                          : u.role === "company" 
                          ? "bg-blue-100 text-blue-700 border-blue-200" 
                          : u.role === "guide" 
                          ? "bg-orange-100 text-orange-700 border-orange-200" 
                          : "bg-neutral-100 text-neutral-700 border-neutral-200"
                        }`}>
                          {u.role}
                        </span>
                      </div>
                      <span className="text-[10px] text-neutral-400 font-mono block leading-none">{u.email || u.id} • {u.phoneOrTelegram || "Без контакта"}</span>
                    </div>

                    <button 
                      onClick={() => handleDeleteUser(u.id)}
                      className="p-1 px-2.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 rounded-lg text-[10px] font-extrabold transition scale-active shadow-inner"
                    >
                      Исключить
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
