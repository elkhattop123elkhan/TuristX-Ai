import { useState, useEffect } from "react";
import { 
  Shield, Plus, IceCream, Trash, Check, X, ShieldCheck, 
  Settings, Users, Briefcase, RefreshCw, AlertTriangle 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "../lib/i18n";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { 
  collection, doc, setDoc, updateDoc, deleteDoc, 
  onSnapshot, getDocs, query, where, addDoc 
} from "firebase/firestore";
import { CompanyType, UserProfile } from "../types";

export default function AdminView() {
  const { t } = useTranslation();
  const [companies, setCompanies] = useState<CompanyType[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  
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

      setCompSuccessMessage(`Компания '${newCompanyName}' успешно зарегистрирована!`);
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

      setPromoteSuccessMessage(`Пользователь с адресом ${promoteEmail} успешно возведен в сан Администратора!`);
      setPromoteEmail("");
       
      setTimeout(() => setPromoteSuccessMessage(""), 5000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50 text-neutral-900 font-sans pb-10">
      
      {/* Brand banner Header */}
      <div className="flex items-center space-x-2.5 pb-4 mb-4 border-b">
        <div className="p-2.5 bg-neutral-950 text-white rounded-2xl shadow-xl">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h2 className="font-extrabold text-neutral-950 text-lg leading-tight">Панель Суперадминистратора</h2>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">System Authority</p>
        </div>
      </div>

      <div className="space-y-6">

        {/* PROVISION NEW TRAVEL COMPANY CARD */}
        <div className="bg-white border text-xs border-neutral-200 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-neutral-800 text-sm border-b pb-2 flex items-center gap-1.5ClassName">
            <Plus className="w-5 h-5 text-neutral-900" />
            <span>Регистрация нового Агентства</span>
          </h3>

          {compSuccessMessage && (
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-700 font-semibold mb-2">{compSuccessMessage}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input 
              type="text" 
              value={newCompanyName}
              onChange={(e) => setNewCompanyName(e.target.value)}
              placeholder="Название компании (например, Oq-Yo'l Travel)"
              className="bg-neutral-50 border rounded-xl p-2.5 focus:ring-1 focus:ring-blue-500 text-neutral-800 text-xs"
            />
            <input 
              type="text" 
              value={newCompanyRep}
              onChange={(e) => setNewCompanyRep(e.target.value)}
              placeholder="ФИО представителя"
              className="bg-neutral-50 border rounded-xl p-2.5 focus:ring-1 focus:ring-blue-500 text-neutral-800 text-xs"
            />
            <input 
              type="email" 
              value={newCompanyEmail}
              onChange={(e) => setNewCompanyEmail(e.target.value)}
              placeholder="Email представителя для Google Входа"
              className="bg-neutral-50 border rounded-xl p-2.5 focus:ring-1 focus:ring-blue-500 text-neutral-800 text-xs"
            />
          </div>

          <button 
            onClick={handleCreateCompany}
            className="px-6 py-2.5 bg-neutral-950 hover:bg-neutral-900 text-white rounded-xl font-bold transition scale-active"
          >
            Зарегистрировать Компанию
          </button>
        </div>

        {/* COMPANIES DIRECTORY AND FREEZING MODULE */}
        <div className="bg-white border text-xs border-neutral-200 rounded-3xl p-6 shadow-sm space-y-3">
          <h4 className="font-extrabold text-neutral-950 text-xs uppercase tracking-wider text-neutral-400">Каталог зарегистрированных агентств</h4>

          {companies.length === 0 ? (
            <p className="text-center text-xs text-neutral-400 py-6">В системе пока нет зарегистрированных туроператоров.</p>
          ) : (
            <div className="divide-y max-h-80 overflow-y-auto pr-1 select-none">
              {companies.map(comp => {
                const isFrozen = comp.status === "frozen";
                return (
                  <div key={comp.id} className="flex items-center justify-between py-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h5 className="font-bold text-neutral-950 text-xs">{comp.name}</h5>
                        {isFrozen ? (
                          <span className="bg-red-50 text-red-600 text-[8px] font-bold px-1 py-0.2 rounded border border-red-200 uppercase">Frozen</span>
                        ) : (
                          <span className="bg-emerald-50 text-emerald-600 text-[8px] font-bold px-1 py-0.2 rounded border border-emerald-200 uppercase">Active</span>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-400 font-mono italic block">Rep: {comp.representativeName} ({comp.email})</span>
                    </div>

                    <button 
                      onClick={() => handleToggleFreeze(comp)}
                      className={`px-3 py-1 font-bold text-xs rounded-lg transition ${
                        isFrozen ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200" : "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
                      }`}
                    >
                      {isFrozen ? "Разморозить" : "Заморозить"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* PROMOTE OTHER ADMINS RIGHTS */}
        <div className="bg-white border text-xs border-neutral-200 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-neutral-800 text-sm border-b pb-2 flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5 text-neutral-900" />
            <span>Назначение Администраторов</span>
          </h3>

          {promoteSuccessMessage && (
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-700 font-semibold mb-2">{promoteSuccessMessage}</div>
          )}

          <div className="flex space-x-2 max-w-sm">
            <input 
              type="email" 
              value={promoteEmail}
              onChange={(e) => setPromoteEmail(e.target.value)}
              placeholder="Введите Email для делегирования прав"
              className="flex-grow bg-neutral-50 border rounded-xl p-2.5 text-neutral-800 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none transition"
            />
            <button 
              onClick={handlePromoteAdmin}
              className="px-5 bg-neutral-950 hover:bg-neutral-900 text-white rounded-xl font-bold text-xs transition"
            >
              Назначить
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
