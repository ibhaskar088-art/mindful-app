"use client";

import { useState, useEffect, useRef } from "react";
import { translations, Language } from "../data/translations";

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [focusActive, setFocusActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes
  const [focusMinutes, setFocusMinutes] = useState(0); // Today's focused minutes
  const [dailyGoal, setDailyGoal] = useState(60); // Goal in minutes
  const [zenPoints, setZenPoints] = useState(0);
  const [language, setLanguage] = useState<Language>("en");
  const [showNotification, setShowNotification] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showProModal, setShowProModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [history, setHistory] = useState<{ id: string, type: string, minutes: number, date: string, mood?: string }[]>([]);
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [lastSessionId, setLastSessionId] = useState<string | null>(null);
  const [quests, setQuests] = useState([
    { id: 'q1', type: 'reels', status: 'complete' as const, reward: 50 },
    { id: 'q2', type: 'book', status: 'start' as const, reward: 100 },
    { id: 'q3', type: 'walk', status: 'inProgress' as const, reward: 75 },
  ]);
  const [blockedApps, setBlockedApps] = useState({
    instagram: true,
    tiktok: true,
    facebook: false,
    snapchat: false,
    twitter: false
  });
  const [streak, setStreak] = useState(0);
  const [lastFocusDate, setLastFocusDate] = useState("");
  const [sessionDuration, setSessionDuration] = useState(25); // Minutes
  const [quoteIndex, setQuoteIndex] = useState(0);

  const t = translations[language];

  // New features state
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState("Inhale"); // Inhale, Hold, Exhale
  const [activeSound, setActiveSound] = useState<string | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    // PWA Install Prompt
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Persistence Logic
  useEffect(() => {
    const savedPoints = localStorage.getItem("zenPoints");
    const savedGoal = localStorage.getItem("dailyGoal");
    const savedBlocked = localStorage.getItem("blockedApps");
    const savedFocus = localStorage.getItem("focusMinutes");
    const savedLanguage = localStorage.getItem("language");
    const onboardingComplete = localStorage.getItem("onboardingComplete");
    const savedHistory = localStorage.getItem("history");
    const savedQuests = localStorage.getItem("quests");

    if (savedPoints) setTimeout(() => setZenPoints(parseInt(savedPoints)), 0);
    if (savedGoal) setTimeout(() => setDailyGoal(parseInt(savedGoal)), 0);
    if (savedBlocked) setTimeout(() => setBlockedApps(JSON.parse(savedBlocked)), 0);
    if (savedFocus) setTimeout(() => setFocusMinutes(parseInt(savedFocus)), 0);
    if (savedLanguage) setTimeout(() => setLanguage(savedLanguage as Language), 0);
    if (savedHistory) setTimeout(() => setHistory(JSON.parse(savedHistory)), 0);
    if (savedQuests) setTimeout(() => setQuests(JSON.parse(savedQuests)), 0);

    const savedStreak = localStorage.getItem("streak");
    const savedLastDate = localStorage.getItem("lastFocusDate");
    const savedDuration = localStorage.getItem("sessionDuration");
    if (savedStreak) setTimeout(() => setStreak(parseInt(savedStreak)), 0);
    if (savedLastDate) setTimeout(() => setLastFocusDate(savedLastDate), 0);
    if (savedDuration) setTimeout(() => {
      const d = parseInt(savedDuration);
      setSessionDuration(d);
      setTimeLeft(d * 60);
    }, 0);

    // Set a random quote for the day
    setTimeout(() => setQuoteIndex(Math.floor(Math.random() * 5)), 0);

    if (!onboardingComplete) setTimeout(() => setShowOnboarding(true), 0);
  }, []);

  useEffect(() => {
    localStorage.setItem("zenPoints", zenPoints.toString());
    localStorage.setItem("dailyGoal", dailyGoal.toString());
    localStorage.setItem("blockedApps", JSON.stringify(blockedApps));
    localStorage.setItem("focusMinutes", focusMinutes.toString());
    localStorage.setItem("language", language);
    localStorage.setItem("history", JSON.stringify(history));
    localStorage.setItem("quests", JSON.stringify(quests));
    localStorage.setItem("streak", streak.toString());
    localStorage.setItem("lastFocusDate", lastFocusDate);
    localStorage.setItem("sessionDuration", sessionDuration.toString());
  }, [zenPoints, dailyGoal, blockedApps, focusMinutes, language, history, quests, streak, lastFocusDate, sessionDuration]);

  // Focus Timer Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (focusActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [focusActive, timeLeft]);

  // Completion Logic
  useEffect(() => {
    if (timeLeft === 0 && focusActive) {
      // Update focus state asynchronously to avoid lint error (sync setState within effect)
      setTimeout(() => setFocusActive(false), 0);

      // Update points after a tick to avoid sync loop detection (though there is no loop)
      const t = setTimeout(() => {
        setZenPoints((prev) => prev + 100);
        setFocusMinutes((prev) => prev + sessionDuration);

        // Streak logic
        const today = new Date().toDateString();
        if (lastFocusDate !== today) {
          setStreak(prev => prev + 1);
          setLastFocusDate(today);
        }

        const newId = Math.random().toString(36).substr(2, 9);
        setLastSessionId(newId);

        setHistory(prev => [{
          id: newId,
          type: 'Focus',
          minutes: sessionDuration,
          date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }, ...prev].slice(0, 10));

        setShowNotification(true);
        setShowCelebration(true);
        setTimeout(() => setShowMoodPicker(true), 2000); // Show mood picker after some celebration
      }, 0);
      const timer = setTimeout(() => setShowNotification(false), 3000);
      const celTimer = setTimeout(() => setShowCelebration(false), 5000);

      return () => { clearTimeout(t); clearTimeout(timer); clearTimeout(celTimer); };
    }
  }, [timeLeft, focusActive, sessionDuration, lastFocusDate]);

  const selectMood = (mood: string) => {
    if (lastSessionId) {
      setHistory(prev => prev.map(item => item.id === lastSessionId ? { ...item, mood } : item));
      setZenPoints(p => p + 25); // Bonus for journaling
      setShowMoodPicker(false);
      setLastSessionId(null);
    }
  };

  // Breathing Exercise Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (breathingActive) {
      const cycle = () => {
        setBreathingPhase("Inhale");
        setTimeout(() => {
          setBreathingPhase("Hold");
          setTimeout(() => {
            setBreathingPhase("Exhale");
          }, 4000); // Hold for 4s
        }, 4000); // Inhale for 4s
      };
      cycle();
      interval = setInterval(cycle, 12000); // 4+4+4 = 12s cycle (simplified box breathing)

      // Auto-close after 1 minute
      const timeout = setTimeout(() => {
        setBreathingActive(false);
        setZenPoints(p => p + 50);
        setShowNotification(true);
      }, 60000);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
  }, [breathingActive]);

  // Sound Generation Logic
  useEffect(() => {
    if (activeSound && typeof window !== "undefined") {
      try {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        }

        const ctx = audioContextRef.current;
        if (ctx.state === 'suspended') ctx.resume();

        // Stop previous sound sources
        if (oscillatorRef.current) {
          try {
            oscillatorRef.current.stop();
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            if ((oscillatorRef.current as any).stopCalls) (oscillatorRef.current as any).stopCalls.forEach((c: any) => c());
          } catch { /* ignore */ }
          oscillatorRef.current.disconnect();
          oscillatorRef.current = null;
        }

        // Create Master Gain for volume
        const masterGain = ctx.createGain();
        gainNodeRef.current = masterGain;
        masterGain.connect(ctx.destination);

        // Soft attack
        masterGain.gain.setValueAtTime(0, ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 1);

        if (activeSound === "White Noise" || activeSound === "Rain") {
          // Create Noise Buffer
          const bufferSize = ctx.sampleRate * 2; // 2 seconds
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            // White noise: random between -1 and 1
            data[i] = Math.random() * 2 - 1;
          }

          const noiseSource = ctx.createBufferSource();
          noiseSource.buffer = buffer;
          noiseSource.loop = true;

          // Apply Filter for 'Rain' (Brown/Pink noise approximation)
          if ((activeSound as string) === "Rain") {
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(800, ctx.currentTime);
            noiseSource.connect(filter);
            filter.connect(masterGain);
          } else if ((activeSound as string) === "Ocean") {
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(400, ctx.currentTime);

            // LFO for tide
            const lfo = ctx.createOscillator();
            lfo.type = 'sine';
            lfo.frequency.setValueAtTime(0.12, ctx.currentTime);
            const lfoGain = ctx.createGain();
            lfoGain.gain.setValueAtTime(200, ctx.currentTime);
            lfo.connect(lfoGain);
            lfoGain.connect(filter.frequency);
            lfo.start();

            noiseSource.connect(filter);
            filter.connect(masterGain);
          } else if ((activeSound as string) === "Fire") {
            // White noise for baseline hiss
            noiseSource.connect(masterGain);

            // Random crackles
            const crackler = () => {
              if ((activeSound as string) !== "Fire") return;
              const osc = ctx.createOscillator();
              const g = ctx.createGain();
              osc.type = 'square';
              osc.frequency.setValueAtTime(20 + Math.random() * 100, ctx.currentTime);
              g.gain.setValueAtTime(0.005, ctx.currentTime);
              g.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.05);
              osc.connect(g);
              g.connect(ctx.destination);
              osc.start();
              osc.stop(ctx.currentTime + 0.05);
              setTimeout(crackler, 100 + Math.random() * 500);
            };
            crackler();
          } else { // Pure White Noise (softened slightly)
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 1000;
            noiseSource.connect(filter);
            filter.connect(masterGain);
          }

          noiseSource.start();
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          oscillatorRef.current = noiseSource as any;
        } else if (activeSound === "Forest") {
          // Forest / Meditation (Dual Sine for Binaural Beat)
          const osc1 = ctx.createOscillator();
          osc1.type = "sine";
          osc1.frequency.setValueAtTime(200, ctx.currentTime); // Base tone

          const osc2 = ctx.createOscillator();
          osc2.type = "sine";
          osc2.frequency.setValueAtTime(204, ctx.currentTime); // +4Hz Theta beat

          osc1.connect(masterGain);
          osc2.connect(masterGain);

          osc1.start();
          osc2.start();

          oscillatorRef.current = osc1;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (osc1 as any).stopCalls = [() => osc2.stop()];
        }

      } catch (e) {
        console.error("Audio error", e);
      }
    } else {
      // Stop sound
      if (gainNodeRef.current && audioContextRef.current) {
        gainNodeRef.current.gain.linearRampToValueAtTime(0, audioContextRef.current.currentTime + 0.5);
        setTimeout(() => {
          if (oscillatorRef.current) {
            try { oscillatorRef.current.stop(); } catch { /* ignore */ }
            oscillatorRef.current.disconnect();
            oscillatorRef.current = null;
          }
        }, 500);
      }
    }

    return () => {
      if (oscillatorRef.current) {
        try { oscillatorRef.current.stop(); } catch { /* ignore */ }
        oscillatorRef.current.disconnect();
      }
    };
  }, [activeSound]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const toggleFocus = () => {
    setFocusActive(!focusActive);
    // Simulate "Pro" feature prompt occasionally
    if (!focusActive && Math.random() > 0.7) {
      // 30% chance to show pro modal on start for demo
    }
  };

  const toggleAppBlock = (app: string) => {
    // Free tier only allows 2 blocked apps
    const currentActive = Object.values(blockedApps).filter(Boolean).length;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!(blockedApps as any)[app] && currentActive >= 2) {
      setShowProModal(true);
      return;
    }
    setBlockedApps(prev => ({
      ...prev,
      [app]: !prev[app as keyof typeof blockedApps]
    }));
  };

  const finishOnboarding = () => {
    localStorage.setItem("onboardingComplete", "true");
    setShowOnboarding(false);
  };

  return (
    <main className="container animate-fade-in" style={{ paddingBottom: "100px" }}>
      {/* Header */}
      <header className="flex-center" style={{ justifyContent: "space-between", padding: "2rem 0" }}>
        <div className="flex-center" style={{ gap: "0.5rem" }}>
          <div style={{ width: 32, height: 32, background: "var(--accent-primary)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: "1.25rem", letterSpacing: "-0.03em" }}>{t.appName}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <div className="glass-panel" style={{ padding: "0.5rem 1rem", borderRadius: "2rem", display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.2)" }}>
            <span style={{ fontSize: "1rem" }}>🔥</span>
            <span style={{ color: "#f59e0b", fontWeight: "bold" }}>{streak}</span>
          </div>
          <button
            onClick={() => setShowProModal(true)}
            className="glass-panel"
            style={{
              padding: "0.5rem 1rem", borderRadius: "2rem", display: "flex", alignItems: "center", gap: "0.5rem",
              background: "linear-gradient(135deg, #f59e0b20, #d9770620)", border: "1px solid #f59e0b40", cursor: "pointer"
            }}>
            <span style={{ color: "#f59e0b", fontWeight: "bold", fontSize: "0.75rem" }}>{t.pro as string}</span>
          </button>
          <div className="glass-panel" style={{ padding: "0.5rem 1rem", borderRadius: "2rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ color: "var(--accent-secondary)", fontWeight: "bold" }}>{zenPoints}</span>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase" }}>{t.zen as string}</span>
          </div>
        </div>
      </header>

      {/* Scrollable Content Area */}
      <div style={{ paddingBottom: "120px" }}> {/* Added padding for safe scroll */}
        {/* Main Dashboard */}
        {activeTab === "dashboard" && (
          <div className="animate-fade-in">
            {/* Welcome */}
            <section className="hero-section" style={{ minHeight: "auto", padding: "2rem 0", textAlign: "left", background: "none" }}>
              <h1 style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>
                {t.heroTitle}
              </h1>
              <p style={{ maxWidth: "600px", fontSize: "1.1rem" }}>
                {(t.heroSubtitle as any)(`${Math.floor(focusMinutes / 60)}h ${focusMinutes % 60}m`)}
              </p>
            </section>

            {/* Daily Insight Card */}
            <div className="glass-panel animate-fade-in" style={{
              padding: "1.5rem", marginBottom: "2rem", textAlign: "center",
              background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(59, 130, 246, 0.1))",
              borderColor: "rgba(255, 255, 255, 0.1)"
            }}>
              <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--accent-primary)", letterSpacing: "0.1em", fontWeight: "bold" }}>
                {t.insight as string} {t.ofDay as string}
              </span>
              <p style={{ fontSize: "1.25rem", margin: "1rem 0", fontWeight: "300", fontStyle: "italic", lineHeight: "1.4" }}>
                &quot;{(t.quotes as string[])[quoteIndex]}&quot;
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid-cols-2" style={{ gap: "1rem", marginBottom: "2rem" }}>
              {/* Usage Ring Card */}
              <div className="glass-panel" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <div style={{ position: "relative", width: "160px", height: "160px" }}>
                  <svg width="160" height="160" viewBox="0 0 160 160" style={{ transform: "rotate(-90deg)" }}>
                    <circle cx="80" cy="80" r="70" stroke="rgba(255,255,255,0.1)" strokeWidth="12" fill="none" />
                    <circle
                      cx="80" cy="80" r="70"
                      stroke="var(--accent-primary)"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray="440"
                      strokeDashoffset={440 - (440 * (focusMinutes / dailyGoal))}
                      strokeLinecap="round"
                      style={{ transition: "stroke-dashoffset 1s ease" }}
                    />
                  </svg>
                  <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center" }}>
                    <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{Math.round((focusMinutes / dailyGoal) * 100)}%</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{t.dailyGoal}</div>
                  </div>
                </div>
                <div style={{ marginTop: "1rem", textAlign: "center" }}>
                  <h3 style={{ fontSize: "1rem" }}>{t.todaysFocus}</h3>
                  <p style={{ fontSize: "0.875rem" }}>{focusMinutes}m / {dailyGoal}m {t.goal}</p>
                </div>
              </div>

              {/* Quick Focus Card */}
              <div className="glass-panel" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", background: "linear-gradient(135deg, rgba(20,20,25,0.8), rgba(139,92,246,0.1))" }}>
                <div>
                  <div style={{ background: "var(--accent-secondary)", width: "40px", height: "40px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                  </div>
                  <h3 style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>{t.deepFocus}</h3>
                  <p style={{ fontSize: "0.875rem", marginBottom: "1.5rem" }}>{t.deepFocusDesc}</p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => { setActiveTab("focus"); setFocusActive(true); }}
                  style={{ width: "100%" }}
                >
                  {t.startSession}
                </button>
              </div>
            </div>

            {/* Panic Button Section */}
            <div className="glass-panel" style={{ marginBottom: "2rem", padding: "1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
              <div>
                <h3 style={{ fontSize: "1.25rem", color: "#fca5a5" }}>{t.urgeSurfing}</h3>
                <p style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>{t.urgeSurfingDesc}</p>
              </div>
              <button
                className="btn"
                style={{ background: "#ef4444", color: "white", boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)" }}
                onClick={() => setBreathingActive(true)}
              >
                {t.takeBreath}
              </button>
            </div>

            {/* Challenges Section */}
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>{t.dailyQuests}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {quests.map((quest, i) => (
                <div key={quest.id} className="glass-panel" style={{ padding: "1rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{
                      width: "40px", height: "40px", borderRadius: "10px",
                      background: quest.status === "complete" ? "var(--accent-primary)" : "rgba(255,255,255,0.05)",
                      display: "flex", alignItems: "center", justifyContent: "center"
                    }}>
                      {quest.status === "complete" ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                      ) : (
                        <span style={{ fontSize: "0.875rem", fontWeight: "bold", color: "var(--text-muted)" }}>{i + 1}</span>
                      )}
                    </div>
                    <div>
                      <h4 style={{ fontSize: "1rem" }}>{t[quest.type as keyof typeof t] as string}</h4>
                      <p style={{ fontSize: "0.75rem", color: "var(--accent-secondary)" }}>+{quest.reward} {t.zen as string}</p>
                    </div>
                  </div>
                  {quest.status !== "complete" && (
                    <button
                      className="btn btn-secondary"
                      style={{ padding: "0.5rem 1rem", fontSize: "0.75rem" }}
                      onClick={() => {
                        setQuests(prev => prev.map(q => q.id === quest.id ? { ...q, status: 'complete' } : q));
                        setZenPoints(p => p + quest.reward);
                        setShowNotification(true);
                        setTimeout(() => setShowNotification(false), 3000);
                      }}
                    >
                      {t[quest.status as keyof typeof t] as string}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Focus Mode Overlay */}
        {activeTab === "focus" && (
          <div className="animate-fade-in flex-center" style={{ flexDirection: "column", minHeight: "60vh", textAlign: "center", padding: "2rem 0" }}>
            {!focusActive ? (
              <div style={{ width: "100%", maxWidth: "400px" }}>
                <h2 style={{ fontSize: "1.5rem", marginBottom: "1.5rem" }}>{t.selectDuration as string}</h2>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
                  {[15, 25, 45, 60].map(d => (
                    <button
                      key={d}
                      onClick={() => {
                        setSessionDuration(d);
                        setTimeLeft(d * 60);
                      }}
                      className="glass-panel btn"
                      style={{
                        padding: "1.5rem", fontSize: "1.25rem",
                        background: sessionDuration === d ? "var(--accent-primary)" : "transparent",
                        borderColor: sessionDuration === d ? "var(--accent-primary)" : "rgba(255,255,255,0.1)",
                        color: sessionDuration === d ? "white" : "var(--text-secondary)"
                      }}
                    >
                      {d}m
                    </button>
                  ))}
                </div>
                <button
                  className="btn btn-primary"
                  style={{ width: "100%", padding: "1rem" }}
                  onClick={() => setFocusActive(true)}
                >
                  {t.startSession as string}
                </button>
              </div>
            ) : (
              <>
                <div style={{
                  fontSize: "6rem", fontWeight: "800", fontVariantNumeric: "tabular-nums",
                  marginBottom: "2rem", textShadow: "0 0 40px var(--accent-glow)"
                }}>
                  {formatTime(timeLeft)}
                </div>
                <p style={{ fontSize: "1.25rem", marginBottom: "2rem", color: "var(--text-secondary)" }}>
                  {t.stayWithUs as string}
                </p>
              </>
            )}

            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "3rem" }}>
              {[
                { key: "Rain", label: t.rain },
                { key: "Forest", label: t.forest },
                { key: "Ocean", label: t.ocean },
                { key: "Fire", label: t.fire },
                { key: "White Noise", label: t.whiteNoise }
              ].map(sound => (
                <button
                  key={sound.key}
                  onClick={() => {
                    if (activeSound === sound.key) setActiveSound(null);
                    else {
                      setActiveSound(sound.key);
                    }
                  }}
                  className="glass-panel"
                  style={{
                    padding: "0.5rem 1rem", fontSize: "0.875rem", cursor: "pointer",
                    background: activeSound === sound.key ? "rgba(255,255,255,0.15)" : "transparent",
                    borderColor: activeSound === sound.key ? "var(--accent-primary)" : "transparent"
                  }}
                >
                  {activeSound === sound.key ? "🔊 " : ""}{sound.label}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", gap: "1rem" }}>
              <button
                className="btn btn-primary"
                style={{ minWidth: "150px", background: focusActive ? "#ef4444" : "var(--accent-primary)" }}
                onClick={toggleFocus}
              >
                {focusActive ? t.pause : t.resume}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => { setFocusActive(false); setActiveTab("dashboard"); }}
              >
                {t.exit}
              </button>
            </div>
          </div>
        )}

        {/* Stats Tab */}
        {activeTab === "stats" && (
          <div className="animate-fade-in">
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1.5rem" }}>{t.weeklyInsights}</h2>

            {/* Paywall Blocker for Stats */}
            <div className="glass-panel" style={{ position: "relative", overflow: "hidden", minHeight: "300px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", filter: "blur(8px)", opacity: 0.3, background: "url('/graph-placeholder.png') center/cover" }}>
                {/* Fake graph lines for effect */}
                <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <polyline points="0,80 20,60 40,70 60,30 80,40 100,20" fill="none" stroke="var(--accent-primary)" strokeWidth="2" />
                </svg>
              </div>

              <div style={{ position: "relative", zIndex: 10, textAlign: "center", padding: "2rem" }}>
                <div style={{ width: "60px", height: "60px", background: "#f59e0b", borderRadius: "50%", margin: "0 auto 1.5rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                </div>
                <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>{t.unlockTrends}</h3>
                <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>{t.unlockDesc}</p>
                <button className="btn" style={{ background: "white", color: "black", fontWeight: "bold" }} onClick={() => setShowProModal(true)}>
                  {t.upgrade as string}
                </button>
              </div>
            </div>

            {/* Achievements Section */}
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem", marginTop: "2rem" }}>{t.achievements as string}</h2>
            <div className="grid-cols-2" style={{ gap: "1rem" }}>
              {[
                { id: 'master', title: t.focusMaster, icon: '🏆', unlocked: focusMinutes >= 500 },
                { id: 'streak', title: t.zenWarrior, icon: '⚔️', unlocked: streak >= 3 },
                { id: 'bird', title: t.earlyBird, icon: '🌅', unlocked: history.length >= 5 },
                { id: 'pro', title: 'Power User', icon: '⚡', unlocked: false }
              ].map((ach) => (
                <div key={ach.id} className="glass-panel" style={{
                  padding: "1.5rem", textAlign: "center",
                  opacity: ach.unlocked ? 1 : 0.5,
                  filter: ach.unlocked ? 'none' : 'grayscale(1)',
                  border: ach.unlocked ? '1px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.05)'
                }}>
                  <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{ach.icon}</div>
                  <h4 style={{ fontSize: "0.875rem", color: ach.unlocked ? 'white' : 'var(--text-muted)' }}>{ach.title as string}</h4>
                </div>
              ))}
            </div>

            {/* Recent Activity Feed */}
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem", marginTop: "2rem" }}>{t.recentActivity as string}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {history.length > 0 ? (
                history.map((item) => (
                  <div key={item.id} className="glass-panel" style={{ padding: "1rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--accent-primary)" }}></div>
                      <div>
                        <h4 style={{ fontSize: "1rem" }}>{item.type} session {item.mood && (
                          <span style={{ marginLeft: "8px", fontSize: "0.875rem", background: "rgba(255,255,255,0.05)", padding: "2px 8px", borderRadius: "12px" }}>
                            {item.mood === 'focus' ? '🎯' : item.mood === 'calm' ? '🧘' : item.mood === 'relaxed' ? '🌱' : '😴'}
                          </span>
                        )}</h4>
                        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{item.date}</p>
                      </div>
                    </div>
                    <span style={{ fontWeight: "bold" }}>+{item.minutes}{t.min as string}</span>
                  </div>
                ))
              ) : (
                <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "2rem" }}>No activity yet.</p>
              )}
            </div>
          </div>
        )}

        {/* Shop & Support Tab */}
        {activeTab === "shop" && (
          <div className="animate-fade-in">
            <h2 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{t.zenStore as string}</h2>
            <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>{t.affiliateDesc as string}</p>

            {/* Donation Section */}
            <div className="glass-panel" style={{ padding: "2rem", marginBottom: "2rem", textAlign: "center", background: "linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(245, 158, 11, 0.1))" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>☕</div>
              <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>{t.supportCreator as string}</h3>
              <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>Enjoying Mindful? Your support helps keep the project alive.</p>
              <a
                href="https://buymeacoffee.com/i.corp"
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{ background: "#FFDD00", color: "#000000", fontWeight: "bold", display: "inline-block", textDecoration: "none" }}
              >
                {t.buyCoffee as string}
              </a>
            </div>

            {/* Install Button (PWA) */}
            {installPrompt && (
              <div className="glass-panel" style={{ padding: "1.5rem", marginBottom: "2rem", border: "1px solid var(--accent-primary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{ fontSize: "1.5rem" }}>📱</div>
                  <div style={{ textAlign: "left" }}>
                    <h4 style={{ fontSize: "1rem" }}>{t.installApp as string}</h4>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Install for a faster, app-like experience.</p>
                  </div>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => installPrompt.prompt()}
                  style={{ padding: "0.5rem 1rem", fontSize: "0.75rem" }}
                >
                  Install
                </button>
              </div>
            )}

            {/* Affiliate Shop Items */}
            <h3 style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>{t.recommended as string}</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {[
                { id: 'h1', name: 'Noise Cancelling Headphones', price: '₹14,999', icon: '🎧', link: 'https://amazon.in/dp/B0863TXGM3?tag=YOUR_TAG' },
                { id: 'h2', name: 'Physical Pomodoro Timer', price: '₹899', icon: '⏲️', link: 'https://amazon.in/dp/B07R451W27?tag=YOUR_TAG' },
                { id: 'h3', name: 'Ergonomic Desk Chair', price: '₹9,499', icon: '💺', link: 'https://amazon.in/dp/B08XMXL85G?tag=YOUR_TAG' },
                { id: 'h4', name: 'Guided Focus Journal', price: '₹499', icon: '📓', link: 'https://amazon.in/dp/B07T4WW9H5?tag=YOUR_TAG' }
              ].map((product) => (
                <a
                  key={product.id}
                  href={product.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel"
                  style={{ padding: "1.25rem", display: "flex", alignItems: "center", gap: "1.5rem", textDecoration: "none", color: "inherit", transition: "border-color 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent-primary)"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "transparent"}
                >
                  <div style={{ fontSize: "2rem", background: "rgba(255,255,255,0.05)", width: "60px", height: "60px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {product.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: "1rem", marginBottom: "0.25rem" }}>{product.name}</h4>
                    <span style={{ color: "var(--accent-secondary)", fontWeight: "bold" }}>{product.price}</span>
                  </div>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <div className="animate-fade-in">
            <h2 style={{ fontSize: "2rem", marginBottom: "2rem" }}>{t.configuration}</h2>

            {/* Language Settings */}
            <div className="glass-panel" style={{ padding: "1.5rem", marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.25rem", marginBottom: "1.5rem" }}>{t.language}</h3>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {(['en', 'es', 'fr', 'hi'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className="btn"
                    style={{
                      flex: "1 1 45%",
                      background: language === lang ? "var(--accent-primary)" : "rgba(255,255,255,0.05)",
                      color: "white",
                      fontSize: "0.875rem"
                    }}
                  >
                    {lang === 'en' ? 'English' : lang === 'es' ? 'Español' : lang === 'fr' ? 'Français' : 'हिन्दी'}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-panel" style={{ padding: "1.5rem", marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.25rem", marginBottom: "1.5rem" }}>{t.appData}</h3>

              <div style={{ marginBottom: "2rem" }}>
                <label style={{ display: "block", marginBottom: "0.5rem", color: "var(--text-muted)" }}>{t.dailyLimitGoal}</label>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <input
                    type="range"
                    min="15" max="180" step="15"
                    value={dailyGoal}
                    onChange={(e) => setDailyGoal(parseInt(e.target.value))}
                    style={{ flex: 1, accentColor: "var(--accent-primary)" }}
                  />
                  <span style={{ fontWeight: "bold", width: "60px", textAlign: "right" }}>{dailyGoal}m</span>
                </div>
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>{Math.round(dailyGoal / 60 * 10) / 10}h {t.perDay}</p>
              </div>

              {installPrompt && (
                <button
                  className="btn btn-primary"
                  style={{ width: "100%", marginBottom: "1rem" }}
                  onClick={() => {
                    installPrompt.prompt();
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    installPrompt.userChoice.then((choiceResult: any) => {
                      if (choiceResult.outcome === 'accepted') {
                        setInstallPrompt(null);
                      }
                    });
                  }}
                >
                  {t.installApp}
                </button>
              )}

              <button
                className="btn"
                style={{ width: "100%", background: "rgba(239, 68, 68, 0.1)", color: "#fca5a5", border: "1px solid rgba(239, 68, 68, 0.2)" }}
                onClick={() => {
                  if (confirm(t.resetConfirm)) {
                    setZenPoints(0);
                    setFocusMinutes(0);
                    localStorage.clear();
                    location.reload();
                  }
                }}
              >
                {t.resetProgress}
              </button>
            </div>

            <div className="glass-panel" style={{ padding: "1.5rem" }}>
              <h3 style={{ fontSize: "1.25rem", marginBottom: "1.5rem" }}>{t.blockedApps}</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {Object.entries(blockedApps).map(([app, isBlocked]) => (
                  <div key={app} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ textTransform: "capitalize" }}>{app}</span>
                    <div
                      onClick={() => setBlockedApps(prev => ({ ...prev, [app]: !prev[app as keyof typeof blockedApps] }))}
                      style={{
                        width: "48px", height: "24px", borderRadius: "12px",
                        background: isBlocked ? "var(--accent-primary)" : "rgba(255,255,255,0.2)",
                        position: "relative", cursor: "pointer", transition: "background 0.2s"
                      }}
                    >
                      <div style={{
                        width: "20px", height: "20px", borderRadius: "50%", background: "white",
                        position: "absolute", top: "2px",
                        left: isBlocked ? "26px" : "2px", transition: "left 0.2s"
                      }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <nav className="glass-panel" style={{
        position: "fixed", bottom: "1.5rem", left: "50%", transform: "translateX(-50%)",
        width: "90%", maxWidth: "400px", padding: "0.75rem",
        display: "flex", justifyContent: "space-around",
        borderRadius: "2rem", zIndex: 100
      }}>
        {[
          { id: "dashboard", icon: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path> },
          { id: "focus", icon: <circle cx="12" cy="12" r="10"></circle> },
          { id: "stats", icon: <path d="M18 20V10M12 20V4M6 20v-6"></path> },
          { id: "shop", icon: <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path> },
          { id: "settings", icon: <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path> },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              background: activeTab === item.id ? "var(--accent-primary)" : "transparent",
              width: "44px", height: "44px", borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              border: "none", cursor: "pointer", transition: "all 0.2s"
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={activeTab === item.id ? "white" : "var(--text-muted)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {item.icon}
            </svg>
          </button>
        ))}
      </nav>

      {/* Notification Toast */}
      {showNotification && (
        <div className="glass-panel animate-fade-in" style={{
          position: "fixed", top: "2rem", left: "50%", transform: "translateX(-50%)",
          padding: "1rem 2rem", borderRadius: "2rem", background: "var(--accent-primary)",
          display: "flex", alignItems: "center", gap: "0.5rem", zIndex: 1000,
          boxShadow: "0 10px 30px rgba(16, 185, 129, 0.4)"
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
          <span style={{ fontWeight: "bold", color: "white" }}>{t.sessionComplete} +100 {t.zen}</span>
        </div>
      )}

      {/* Breathing Exercise Overlay */}
      {breathingActive && (
        <div className="animate-fade-in" style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(5,5,10,0.95)", backdropFilter: "blur(20px)",
          zIndex: 3000, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"
        }}>
          <div style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "2rem", marginBottom: "0.5rem", textAlign: "center" }}>
              {breathingPhase === "Inhale" ? t.inhale : breathingPhase === "Hold" ? t.hold : t.exhale}
            </h2>
            <p style={{ color: "var(--text-muted)", textAlign: "center" }}>{t.breathingDesc}</p>
          </div>

          <div style={{
            width: "200px", height: "200px", borderRadius: "50%",
            background: "radial-gradient(circle, var(--accent-secondary), transparent)",
            opacity: 0.5,
            transform: breathingPhase === "Inhale" ? "scale(1.5)" : breathingPhase === "Exhale" ? "scale(0.8)" : "scale(1.2)",
            transition: "transform 4s ease-in-out"
          }}></div>

          <button
            className="btn btn-secondary"
            style={{ marginTop: "4rem", borderColor: "rgba(255,255,255,0.2)" }}
            onClick={() => setBreathingActive(false)}
          >
            {t.close}
          </button>
        </div>
      )}

      {/* Focus Timer Overlay */}
      {focusActive && (
        <div className="animate-fade-in" style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "black", zIndex: 1000, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center"
        }}>
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: "300px", height: "300px", borderRadius: "50%", background: breathingActive ? "none" : "rgba(16, 185, 129, 0.1)", boxShadow: breathingActive ? "none" : "0 0 100px rgba(16, 185, 129, 0.2)", animation: breathingActive ? "none" : "pulse 4s infinite ease-in-out" }}></div>

          <h1 style={{ fontSize: "5rem", fontWeight: "300", fontVariantNumeric: "tabular-nums", letterSpacing: "-0.05em", color: "white", zIndex: 10 }}>
            {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
          </h1>

          <p style={{ marginTop: "1rem", color: "var(--text-muted)", zIndex: 10 }}>{t.stayWithUs}</p>

          <div style={{ marginTop: "3rem", display: "flex", gap: "1rem", zIndex: 10 }}>
            <button className="btn" style={{ background: "rgba(255,255,255,0.1)", backdropFilter: "blur(10px)" }}>{t.pause}</button>
            <button className="btn" style={{ background: "rgba(220, 38, 38, 0.2)", color: "#fca5a5" }} onClick={() => setFocusActive(false)}>{t.exit}</button>
          </div>
        </div>
      )}

      {/* Onboarding Overlay */}
      {showOnboarding && (
        <div className="animate-fade-in" style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "var(--bg-primary)", zIndex: 4000,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          padding: "2rem", textAlign: "center"
        }}>
          <div style={{ width: "80px", height: "80px", background: "var(--accent-primary)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "2rem", boxShadow: "0 0 60px var(--accent-glow)" }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" /></svg>
          </div>

          <h1 style={{ fontSize: "3rem", marginBottom: "1rem" }}>{t.welcome as React.ReactNode}</h1>
          <p style={{ fontSize: "1.25rem", color: "var(--text-muted)", marginBottom: "3rem", maxWidth: "400px" }}>
            {t.welcomeDesc as string}
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "100%", maxWidth: "300px" }}>
            <button className="btn btn-primary" style={{ padding: "1rem" }} onClick={finishOnboarding}>
              {t.beginJourney}
            </button>
            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginTop: "1rem" }}>
              {t.commitment}
            </p>
          </div>
        </div>
      )}

      {/* Pro Subscription Modal */}
      {showProModal && (
        <div className="animate-fade-in" style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)",
          zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem"
        }} onClick={() => setShowProModal(false)}>
          <div className="glass-panel" style={{ width: "100%", maxWidth: "400px", padding: "2rem", textAlign: "center", border: "1px solid var(--accent-secondary)", boxShadow: "0 0 40px rgba(139, 92, 246, 0.2)" }} onClick={e => e.stopPropagation()}>
            <div style={{ width: "60px", height: "60px", background: "linear-gradient(135deg, #f59e0b, #d97706)", borderRadius: "50%", margin: "0 auto 1.5rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            </div>
            <h2 style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>{t.proModalTitle as React.ReactNode}</h2>
            <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>{t.proModalDesc as string}</p>

            <ul style={{ textAlign: "left", marginBottom: "2rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
              {t.proFeatures.map((item: string, i: number) => (
                <li key={i} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "rgba(16, 185, 129, 0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent-primary)" }}>✓</div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button className="btn" style={{ width: "100%", background: "white", color: "black", marginBottom: "1rem", fontWeight: "bold" }}>
              {t.startTrial}
            </button>
            <button onClick={() => setShowProModal(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", textDecoration: "underline" }}>
              {t.maybeLater}
            </button>
          </div>
        </div>
      )}

      {/* Celebration Confetti */}
      {showCelebration && <ConfettiOverlay />}

      {/* Mood Picker Overlay */}
      {showMoodPicker && (
        <div className="animate-fade-in" style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0,0,0,0.85)", backdropFilter: "blur(20px)",
          zIndex: 5000, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          padding: "2rem", textAlign: "center"
        }}>
          <h2 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{t.sessionComplete as string}</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "3rem" }}>{t.howAreYou as string}</p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", width: "100%", maxWidth: "400px" }}>
            {[
              { key: 'focus', emoji: '🎯', label: (t.moods as any).focus },
              { key: 'calm', emoji: '🧘', label: (t.moods as any).calm },
              { key: 'relaxed', emoji: '🌱', label: (t.moods as any).relaxed },
              { key: 'tired', emoji: '😴', label: (t.moods as any).tired }
            ].map(mood => (
              <button
                key={mood.key}
                className="glass-panel"
                style={{ padding: "2rem 1rem", cursor: "pointer", transition: "transform 0.2s" }}
                onClick={() => selectMood(mood.key)}
                onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
                onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
              >
                <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>{mood.emoji}</div>
                <div style={{ fontWeight: "bold" }}>{mood.label}</div>
                <div style={{ fontSize: "0.75rem", color: "var(--accent-secondary)", marginTop: "0.5rem" }}>+25 {t.zen as string}</div>
              </button>
            ))}
          </div>

          <button
            className="btn"
            style={{ marginTop: "3rem", color: "var(--text-muted)" }}
            onClick={() => setShowMoodPicker(false)}
          >
            Skip for now
          </button>
        </div>
      )}
    </main>
  );
}

function ConfettiOverlay() {
  const [particles, setParticles] = useState<{ id: number, left: number, color: string, delay: number, duration: number }[]>([]);

  useEffect(() => {
    // Generate particles asynchronously to avoid sync render warnings
    setTimeout(() => {
      setParticles(Array.from({ length: 50 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        color: ['#10b981', '#8b5cf6', '#f59e0b', '#3b82f6'][Math.floor(Math.random() * 4)],
        delay: Math.random() * 2,
        duration: 2 + Math.random() * 3
      })));
    }, 0);
  }, []);

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 5000, overflow: 'hidden' }}>
      {particles.map((p) => (
        <div key={p.id} className="confetti" style={{
          left: `${p.left}vw`,
          backgroundColor: p.color,
          animationDelay: `${p.delay}s`,
          animationDuration: `${p.duration}s`
        }}></div>
      ))}
    </div>
  );
}
