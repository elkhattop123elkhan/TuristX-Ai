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

  // Runway slide state
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Email/Password auth states
  const [authEmail, setAuthEmail] = useState("");
  const [authUsername, setAuthUsername] = useState("");
  const [authLoginOrEmail, setAuthLoginOrEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Email login/signup handler
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (isRegistering) {
      if (!authUsername.trim() || !authEmail.trim() || !authPassword.trim()) {
        setAuthError(language === "ru" ? "Пожалуйста, заполните логин, email и пароль!" : "Please fill in username, email, and password!");
        return;
      }
      if (authUsername.trim().length < 3) {
        setAuthError(language === "ru" ? "Логин должен быть длиннее 3 символов!" : "Username must be at least 3 characters.");
        return;
      }
      setLoading(true);
      try {
        const cleanUsername = authUsername.trim().toLowerCase();
        
        // Uniqueness check for username
        const usernameQuery = query(collection(db, "users"), where("username", "==", cleanUsername));
        const usernameSnap = await getDocs(usernameQuery);
        if (!usernameSnap.empty) {
          setAuthError(language === "ru" ? "Этот логин уже занят. Попробуйте другой!" : "This username is already taken.");
          setLoading(false);
          return;
        }

        // Register in firebase Auth
        const cred = await createUserWithEmailAndPassword(auth, authEmail.trim(), authPassword.trim());
        
        // Write initial profile with custom username to Firestore immediately
        const isSuperAdmin = authEmail.trim().toLowerCase() === "alievelkhan4@gmail.com";
        const initialProfile: UserProfile = {
          id: cred.user.uid,
          firstName: authUsername.trim(),
          lastName: "",
          username: cleanUsername,
          email: authEmail.trim().toLowerCase(),
          role: isSuperAdmin ? "admin" : "tourist",
          status: "active",
          createdAt: new Date()
        };
        await setDoc(doc(db, "users", cred.user.uid), initialProfile);

      } catch (err: any) {
        console.error("Registration Error: ", err);
        let localizedMsg = err.message;
        if (err.code === "auth/email-already-in-use") {
          localizedMsg = "Этот Email адрес уже зарегистрирован в системе.";
        } else if (err.code === "auth/invalid-email") {
          localizedMsg = "Неверный формат Email адреса.";
        } else if (err.code === "auth/weak-password") {
          localizedMsg = "Пароль должен содержать как минимум 6 символов.";
        }
        setAuthError(localizedMsg);
      } finally {
        setLoading(false);
      }
    } else {
      // Login mode
      if (!authLoginOrEmail.trim() || !authPassword.trim()) {
        setAuthError(language === "ru" ? "Пожалуйста, введите логин/email и пароль!" : "Please enter your username/email and password!");
        return;
      }
      setLoading(true);
      try {
        let emailToSignIn = authLoginOrEmail.trim();

        // If it does not contain '@', we query firestore to resolve username to registered email
        if (!emailToSignIn.includes("@")) {
          const cleanUsername = emailToSignIn.toLowerCase();
          const q = query(collection(db, "users"), where("username", "==", cleanUsername));
          const qSnap = await getDocs(q);
          if (qSnap.empty) {
            setAuthError(language === "ru" ? "Пользователь с таким логином не найден." : "User with this username was not found.");
            setLoading(false);
            return;
          }
          const matchingDoc = qSnap.docs[0].data();
          emailToSignIn = matchingDoc.email || "";
          if (!emailToSignIn) {
            setAuthError(language === "ru" ? "Для этого логина адрес электронной почты не найден." : "Email resolve error for this username.");
            setLoading(false);
            return;
          }
        }

        await signInWithEmailAndPassword(auth, emailToSignIn, authPassword.trim());
      } catch (err: any) {
        console.error("Authentication Error: ", err);
        let localizedMsg = err.message;
        if (err.code === "auth/user-not-found" || err.message?.includes("user-not-found")) {
          localizedMsg = "Пользователь не найден. Пожалуйста, перейдите к регистрации.";
        } else if (err.code === "auth/wrong-password" || err.message?.includes("wrong-password") || err.code === "auth/invalid-credential") {
          localizedMsg = "Неверный логин или пароль. Попробуйте еще раз.";
        }
        setAuthError(localizedMsg);
      } finally {
        setLoading(false);
      }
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
      
      let needsAutoUpdate = false;
      const updates: any = {};
      if (!data.username) {
        const cleanPref = currentUser.email ? currentUser.email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "").toLowerCase() : `user${currentUser.uid.substring(0, 5)}`;
        updates.username = cleanPref + Math.floor(100 + Math.random() * 900);
        needsAutoUpdate = true;
      }
      if (!data.email && currentUser.email) {
        updates.email = currentUser.email.toLowerCase();
        needsAutoUpdate = true;
      }

      if (needsAutoUpdate) {
        try {
          await updateDoc(pRef, updates);
          data.username = updates.username || data.username;
          data.email = updates.email || data.email;
        } catch (err) {
          console.error("Auto profile heal error: ", err);
        }
      }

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

  return (
    <div className="min-h-screen bg-[#0c0d12] text-white flex flex-col">
      {loading ? (
        <div className="flex-grow w-full min-h-screen flex items-center justify-center bg-[#0c0d12]">
          <div className="text-center space-y-4">
            <div className="relative w-16 h-16 mx-auto">
              <div className="absolute inset-0 border-4 border-white/5 rounded-full" />
              <div className="absolute inset-0 border-t-4 border-blue-500 rounded-full animate-spin" />
            </div>
            <p className="text-xs text-neutral-400 font-mono tracking-widest uppercase">
              {language === "ru" ? "Загрузка платформы..." : "Synchronizing platform..."}
            </p>
          </div>
        </div>
      ) : user && profile && !needsOnboarding && profile.status === "active" ? (
        profile.role === "admin" ? (
          <AdminView />
        ) : profile.role === "guide" ? (
          <GuideView />
        ) : profile.role === "company" ? (
          <CompanyView />
        ) : (
          <TouristView />
        )
      ) : (
        <main className="flex-grow w-full min-h-screen flex flex-col md:flex-row bg-[#0c0d12] text-white">
          {/* LEFT SIDE: INVENTIVE COZY AUTOMATED TOURIST PLACES SLIDE SHOW (RUNWAY THEMED SPLIT) */}
          <div className="hidden md:flex md:w-7/12 relative overflow-hidden flex-col justify-between p-12 bg-neutral-950 border-r border-neutral-900">
            {/* Absolute custom abstract premium color-based art background (No more raw photos!) */}
            <div className="absolute inset-0 z-0 select-none pointer-events-none overflow-hidden bg-[#07080d]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlideIndex}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                  className="absolute inset-0"
                >
                  {/* Base dynamic background matching slide theme */}
                  {currentSlideIndex === 0 && (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#0a0f24] via-[#04060e] to-[#0d1635] transition-all duration-1000">
                      {/* Tech grid/lines accent */}
                      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px]" />
                      
                      {/* Floating beautiful glowing orbs */}
                      <motion.div 
                        animate={{ x: [0, 20, -10, 0], y: [0, -30, 15, 0], scale: [1, 1.15, 0.9, 1] }}
                        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute top-1/4 left-1/4 w-[350px] h-[350px] rounded-full bg-blue-600/15 blur-[100px]"
                      />
                      <motion.div 
                        animate={{ x: [0, -30, 20, 0], y: [0, 40, -10, 0], scale: [1, 0.9, 1.1, 1] }}
                        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                        className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-cyan-500/10 blur-[120px]"
                      />
                      
                      {/* Core futuristic tech node visual elements */}
                      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center opacity-20">
                        <div className="w-96 h-96 border border-blue-500/10 rounded-full flex items-center justify-center animate-[spin_40s_linear_infinite]">
                          <div className="w-80 h-80 border border-dashed border-blue-500/20 rounded-full" />
                        </div>
                      </div>
                    </div>
                  )}

                  {currentSlideIndex === 1 && (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#05110e] via-[#020605] to-[#0c241c] transition-all duration-1000">
                      {/* Scan lines/radar grid */}
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.01)_1px,transparent_2px)] bg-[size:16px_16px]" />
                      
                      {/* Defensive shielding glowing orbs */}
                      <motion.div 
                        animate={{ x: [0, -15, 15, 0], y: [0, 20, -25, 0], scale: [1, 1.1, 0.95, 1] }}
                        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute top-1/3 right-1/4 w-[320px] h-[320px] rounded-full bg-emerald-500/15 blur-[90px]"
                      />
                      <motion.div 
                        animate={{ x: [0, 40, -20, 0], y: [0, -20, 30, 0], scale: [1, 0.85, 1.15, 1] }}
                        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                        className="absolute bottom-1/3 left-1/3 w-[360px] h-[360px] rounded-full bg-amber-500/10 blur-[100px]"
                      />

                      {/* Concentric protective radar rings */}
                      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center opacity-30">
                        <div className="w-72 h-72 border border-emerald-500/15 rounded-full flex items-center justify-center">
                          <div className="w-48 h-48 border border-dashed border-emerald-500/25 rounded-full flex items-center justify-center animate-[spin_60s_linear_infinite]">
                            <Shield className="w-12 h-12 text-emerald-500/20" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentSlideIndex === 2 && (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#12081d] via-[#050209] to-[#2b103c] transition-all duration-1000">
                      {/* Dynamic luxury velvet background sparkles or mesh */}
                      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.02),transparent)]" />
                      
                      {/* Floating hot purple/bronze visual elements */}
                      <motion.div 
                        animate={{ x: [0, 30, -15, 0], y: [0, -35, 20, 0], scale: [1, 1.2, 0.85, 1] }}
                        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute top-1/4 left-1/3 w-[380px] h-[380px] rounded-full bg-fuchsia-600/15 blur-[110px]"
                      />
                      <motion.div 
                        animate={{ x: [0, -25, 25, 0], y: [0, 30, -30, 0], scale: [1, 0.9, 1.1, 1] }}
                        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 3 }}
                        className="absolute bottom-1/4 right-1/3 w-[340px] h-[340px] rounded-full bg-amber-500/10 blur-[90px]"
                      />

                      {/* Abstract luxury deal connections circles */}
                      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center opacity-15">
                        <div className="w-96 h-96 border border-fuchsia-500/10 rounded-full flex items-center justify-center animate-[spin_55s_linear_infinite]">
                          <div className="w-56 h-56 border border-dashed border-amber-500/20 rounded-full" />
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
              {/* Sleek shadow masking for a unified UI look */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/50 z-10" />
            </div>

            {/* Top Row: Brand & Micro-Navigation Pills for high-end feel */}
            <div className="relative z-20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white p-0.5 rounded-full flex items-center justify-center shadow">
                  <img 
                    src={brandLogo} 
                    alt="TuristX AI Logo" 
                    className="w-full h-full object-contain rounded-full"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h1 className="font-extrabold text-sm tracking-tight text-white leading-none">TuristX AI</h1>
                  <span className="text-[10px] text-neutral-400 font-mono tracking-widest uppercase">UZBEKISTAN TOURISM</span>
                </div>
              </div>

              {/* Menu items representing tabs in modern runway capsule pill style */}
              <div className="hidden lg:flex items-center gap-2.5 bg-neutral-900/80 backdrop-blur-md p-1 rounded-full border border-white/10 text-[11px] font-medium text-neutral-300">
                {["Product Tour", "Scam Detection", "Cultural Rules", "B2B Deals", "Zero Trust"].map((tab, idx) => (
                  <button
                    key={tab}
                    onClick={() => setCurrentSlideIndex(idx % 3)}
                    className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                      currentSlideIndex === idx % 3 ? "bg-white text-black font-semibold shadow" : "hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Middle decorative center elements representing smart places */}
            <div className="relative z-20 max-w-lg mt-auto mb-10 select-none">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlideIndex}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-4"
                >
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/15 text-[10px] uppercase tracking-wider text-blue-400 font-bold font-mono">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {[
                        "ADVANCED AI SCHEDULING",
                        "ZERO ACCESS FRAUD ENGINE",
                        "INTEGRATION SYSTEM"
                      ][currentSlideIndex]}
                    </span>
                  </div>

                  <h3 className="text-4xl font-extrabold tracking-tight text-white leading-tight font-sans">
                    {[
                      "One-click Route Compilation",
                      "Culture Guard & Anti-Scam",
                      "Accredited Local B2B Deals"
                    ][currentSlideIndex]}
                  </h3>

                  <p className="text-sm text-neutral-300 leading-relaxed font-sans font-light">
                    {[
                      "Instantly compile complex multisite sightseeing plans spanning Samarkand, Bukhara, and Khiva tailored to you.",
                      "Browse safely with offline dresscode rules, accredited guide verification registers, and scam risk alerts.",
                      "Verify unique coupons, scan partner QR-codes at historical sites to activate discounts, and collect loyalty benefits directly."
                    ][currentSlideIndex]}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Row: Slide Indicators + Copyright */}
            <div className="relative z-20 flex items-center justify-between text-xs text-neutral-400 border-t border-white/10 pt-6 select-none">
              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlideIndex(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                      currentSlideIndex === idx ? "bg-white w-6" : "bg-neutral-600 hover:bg-neutral-400"
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-[10px] tracking-wider uppercase text-neutral-500">© 2026 TuristX AI</span>
            </div>
          </div>

          {/* RIGHT SIDE: GLASSMORPHIC PREMIUM DARK FORM SECTION (RUNWAY PATTERN) */}
          <div className="w-full md:w-5/12 bg-[#08090d] text-white flex flex-col justify-between p-8 md:p-14 relative overflow-y-auto min-h-screen border-l border-white/5 shadow-2xl">
            {/* Safe Top Bar: Mobile Brand Indicator + Language Switch */}
            <div className="flex items-center justify-between mb-8 md:mb-0 select-none">
              <div className="flex md:hidden items-center gap-2.5">
                <div className="w-8 h-8 bg-neutral-900 p-0.5 rounded-full flex items-center justify-center border border-white/10">
                  <img src={brandLogo} alt="Logo" className="w-full h-full object-contain rounded-full" />
                </div>
                <h2 className="font-extrabold text-white text-sm tracking-tight">TuristX AI</h2>
              </div>

              {/* Language toggler */}
              <div className="md:absolute md:top-8 md:right-8 flex items-center gap-1.5 text-[11px] bg-neutral-900/60 p-1 rounded-full border border-white/10 font-bold text-neutral-300">
                <button
                  onClick={() => setLanguage("ru")}
                  className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                    language === "ru" ? "bg-white/15 text-white shadow-sm border border-white/10" : "hover:text-white hover:bg-white/5"
                  }`}
                >
                  рус
                </button>
                <button
                  onClick={() => setLanguage("uz")}
                  className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                    language === "uz" ? "bg-white/15 text-white shadow-sm border border-white/10" : "hover:text-white hover:bg-white/5"
                  }`}
                >
                  o'zb
                </button>
                <button
                  onClick={() => setLanguage("en")}
                  className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                    language === "en" ? "bg-white/15 text-white shadow-sm border border-white/10" : "hover:text-white hover:bg-white/5"
                  }`}
                >
                  eng
                </button>
              </div>
            </div>

            {/* Inner Form content container (Centered vertically) */}
            <div className="my-auto max-w-sm w-full mx-auto space-y-6">
              
              {/* LOADING INDICATOR OVERLAY */}
              {loading && (
                <div className="py-20 text-center space-y-4">
                  <div className="relative w-12 h-12 mx-auto">
                    <div className="absolute inset-0 border-4 border-white/5 rounded-full"></div>
                    <div className="absolute inset-0 border-t-4 border-blue-500 rounded-full animate-spin"></div>
                  </div>
                  <p className="text-[10px] text-neutral-400 font-extrabold uppercase tracking-widest">
                    {language === "ru" ? "Синхронизация..." : "Verifying credential..."}
                  </p>
                </div>
              )}

              {/* NORMAL REGISTER / LOGIN FLOW */}
              {!loading && !user && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-200 to-neutral-400 font-sans leading-none">
                      {isRegistering 
                        ? (language === "ru" ? "Создать аккаунт" : language === "uz" ? "Profil yaratish" : "Create your account")
                        : (language === "ru" ? "С возвращением!" : language === "uz" ? "Xush kelibsiz" : "Welcome back!")
                      }
                    </h2>
                    <p className="text-xs text-neutral-400 mt-2 font-medium">
                      {isRegistering ? (
                        <>
                          {language === "ru" ? "Уже зарегистрированы? " : language === "uz" ? "Profil bormi? " : "Already registered? "}
                          <button
                            onClick={() => {
                              setIsRegistering(false);
                              setAuthError(null);
                            }}
                            className="text-blue-400 hover:text-blue-300 hover:underline font-bold cursor-pointer bg-transparent border-none p-0 inline-block font-sans"
                          >
                            {language === "ru" ? "Войти в систему" : language === "uz" ? "Tizimga kirish" : "Sign in"}
                          </button>
                        </>
                      ) : (
                        <>
                          {language === "ru" ? "Новый пользователь? " : language === "uz" ? "Profil yo'qmi? " : "New to TuristX? "}
                          <button
                            onClick={() => {
                              setIsRegistering(true);
                              setAuthError(null);
                            }}
                            className="text-blue-400 hover:text-blue-300 hover:underline font-bold cursor-pointer bg-transparent border-none p-0 inline-block font-sans"
                          >
                            {language === "ru" ? "Создать бесплатный аккаунт" : language === "uz" ? "Profil yaratish" : "Sign up"}
                          </button>
                        </>
                      )}
                    </p>
                  </div>

                  {/* Auth / Firestore Sync Error Notification */}
                  {(authError || syncError) && (
                    <div className="p-3.5 bg-red-950/40 text-red-300 border border-red-900/50 rounded-xl text-xs leading-relaxed flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                      <span>{authError || syncError}</span>
                    </div>
                  )}

                  {/* FORM FIELDS */}
                  <form onSubmit={handleEmailAuth} className="space-y-4">
                    {isRegistering ? (
                      // REGISTRATION FIELDS (CHOOSE USERNAME, EMAIL, PASSWORD)
                      <div className="space-y-3.5 text-left">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                            {language === "ru" ? "ВВЕДИТЕ ЛОГИН" : language === "uz" ? "LOGINNI KIRITING" : "CHOOSE USERNAME"}
                          </label>
                          <input
                            type="text"
                            required
                            value={authUsername}
                            onChange={(e) => setAuthUsername(e.target.value)}
                            placeholder={language === "ru" ? "Например: khansafar" : "e.g. janesmith"}
                            className="w-full bg-[#111420]/80 border border-white/10 focus:border-blue-500 rounded-xl p-3 text-sm focus:outline-none text-white transition font-sans placeholder-neutral-500 focus:ring-1 focus:ring-blue-500/20"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                            EMAIL АДРЕС
                          </label>
                          <input
                            type="email"
                            required
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            placeholder="yourname@domain.com"
                            className="w-full bg-[#111420]/80 border border-white/10 focus:border-blue-500 rounded-xl p-3 text-sm focus:outline-none text-white transition font-sans placeholder-neutral-500 focus:ring-1 focus:ring-blue-500/20"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                            {language === "ru" ? "ПРИДУМАЙТЕ ПАРОЛЬ" : "CREATE PASSWORD"}
                          </label>
                          <input
                            type="password"
                            required
                            value={authPassword}
                            onChange={(e) => setAuthPassword(e.target.value)}
                            placeholder={language === "ru" ? "Минимум 6 символов" : "Min 6 characters"}
                            className="w-full bg-[#111420]/80 border border-white/10 focus:border-blue-500 rounded-xl p-3 text-sm focus:outline-none text-white transition font-sans placeholder-neutral-500 focus:ring-1 focus:ring-blue-500/20"
                          />
                        </div>
                      </div>
                    ) : (
                      // LOGIN FIELDS (USERNAME OR EMAIL, PASSWORD)
                      <div className="space-y-3.5 text-left">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                            {language === "ru" ? "ИМЯ ПОЛЬЗОВАТЕЛЯ ИЛИ EMAIL" : language === "uz" ? "LOGIN YOKI EMAIL" : "USERNAME OR EMAIL ADDRESS"}
                          </label>
                          <input
                            type="text"
                            required
                            value={authLoginOrEmail}
                            onChange={(e) => setAuthLoginOrEmail(e.target.value)}
                            placeholder={language === "ru" ? "Введите логин или email" : "e.g. samarkand2026"}
                            className="w-full bg-[#111420]/80 border border-white/10 focus:border-blue-500 rounded-xl p-3 text-sm focus:outline-none text-white transition font-sans placeholder-neutral-500 focus:ring-1 focus:ring-blue-500/20"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                            {language === "ru" ? "ПАРОЛЬ" : "PASSWORD"}
                          </label>
                          <input
                            type="password"
                            required
                            value={authPassword}
                            onChange={(e) => setAuthPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-[#111420]/80 border border-white/10 focus:border-blue-500 rounded-xl p-3 text-sm focus:outline-none text-white transition font-sans placeholder-neutral-500 focus:ring-1 focus:ring-blue-500/20"
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-full text-xs font-bold tracking-wider hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer font-sans shadow-lg shadow-blue-500/10"
                    >
                      {isRegistering
                        ? (language === "ru" ? "ЗАРЕГИСТРИРОВАТЬСЯ" : "SIGN UP FOR FREE")
                        : (language === "ru" ? "ВОЙТИ В СИСТЕМУ" : "LOG IN")
                      }
                    </button>
                  </form>

                  {/* OR GOOGLE BUTTON */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-center gap-3 select-none">
                      <div className="h-[1px] bg-white/10 flex-grow" />
                      <span className="text-[10px] text-neutral-500 font-bold tracking-widest uppercase">
                        {language === "ru" ? "ИЛИ" : "OR CONTINUE WITH"}
                      </span>
                      <div className="h-[1px] bg-white/10 flex-grow" />
                    </div>

                    <button
                      type="button"
                      onClick={signInWithGoogle}
                      className="w-full py-3 border border-white/10 hover:bg-white/5 text-neutral-200 bg-neutral-900/40 rounded-full text-xs font-bold transition flex items-center justify-center gap-3 cursor-pointer shadow-sm font-sans"
                    >
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" fill="currentColor">
                        <path d="M12.24 10.285V14.4h6.887C18.2 16.61 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.82 0 3.486.7 4.757 1.843l3.18-3.18C17.7 1.258 15.114 0 12.24 0c-6.075 0-11 4.925-11 11s4.925 11 11 11c5.684 0 10.536-4.05 11.233-9.5h-11.233z" />
                      </svg>
                      <span>{language === "ru" ? "Войти через Google" : "Continue with Google"}</span>
                    </button>
                  </div>

                  {/* COZY COMPLIANT TEXT DETAILS */}
                  <div className="p-3.5 bg-white/5 border border-white/5 rounded-xl text-[11px] text-neutral-400 leading-normal select-none">
                    {language === "ru" ? (
                      <>💡 <strong>Важное примечание:</strong> Сертифицированные гиды могут входить по предустановленному email, чтобы автоматически активировать аккаунт.</>
                    ) : (
                      <>💡 <strong>Guide Pre-selection:</strong> Registered guides can log in directly with predefined corporate emails for instant sync.</>
                    )}
                  </div>
                </motion.div>
              )}

              {/* USER PROFILE VERIFICATION ONBOARDING SCREEN */}
              {!loading && user && needsOnboarding && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-5"
                >
                  <div className="text-center pb-3 border-b border-white/10 select-none">
                    <div className="p-2.5 bg-white/5 border border-white/10 rounded-full inline-block mb-2">
                      <User className="w-5 h-5 text-neutral-300" />
                    </div>
                    <h3 className="font-extrabold text-white text-lg leading-tight bg-clip-text bg-gradient-to-r from-white via-neutral-100 to-neutral-300">
                      {t("completeProfile")}
                    </h3>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      {language === "ru" ? "Завершите заполнение личного профиля путешественника." : "Complete tourist ID onboarding profile."}
                    </p>
                  </div>

                  {/* FIELDS */}
                  <div className="space-y-4 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                          {t("firstName")}
                        </label>
                        <input
                          type="text"
                          required
                          value={onbFirstName}
                          onChange={(e) => setOnbFirstName(e.target.value)}
                          placeholder="Имя"
                          className="w-full bg-[#111420]/80 border border-white/10 focus:border-blue-500 rounded-lg p-3 text-xs focus:outline-none text-white transition placeholder-neutral-500 focus:ring-1 focus:ring-blue-500/20"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                          {t("lastName")}
                        </label>
                        <input
                          type="text"
                          required
                          value={onbLastName}
                          onChange={(e) => setOnbLastName(e.target.value)}
                          placeholder="Фамилия"
                          className="w-full bg-[#111420]/80 border border-white/10 focus:border-blue-500 rounded-lg p-3 text-xs focus:outline-none text-white transition placeholder-neutral-500 focus:ring-1 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                          {t("birthYear")}
                        </label>
                        <input
                          type="number"
                          value={onbYear}
                          onChange={(e) => setOnbYear(Number(e.target.value))}
                          className="w-full bg-[#111420]/80 border border-white/10 focus:border-blue-500 rounded-lg p-3 text-xs focus:outline-none text-white transition focus:ring-1 focus:ring-blue-500/20"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                          {t("gender")}
                        </label>
                        <select
                          value={onbGender}
                          onChange={(e: any) => setOnbGender(e.target.value)}
                          className="w-full bg-[#111420]/80 border border-white/10 focus:border-blue-500 rounded-lg p-3 text-xs focus:outline-none text-white transition focus:ring-1 focus:ring-blue-500/20"
                        >
                          <option value="male" className="bg-[#111420] text-white">{t("male")}</option>
                          <option value="female" className="bg-[#111420] text-white">{t("female")}</option>
                          <option value="other" className="bg-[#111420] text-white">{t("other")}</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                        {t("phoneOrTelegram")}
                      </label>
                      <input
                        type="text"
                        required
                        value={onbPhone}
                        onChange={(e) => setOnbPhone(e.target.value)}
                        placeholder="+998901234567 или @username"
                        className="w-full bg-[#111420]/80 border border-white/10 focus:border-blue-500 rounded-lg p-3 text-xs focus:outline-none text-white transition placeholder-neutral-500 focus:ring-1 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleOnboardingSubmit}
                    className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-full text-xs font-bold tracking-wider hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer font-sans shadow-lg shadow-blue-500/10"
                  >
                    Завершить регистрацию
                  </button>
                </motion.div>
              )}

              {/* FROZEN ACCOUNT SCREEN */}
              {!loading && user && !needsOnboarding && profile && profile.status === "frozen" && (
                <div className="text-center space-y-4">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
                  <h3 className="font-extrabold text-white text-base">Аккаунт заблокирован!</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    {t("userAccountFrozen") || "Доступ к системе ограничен администратором."}
                  </p>
                  <button
                    type="button"
                    onClick={() => signOut(auth)}
                    className="w-full py-3 bg-[#131520] border border-white/10 text-neutral-300 rounded-full text-xs font-bold hover:bg-[#1c1f30] transition cursor-pointer font-sans"
                  >
                    Выйти из системы
                  </button>
                </div>
              )}

              {/* SYNC PROFILE ERROR STATE */}
              {!loading && user && syncError && (
                <div className="text-center space-y-4">
                  <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
                  <h3 className="font-extrabold text-white text-base">Ошибка синхронизации</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Не удалось загрузить или инициализировать Ваш профиль в базе данных. Возможно, проект еще настраивается в панели управления, либо из-за ограничений сетевых правил базы данных.
                  </p>
                  <div className="bg-white/5 p-2.5 rounded-xl border border-white/10 text-[10px] font-mono text-left max-h-32 overflow-y-auto break-all text-neutral-300">
                    {syncError}
                  </div>
                  <div className="pt-2 flex flex-col gap-2">
                    <button
                      type="button"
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
                      type="button"
                      onClick={() => signOut(auth)}
                      className="w-full py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-bold transition cursor-pointer font-sans"
                    >
                      Выйти из системы
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* Runway footer details (Privacy Choices, terms) */}
            <div className="relative text-[10px] text-neutral-400 text-left flex items-center justify-between border-t border-white/10 pt-6 mt-8 md:mt-0 select-none">
              <span className="hover:underline cursor-pointer">Правила и условия</span>
              <span className="font-medium inline-flex items-center gap-1 cursor-pointer hover:underline text-neutral-400">
                Конфиденциальность <span className="text-[#3b82f6]">🔘✖️</span>
              </span>
            </div>

          </div>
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
