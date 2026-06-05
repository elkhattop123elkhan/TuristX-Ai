import { useState, useEffect } from "react";
import { 
  auth, db, handleFirestoreError, OperationType, signInWithGoogle 
} from "./lib/firebase";
import { 
  onAuthStateChanged, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword 
} from "firebase/auth";
import { 
  doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, getDocs 
} from "firebase/firestore";
import { 
  I18nProvider, useTranslation, Language 
} from "./lib/i18n";
import { 
  Compass, Laptop, Smartphone, LogIn, Sparkles, User, Shield, 
  MapPin, CheckCircle, Copy, AlertCircle, RefreshCw, Star 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import TouristView from "./components/TouristView";
import GuideView from "./components/GuideView";
import CompanyView from "./components/CompanyView";
import AdminView from "./components/AdminView";
import { UserProfile, UserRole } from "./types";
// @ts-ignore
import brandLogo from "./assets/images/brand_logo_turistx_1780685202289.png";

function MainApp() {
  const { t, language, setLanguage } = useTranslation();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Onboarding registration form states
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [onbFirstName, setOnbFirstName] = useState("");
  const [onbLastName, setOnbLastName] = useState("");
  const [onbYear, setOnbYear] = useState(2000);
  const [onbGender, setOnbGender] = useState<"male" | "female" | "other">("male");
  const [onbPhone, setOnbPhone] = useState("");

  // Monitor Auth Changes
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        setUser(currentUser);
        await syncUserProfile(currentUser);
      } else {
        setUser(null);
        setProfile(null);
        setNeedsOnboarding(false);
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // Sync user profile from Firestore or Provision
  const syncUserProfile = async (currentUser: any) => {
    const pRef = doc(db, "users", currentUser.uid);
    try {
      const snap = await getDoc(pRef);

      // Superadmin hardcoded check
      const isSuperAdmin = currentUser.email?.toLowerCase() === "alievelkhan4@gmail.com";

      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        
        // Force admin elevation for superadmin if they previously registered differently
        if (isSuperAdmin && data.role !== "admin") {
          await updateDoc(pRef, { role: "admin", status: "active" });
          data.role = "admin";
          data.status = "active";
        }

        setProfile(data);
        setNeedsOnboarding(false);
        setLoading(false);
      } else {
        // No direct profile under UID. Check if there is an early invitation template by email
        if (currentUser.email) {
          const emailQuery = query(collection(db, "users"), where("email", "==", currentUser.email.toLowerCase()));
          const emailDocs = await getDocs(emailQuery);

          if (!emailDocs.empty) {
            // Yes! Guide or representative already registered by email. Copy template to their UID!
            const templateDoc = emailDocs.docs[0];
            const tData = templateDoc.data();
            
            const newProfilePayload: UserProfile = {
              id: currentUser.uid,
              firstName: tData.firstName || "",
              lastName: tData.lastName || "",
              role: tData.role || "tourist",
              status: tData.status || "active",
              phoneOrTelegram: tData.phoneOrTelegram || "",
              companyId: tData.companyId || null,
              createdAt: new Date()
            };

            await setDoc(doc(db, "users", currentUser.uid), newProfilePayload);
            
            // Delete old email-keyed template to keep database clean
            if (templateDoc.id !== currentUser.uid) {
              await deleteDoc(doc(db, "users", templateDoc.id));
            }

            setProfile(newProfilePayload);
            setNeedsOnboarding(false);
            setLoading(false);
            return;
          }
        }

        // Hardcode elevate superadmin account immediately if no invite exists
        if (isSuperAdmin) {
          const newAdminPayload: UserProfile = {
            id: currentUser.uid,
            firstName: "Алиев",
            lastName: "Элхан",
            role: "admin",
            status: "active",
            phoneOrTelegram: "+998901234567",
            createdAt: new Date()
          };
          await setDoc(pRef, newAdminPayload);
          setProfile(newAdminPayload);
          setNeedsOnboarding(false);
          setLoading(false);
          return;
        }

        // New Tourist / onboarding required
        setOnbFirstName(currentUser.displayName?.split(" ")[0] || "");
        setOnbLastName(currentUser.displayName?.split(" ")[1] || "");
        setNeedsOnboarding(true);
        setLoading(false);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${currentUser.uid}`);
      setLoading(false);
    }
  };

  // Onboarding Save Handler
  const handleOnboardingSubmit = async () => {
    if (!user) return;
    if (!onbFirstName.trim() || !onbLastName.trim() || !onbPhone.trim()) {
      alert("Пожалуйста, заполните имя, фамилию и телефон!");
      return;
    }

    setLoading(true);
    try {
      const isSuperAdmin = user.email?.toLowerCase() === "alievelkhan4@gmail.com";
      const actualRole = isSuperAdmin ? "admin" : "tourist";

      const newProfile: UserProfile = {
        id: user.uid,
        firstName: onbFirstName.trim(),
        lastName: onbLastName.trim(),
        birthYear: Number(onbYear),
        gender: onbGender,
        phoneOrTelegram: onbPhone.trim(),
        role: actualRole,
        status: "active",
        createdAt: new Date()
      };

      await setDoc(doc(db, "users", user.uid), newProfile);
      setProfile(newProfile);
      setNeedsOnboarding(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-neutral-900 overflow-x-hidden antialiased flex flex-col justify-between">
      
      <div className="flex-grow flex items-center justify-center p-4">
        
        {/* LOADING STATE VIEW */}
        {loading && (
          <div className="text-center space-y-2 p-12">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
            <p className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">{t("loading")}</p>
          </div>
        )}

        {/* AUTH FORMS (LOGIN / ONBOARDING ROUTER) */}
        {!loading && !user && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.97 }} 
            animate={{ opacity: 1, scale: 1 }} 
            className="w-full max-w-sm glass-nav rounded-3xl p-8 shadow-2xl relative overflow-hidden text-center border border-white/50"
          >
            {/* Branding Accent */}
            <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-blue-500/10 rounded-full blur-xl"></div>
            
            <div className="text-center space-y-1 mb-6">
              <div className="w-16 h-16 p-1.5 bg-white/90 rounded-2xl inline-block shadow-lg shadow-blue-500/5 mb-2 overflow-hidden border border-neutral-100">
                <img 
                  src={brandLogo} 
                  alt="TuristX AI Logo" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h2 className="font-extrabold text-2xl text-neutral-900 tracking-tight font-display">TuristX <span className="text-blue-600 font-bold">AI</span></h2>
              <p className="text-xs text-neutral-500 px-4 leading-normal">{t("subtitle")}</p>
            </div>

            {/* Main Auth Buttons */}
            <div className="space-y-4">
              <button 
                id="btn_google_auth"
                onClick={signInWithGoogle}
                className="w-full py-3.5 border border-white/60 bg-neutral-950 hover:bg-neutral-900 text-white rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-2.5 shadow-md hover:shadow-lg hover:scale-[1.01] active:scale-[0.99]"
              >
                {/* Visual Vector Google-colored G Icon */}
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 shrink-0">
                  <path fill="#EA4335" d="M12.24 10.285V14.4h6.887C18.2 16.61 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.82 0 3.486.7 4.757 1.843l3.18-3.18C17.7 1.258 15.114 0 12.24 0c-6.075 0-11 4.925-11 11s4.925 11 11 11c5.684 0 10.536-4.05 11.233-9.5h-11.233z" />
                </svg>
                <span>{t("signInGoogle")}</span>
              </button>
            </div>

            {/* Footer terms */}
            <p className="text-center text-[9px] text-neutral-400 mt-6 leading-relaxed">
              Авторизуясь на платформе TuristX AI, вы соглашаетесь с условиями хранения зашифрованных сессий Firestore.
            </p>
          </motion.div>
        )}

        {/* VIEW: NEW USER INFORMATION ONBOARDING */}
        {!loading && user && needsOnboarding && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="w-full max-w-sm bg-white border border-neutral-200 rounded-3xl p-6 shadow-2xl space-y-4"
          >
            <div className="text-center pb-2 border-b">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-full inline-block mb-1">
                <User className="w-6 h-6" />
              </div>
              <h3 className="font-black text-neutral-950 text-sm leading-tight">{t("completeProfile")}</h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">Пожалуйста, внесите регистрационные данные в базу данных.</p>
            </div>

            <div className="space-y-3.5 text-xs text-neutral-700">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-400">{t("firstName")}</label>
                  <input 
                    type="text" 
                    value={onbFirstName} 
                    onChange={(e) => setOnbFirstName(e.target.value)} 
                    placeholder="Алиев"
                    className="w-full bg-neutral-50 border rounded-lg p-2 focus:ring-1 focus:ring-blue-500 focus:bg-white focus:outline-none transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-400">{t("lastName")}</label>
                  <input 
                    type="text" 
                    value={onbLastName} 
                    onChange={(e) => setOnbLastName(e.target.value)}
                    placeholder="Элхан" 
                    className="w-full bg-neutral-50 border rounded-lg p-2 focus:ring-1 focus:ring-blue-500 focus:bg-white focus:outline-none transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-400">{t("birthYear")}</label>
                  <input 
                    type="number" 
                    value={onbYear} 
                    onChange={(e) => setOnbYear(Number(e.target.value))} 
                    className="w-full bg-neutral-50 border rounded-lg p-2 focus:ring-1 focus:ring-blue-500 focus:outline-none transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-400">{t("gender")}</label>
                  <select 
                    value={onbGender} 
                    onChange={(e: any) => setOnbGender(e.target.value)}
                    className="w-full bg-neutral-50 border rounded-lg p-2 focus:ring-1 focus:ring-blue-500 focus:outline-none transition"
                  >
                    <option value="male">{t("male")}</option>
                    <option value="female">{t("female")}</option>
                    <option value="other">{t("other")}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-400">{t("phoneOrTelegram")}</label>
                <input 
                  type="text" 
                  value={onbPhone} 
                  onChange={(e) => setOnbPhone(e.target.value)} 
                  placeholder="+99890XXXXXXX или @telegram"
                  className="w-full bg-neutral-50 border rounded-lg p-2 focus:ring-1 focus:ring-blue-500 focus:bg-white focus:outline-none transition"
                />
              </div>

              {/* Onboarding automatic user registration info */}
              <div className="p-3 bg-neutral-50 border border-neutral-150 rounded-2xl text-[11px] text-neutral-500 leading-normal flex items-start gap-2 select-none">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full shrink-0 mt-1.5"></span>
                <span>Вы автоматически регистрируетесь как <strong>Путешественник (Tourist)</strong>. Пройдя регистрацию, вы разблокируете ИИ-составление маршрутов, бронирование экскурсий и чат-комнаты.</span>
              </div>

            </div>

            <button 
              onClick={handleOnboardingSubmit}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold scale-active mt-2 transition"
            >
              Завершить регистрацию
            </button>
          </motion.div>
        )}

        {/* MAIN MODULES PORTAL CHANGER (AUTHENTICATED ROUTING MATRIX) */}
        {!loading && user && !needsOnboarding && profile && (
          <div className="w-full max-w-4xl">
            
            {/* Frozen lockout security catch */}
            {profile.status === "frozen" ? (
              <div className="max-w-md mx-auto bg-white border rounded-3xl p-6 text-center space-y-4 shadow-xl">
                <AlertCircle className="w-12 h-12 text-red-600 mx-auto" />
                <h3 className="font-extrabold text-neutral-950 text-base">Аккаунт заблокирован!</h3>
                <p className="text-xs text-neutral-500 leading-relaxed">{t("userAccountFrozen")}</p>
                
                <button 
                  onClick={() => signOut(auth)}
                  className="w-full py-2.5 bg-neutral-900 text-white rounded-xl text-xs font-bold transition"
                >
                  Выйти из системы
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Main dynamic roles subviews routing */}
                {profile.role === "tourist" && <TouristView />}
                {profile.role === "guide" && <GuideView />}
                {profile.role === "company" && <CompanyView />}
                {profile.role === "admin" && <AdminView />}
              </div>
            )}

          </div>
        )}

      </div>

      {/* Embedded visual styling credits footer */}
      <footer className="shrink-0 text-center py-4 text-[9px] text-neutral-400 border-t bg-white">
         TuristX AI Platform • San Francisco/Inter Pairing UI Framework
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <MainApp />
    </I18nProvider>
  );
}
