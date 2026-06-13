import React, { useState, useEffect } from "react";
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
  const [syncError, setSyncError] = useState<string | null>(null);

  // Email/Password auth states
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Email login/signup handler
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError("Пожалуйста, заполните все поля!");
      return;
    }
    setLoading(true);
    setAuthError(null);
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, authEmail.trim(), authPassword.trim());
      } else {
        await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword.trim());
      }
    } catch (err: any) {
      console.error("Authentication Error: ", err);
      let localizedMsg = err.message;
      if (err.code === "auth/user-not-found" || err.message?.includes("user-not-found")) {
        localizedMsg = "Пользователь не найден. Пожалуйста, перейдите к регистрации.";
      } else if (err.code === "auth/wrong-password" || err.message?.includes("wrong-password")) {
        localizedMsg = "Неверный пароль. Попробуйте еще раз.";
      } else if (err.code === "auth/email-already-in-use" || err.message?.includes("email-already-in-use")) {
        localizedMsg = "Этот Email адрес уже зарегистрирован в системе.";
      } else if (err.code === "auth/invalid-email" || err.message?.includes("invalid-email")) {
        localizedMsg = "Неверный формат Email адреса.";
      } else if (err.code === "auth/weak-password" || err.message?.includes("weak-password")) {
        localizedMsg = "Пароль должен содержать как минимум 6 символов.";
      } else if (err.message?.includes("configuration") || err.message?.includes("disabled")) {
        localizedMsg = "Метод входа по Email не включен в Firebase Console. Включите его в разделе Authentication -> Sign-in method.";
      }
      setAuthError(localizedMsg);
    } finally {
      setLoading(false);
    }
  };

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
      setSyncError(null);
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
    let snap;
    try {
      snap = await getDoc(pRef);
    } catch (err: any) {
      console.error("Error fetching UID profile: ", err);
      setSyncError(`Ошибка при загрузке профиля по UID: ${err?.message || err}`);
      setLoading(false);
      return;
    }

    const isSuperAdmin = currentUser.email?.toLowerCase() === "alievelkhan4@gmail.com";

    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      
      // Force admin elevation for superadmin if they previously registered differently
      if (isSuperAdmin && data.role !== "admin") {
        try {
          await updateDoc(pRef, { role: "admin", status: "active" });
        } catch (err: any) {
          console.error("Error elevating superadmin: ", err);
          setSyncError(`Ошибка при повышении роли администратора: ${err?.message || err}`);
          setLoading(false);
          return;
        }
        data.role = "admin";
        data.status = "active";
      }

      setProfile(data);
      setNeedsOnboarding(false);
      setLoading(false);
    } else {
      // No direct profile under UID. Check if there is an early invitation template by email
      if (currentUser.email) {
        const emailClean = currentUser.email.toLowerCase();
        const emailDocRef = doc(db, "users", emailClean);
        let emailDocSnap;
        try {
          emailDocSnap = await getDoc(emailDocRef);
        } catch (err: any) {
          console.error("Error fetching email template: ", err);
          setSyncError(`Ошибка при проверке приглашения по Email: ${err?.message || err}`);
          setLoading(false);
          return;
        }

        if (emailDocSnap.exists()) {
          // Yes! Guide or representative already registered by email. Copy template to their UID!
          const tData = emailDocSnap.data();
          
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

          try {
            await setDoc(doc(db, "users", currentUser.uid), newProfilePayload);
          } catch (err: any) {
            console.error("Error setting profile from template: ", err);
            setSyncError(`Ошибка при создании профиля на основе приглашения: ${err?.message || err}`);
            setLoading(false);
            return;
          }
          
          // Delete old email-keyed template to keep database clean
          if (emailClean !== currentUser.uid) {
            try {
              await deleteDoc(emailDocRef);
            } catch (err: any) {
              console.error("Error deleting old template: ", err);
              setSyncError(`Ошибка при удалении временного Email-шаблона: ${err?.message || err}`);
              setLoading(false);
              return;
            }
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
        try {
          await setDoc(pRef, newAdminPayload);
        } catch (err: any) {
          console.error("Error bootstrapping superadmin: ", err);
          setSyncError(`Ошибка при инициализации администратора: ${err?.message || err}`);
          setLoading(false);
          return;
        }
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

  const isUserAuthenticated = !loading && user && !needsOnboarding && profile && profile.status !== "frozen";

  return (
    <div className={`min-h-screen overflow-x-hidden antialiased flex flex-col justify-between transition-all duration-300 ${
      isUserAuthenticated ? "bg-neutral-50 text-neutral-900" : "bg-[#050814] text-white"
    }`}>
      
      {isUserAuthenticated ? (
        <div className="flex-grow w-full">
          {profile.role === "tourist" && <TouristView />}
          {profile.role === "guide" && <GuideView />}
          {profile.role === "company" && <CompanyView />}
          {profile.role === "admin" && <AdminView />}
        </div>
      ) : (
        <main className="flex-grow flex items-center justify-center p-4 relative overflow-hidden bg-[#050814]">
          {/* Glowing Accents for strict elegant style */}
          <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[140px] pointer-events-none" />
          
          {/* LOADING STATE VIEW */}
          <AnimatePresence>
            {loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center space-y-4 relative z-10"
              >
                <div className="relative w-16 h-16 mx-auto">
                  <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                  <div className="absolute inset-0 border-t-4 border-blue-500 rounded-full animate-spin"></div>
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{t("loading")}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* AUTH FORMS (LOGIN / ONBOARDING ROUTER) */}
          {!loading && !user && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              className="w-full max-w-sm bg-[#090f1e]/90 border border-white/10 backdrop-blur-xl rounded-[40px] p-10 shadow-[0_25px_50px_rgba(0,0,0,0.6)] text-center relative z-10"
            >
              <div className="mb-6">
                <div className="w-16 h-16 bg-[#040813] border border-white/10 rounded-full inline-block shadow-lg shadow-blue-500/10 mb-3 overflow-hidden p-1 flex items-center justify-center">
                  <img 
                    src={brandLogo} 
                    alt="TuristX AI Logo" 
                    className="w-full h-full object-contain rounded-full"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h2 className="font-extrabold text-2xl text-white tracking-tight">TuristX <span className="text-blue-500 font-bold">AI</span></h2>
                <p className="text-xs text-slate-400 mt-1">{t("subtitle")}</p>
              </div>

              {/* Autherrors display */}
              {(authError || syncError) && (
                <div className="mb-4 p-3 bg-red-950/40 text-red-400 rounded-xl text-left text-xs flex items-start space-x-2 border border-red-500/35">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{authError || syncError}</span>
                </div>
              )}

              {/* GOOGLE SIGN IN */}
              <button 
                onClick={signInWithGoogle}
                className="w-full py-3.5 bg-white hover:bg-slate-200 text-black rounded-[20px] text-xs font-bold transition flex items-center justify-center space-x-3 shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                  <path d="M12.24 10.285V14.4h6.887C18.2 16.61 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.82 0 3.486.7 4.757 1.843l3.18-3.18C17.7 1.258 15.114 0 12.24 0c-6.075 0-11 4.925-11 11s4.925 11 11 11c5.684 0 10.536-4.05 11.233-9.5h-11.233z" />
                </svg>
                <span>{t("signInGoogle")}</span>
              </button>

              {/* DIVIDER */}
              <div className="my-5 flex items-center justify-center space-x-2">
                <div className="h-[1px] bg-white/10 flex-grow"></div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">{t("authByEmail") || "или по электронной почте"}</span>
                <div className="h-[1px] bg-white/10 flex-grow"></div>
              </div>

              {/* EMAIL/PASSWORD FORM */}
              <form onSubmit={handleEmailAuth} className="space-y-3 text-left">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">{t("enterEmail") || "Электронная почта (Email)"}</label>
                  <input 
                    type="email" 
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="company@domain.com"
                    className="w-full bg-[#050813] border border-white/15 rounded-[20px] p-4 text-xs focus:ring-2 focus:ring-blue-500/50 focus:bg-[#040710] focus:outline-none text-white transition placeholder-slate-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">{t("passwordTitle") || "Пароль"}</label>
                  <input 
                    type="password" 
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#050813] border border-white/15 rounded-[20px] p-4 text-xs focus:ring-2 focus:ring-blue-500/50 focus:bg-[#040710] focus:outline-none text-white transition placeholder-slate-600"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-[20px] text-xs font-bold transition flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl active:scale-[0.98] mt-4 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isRegistering ? (language === "ru" ? "Зарегистрироваться" : language === "uz" ? "Ro'yxatdan o'tish" : "Sign Up") : (t("loginBtn") || "Войти")}</span>
                </button>
              </form>

              {/* TOGGLE METHOD */}
              <div className="mt-4 text-xs text-slate-400">
                {isRegistering ? (language === "ru" ? "Уже есть учетная запись?" : language === "uz" ? "Profil bormi?" : "Already have an account?") : (language === "ru" ? "Нет учетной записи?" : language === "uz" ? "Profil yo'qmi?" : "Don't have an account?")}{" "}
                <button 
                  onClick={() => {
                    setIsRegistering(!isRegistering);
                    setAuthError(null);
                  }}
                  className="text-blue-400 font-bold hover:underline cursor-pointer"
                >
                  {isRegistering ? (language === "ru" ? "Войти в систему" : language === "uz" ? "Tizimga kirish" : "Sign In") : (language === "ru" ? "Зарегистрироваться за 2 секунды" : language === "uz" ? "2 soniyada ro'yxatdan o'tish" : "Register in 2 seconds")}
                </button>
              </div>

              {/* NOTICE BOX */}
              <div className="mt-6 p-3 bg-blue-950/30 border border-blue-500/20 rounded-xl text-[10px] text-slate-300 leading-normal text-left">
                {language === "ru" ? (
                  <>💡 <strong>Совет для гидов:</strong> Регистрируйтесь с тем же Email, который внесен в базу. При первом входе система его найдет.</>
                ) : language === "uz" ? (
                  <>💡 <strong>Gidlar uchun maslahat:</strong> Tizimdagi o'sha elektron pochta orqali ro'yxatdan o'ting. Birinchi kirishda profilingiz ulanadi.</>
                ) : (
                  <>💡 <strong>Tip for Guides:</strong> Please register with the email predefined in the database. First sign-in will activate your account automatically.</>
                )}
              </div>
            </motion.div>
          )}

          {/* VIEW: NEW USER INFORMATION ONBOARDING */}
          {!loading && user && needsOnboarding && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="w-full max-w-sm bg-[#090f1e]/90 border border-white/10 backdrop-blur-xl rounded-[40px] p-8 shadow-[0_25px_50px_rgba(0,0,0,0.6)] space-y-4 font-sans text-left text-white relative z-10"
            >
              <div className="text-center pb-2 border-b border-white/10 select-none">
                <div className="p-2.5 bg-blue-950/65 text-blue-400 border border-blue-500/20 rounded-full inline-block mb-1">
                  <User className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-white text-sm leading-tight">{t("completeProfile")}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">{language === "ru" ? "Пожалуйста, внесите регистрационные данные в базу данных." : language === "uz" ? "Iltimos, profilingiz ma'lumotlarini to'ldiring." : "Please input profile verification details into database."}</p>
              </div>

              <div className="space-y-3.5 text-xs text-slate-300">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t("firstName")}</label>
                    <input 
                      type="text" 
                      value={onbFirstName} 
                      onChange={(e) => setOnbFirstName(e.target.value)} 
                      placeholder={language === "ru" ? "Алиев" : language === "uz" ? "Aliev" : "Aliev"}
                      className="w-full bg-[#050813] border border-white/15 rounded-[20px] p-4 text-xs focus:ring-2 focus:ring-blue-500/50 focus:bg-[#040710] focus:outline-none text-white transition placeholder-slate-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t("lastName")}</label>
                    <input 
                      type="text" 
                      value={onbLastName} 
                      onChange={(e) => setOnbLastName(e.target.value)}
                      placeholder={language === "ru" ? "Элхан" : language === "uz" ? "Elxon" : "Elkhan"} 
                      className="w-full bg-[#050813] border border-white/15 rounded-[20px] p-4 text-xs focus:ring-2 focus:ring-blue-500/50 focus:bg-[#040710] focus:outline-none text-white transition placeholder-slate-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t("birthYear")}</label>
                    <input 
                      type="number" 
                      value={onbYear} 
                      onChange={(e) => setOnbYear(Number(e.target.value))} 
                      className="w-full bg-[#050813] border border-white/15 rounded-[20px] p-4 text-xs focus:ring-2 focus:ring-blue-500/50 focus:bg-[#040710] focus:outline-none text-white transition"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t("gender")}</label>
                    <select 
                      value={onbGender} 
                      onChange={(e: any) => setOnbGender(e.target.value)}
                      className="w-full bg-[#050813] border border-white/15 rounded-[20px] p-4 text-xs focus:ring-2 focus:ring-blue-500/50 focus:outline-none text-white transition"
                    >
                      <option value="male" className="bg-slate-900">{t("male")}</option>
                      <option value="female" className="bg-slate-900">{t("female")}</option>
                      <option value="other" className="bg-slate-900">{t("other")}</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">{t("phoneOrTelegram")}</label>
                  <input 
                    type="text" 
                    value={onbPhone} 
                    onChange={(e) => setOnbPhone(e.target.value)} 
                    placeholder="+99890XXXXXXX или @telegram"
                    className="w-full bg-[#050813] border border-white/15 rounded-[20px] p-4 text-xs focus:ring-2 focus:ring-blue-500/50 focus:bg-[#040710] focus:outline-none text-white transition placeholder-slate-600"
                  />
                </div>

                {/* Onboarding automatic user registration info */}
                <div className="p-3 bg-blue-950/30 border border-blue-500/20 rounded-2xl text-[11px] text-slate-300 leading-normal flex items-start gap-2 select-none">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full shrink-0 mt-1.5 font-sans"></span>
                  <span>
                    {language === "ru" ? (
                      <>Вы автоматически регистрируетесь как <strong>Путешественник (Tourist)</strong>. После регистрации разблокируются ИИ-маршруты, чаты и брони.</>
                    ) : language === "uz" ? (
                      <>Siz avtomatik ravishda <strong>Sayohat qiluvchi (Tourist)</strong> sifatida ro'yxatdan o'tasiz. Bunday hisob yordamida sayohat rejalaridan va chatdan foydalanasiz.</>
                    ) : (
                      <>You are registering as a <strong>Tourist</strong>, activating instant access to custom AI planners, bookings, and group chatrooms.</>
                    )}
                  </span>
                </div>

              </div>

              <button 
                onClick={handleOnboardingSubmit}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold scale-active mt-2 transition cursor-pointer"
              >
                {t("completeOnboarding") || "Завершить регистрацию"}
              </button>
            </motion.div>
          )}

          {/* Frozen lockout security catch */}
          {!loading && user && !needsOnboarding && profile && profile.status === "frozen" && (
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
          )}

          {/* Sync / Authentication Error Safe state */}
          {!loading && user && syncError && (
            <div className="max-w-md mx-auto bg-white border border-neutral-200 rounded-3xl p-6 text-center space-y-4 shadow-xl">
              <AlertCircle className="w-12 h-12 text-amber-500 mx-auto animate-pulse" />
              <h3 className="font-extrabold text-neutral-950 text-base">Ошибка синхронизации</h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Не удалось загрузить или инициализировать Ваш профиль. Это может быть связано с тем, что приглашение для Вашей учетной записи еще настраивается в панели управления, либо из-за ограничений сетевых правил базы данных.
              </p>
              
              <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-100 text-[10px] font-mono text-left max-h-32 overflow-y-auto break-all">
                {syncError}
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button 
                  onClick={() => {
                    setLoading(true);
                    setSyncError(null);
                    syncUserProfile(auth.currentUser);
                  }}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Повторить попытку
                </button>
                <button 
                  onClick={() => signOut(auth)}
                  className="w-full py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Выйти из системы
                </button>
              </div>
            </div>
          )}

        </main>
      )}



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
