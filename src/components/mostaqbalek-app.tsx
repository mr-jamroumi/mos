"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Bell, BookOpen, CalendarDays, ChevronDown, ChevronLeft, ChevronRight,
  CircleDollarSign, CreditCard, GraduationCap, LayoutDashboard, LineChart, Menu,
  MessageCircle, MoreHorizontal, Moon, Paperclip, Play, Search, Settings,
  Radio, ShieldCheck, Star, TrendingUp, Users, X, Volume2, Maximize,
  Settings2, Send, Pin, Sun, Upload, CheckCircle2, Clock3,
  ClipboardCheck, FileText, Award, WalletCards, Video, UserRound,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import Image from "next/image";
import { formations, progressData, revenueData, students } from "@/data/mock";
import TestChatbot from "@/components/test-chatbot";

type Role = "student" | "teacher" | "admin";
type View = "dashboard" | "formations" | "formation" | "learn" | "live" | "chat" |
  "calendar" | "assignments" | "financial" | "notifications" | "settings" | "students";

const viewTitles: Record<View, string> = {
  dashboard: "Tableau de bord",
  formations: "Formations",
  formation: "Gestion des formations",
  learn: "Apprentissage",
  live: "Sessions Live",
  chat: "Messages",
  calendar: "Calendrier",
  assignments: "Devoirs & examens",
  financial: "Finances",
  notifications: "Notifications",
  settings: "Paramètres",
  students: "Étudiants",
};

const roleTitles: Record<Role, string> = {
  student: "Étudiante",
  teacher: "Professeur",
  admin: "Administrateur",
};

const roleSwitcherOptions: { role: Role; label: string; icon: typeof BookOpen }[] = [
  { role: "student", label: "Espace Étudiant", icon: BookOpen },
  { role: "teacher", label: "Espace Professeur", icon: GraduationCap },
  { role: "admin", label: "Espace Administrateur", icon: ShieldCheck },
];

const SIDEBAR_STORAGE_KEY = "mostaqbalek.sidebarExpanded";
const SIDEBAR_CHANGE_EVENT = "mostaqbalek-sidebar-change";

function subscribeSidebarState(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SIDEBAR_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SIDEBAR_CHANGE_EVENT, callback);
  };
}

function getSidebarStateSnapshot(): boolean | null {
  const savedState = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
  return savedState === null ? null : savedState === "true";
}

function getSidebarServerSnapshot(): null {
  return null;
}

const navByRole: Record<Role, { label: string; icon: typeof LayoutDashboard; view: View }[]> = {
  student: [
    { label: "Tableau de bord", icon: LayoutDashboard, view: "dashboard" },
    { label: "Mes formations", icon: BookOpen, view: "formations" },
    { label: "Explorer", icon: Search, view: "formations" },
    { label: "Calendrier", icon: CalendarDays, view: "calendar" },
    { label: "Messages", icon: MessageCircle, view: "chat" },
    { label: "Notifications", icon: Bell, view: "notifications" },
    { label: "Devoirs & examens", icon: ClipboardCheck, view: "assignments" },
    { label: "Paramètres", icon: Settings, view: "settings" },
  ],
  teacher: [
    { label: "Tableau de bord", icon: LayoutDashboard, view: "dashboard" },
    { label: "Mes formations", icon: BookOpen, view: "formations" },
    { label: "Créer une formation", icon: GraduationCap, view: "formation" },
    { label: "Étudiants", icon: Users, view: "students" },
    { label: "Sessions Live", icon: Radio, view: "live" },
    { label: "Devoirs & corrections", icon: ClipboardCheck, view: "assignments" },
    { label: "Calendrier", icon: CalendarDays, view: "calendar" },
    { label: "Revenus", icon: CreditCard, view: "financial" },
    { label: "Paramètres", icon: Settings, view: "settings" },
  ],
  admin: [
    { label: "Vue générale", icon: LayoutDashboard, view: "dashboard" },
    { label: "Utilisateurs", icon: Users, view: "students" },
    { label: "Enseignants", icon: GraduationCap, view: "students" },
    { label: "Formations", icon: BookOpen, view: "formations" },
    { label: "Inscriptions", icon: ClipboardCheck, view: "assignments" },
    { label: "Paiements", icon: CreditCard, view: "financial" },
    { label: "Retraits", icon: CircleDollarSign, view: "financial" },
    { label: "Réclamations", icon: ShieldCheck, view: "notifications" },
    { label: "Paramètres", icon: Settings, view: "settings" },
  ],
};

function Logo({ compact = false, onDark = false, replaceInitial = false }: { compact?: boolean; onDark?: boolean; replaceInitial?: boolean }) {
  return (
    <div className="logo" role={replaceInitial ? "img" : undefined} aria-label={replaceInitial ? "Mosta9balek" : undefined}>
      <div className="logo-mark">
        <Image
          src={onDark ? "/logo-mostaqbalek-white.png" : "/logo-mostaqbalek-transparent.png"}
          alt={compact ? "Logo Mostaqbalek" : ""}
          width={64}
          height={64}
          className="logo-image"
        />
      </div>
      {!compact && <span>{replaceInitial ? "osta9balek" : "Mostaqbalek"}</span>}
    </div>
  );
}

function StatCard({ title, value, change, icon: Icon, tone = "blue" }: {
  title: string; value: string; change?: string; icon: typeof Users; tone?: string;
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={20} /></div>
      <div className="stat-copy"><span>{title}</span><strong>{value}</strong></div>
      {change && <span className="stat-change"><TrendingUp size={13} /> {change}</span>}
    </div>
  );
}

function QuickAccessCard({ label, icon: Icon, onClick }: {
  label: string; icon: typeof BookOpen; onClick: () => void;
}) {
  return (
    <button className="quick-access-card" onClick={onClick}>
      <span className="quick-access-icon"><Icon size={20} /></span>
      <span>{label}</span>
      <ChevronRight size={16} aria-hidden="true" />
    </button>
  );
}

function CourseCard({ course, onOpen, showProgress = false }: {
  course: typeof formations[0]; onOpen: () => void; showProgress?: boolean;
}) {
  return (
    <button className="course-card" onClick={onOpen}>
      <div className="course-image" style={{ backgroundImage: `url(${course.image})` }}>
        {showProgress && course.progress !== undefined && <span className="progress-pill">{course.progress}%</span>}
      </div>
      <div className="course-body">
        <span className="course-subject">{course.subject} · {course.level}</span>
        <h3>{course.title}</h3>
        <p>{course.teacher}</p>
        {showProgress && course.progress !== undefined && (
          <div className="course-progress">
            <div className="course-progress-label"><span>Progression</span><strong>{course.progress}%</strong></div>
            <div className="course-progress-track"><span style={{ width: `${course.progress}%` }} /></div>
            <span className="course-continue">Continuer <ChevronRight size={14} /></span>
          </div>
        )}
        <div className="course-meta">
          <span><Star size={14} fill="#f6b94b" color="#f6b94b" /> {course.rating}</span>
          <span><Users size={14} /> {course.students.toLocaleString("fr-FR")}</span>
          <strong>{course.price === 0 ? "Gratuit" : `${course.price} DH`}</strong>
        </div>
      </div>
    </button>
  );
}

export default function MostaqbalekApp() {
  const [role, setRole] = useState<Role | null>(null);
  const [view, setView] = useState<View>("dashboard");
  const [lang, setLang] = useState("FR");
  const [rtl, setRtl] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const sidebarExpanded = useSyncExternalStore(
    subscribeSidebarState,
    getSidebarStateSnapshot,
    getSidebarServerSnapshot,
  );
  const [toast, setToast] = useState("");

  useEffect(() => {
    document.documentElement.dir = rtl ? "rtl" : "ltr";
  }, [rtl]);

  useEffect(() => {
    if (!profileMenuOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !profileMenuRef.current?.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    if (role) return;

    const sections = document.querySelectorAll(".landing-reveal");
    const revealAll = () => sections.forEach((section) => section.classList.add("is-visible"));

    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealAll();
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [role]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const toggleDarkMode = () => setDarkMode((current) => !current);

  const toggleSidebar = () => {
    const currentState = sidebarExpanded ?? window.innerWidth > 1100;
    const nextState = !currentState;
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(nextState));
    window.dispatchEvent(new Event(SIDEBAR_CHANGE_EVENT));
  };

  const sidebarToggleLabel = sidebarExpanded === null
    ? "Développer ou réduire la barre latérale"
    : sidebarExpanded
      ? "Réduire la barre latérale"
      : "Développer la barre latérale";

  if (!role) {
    return (
      <>
      <main className="entry">
        <div className="entry-deck" id="accueil">
          <nav className="entry-nav">
            <div className="logo" role="img" aria-label="Mosta9balek">
              <span className="logo-mark" aria-hidden="true">
                <Image src="/logo-mostaqbalek-transparent.png" alt="" width={64} height={64} className="logo-image" />
              </span>
              <span aria-hidden="true">osta9balek</span>
            </div>
            <div className="entry-navigation">
              <a className="entry-nav-active" href="#accueil">Accueil</a>
              <a href="#about">À propos</a>
              <a href="#features">Fonctionnalités</a>
              <button onClick={() => setRole("admin")}>Tarifs</button>
              <button className="entry-nav-cta" onClick={() => setRole("student")}><UserRound size={17} /> Connexion</button>
            </div>
          </nav>

          <section className="entry-content">
            <div className="entry-copy">
              <span className="entry-kicker">01 — IDENTIFICATION &amp; RÉSUMÉ</span>
              <h1>Un seul endroit pour <em>enseigner.</em></h1>
              <p>
                <strong>Mosta9balek</strong> est une plateforme où le professeur donne ses
                formations en ligne : vidéos, lives, replays, PDF, suivi des étudiants et
                chat dédié. Fini le jonglage entre Facebook, WhatsApp et Zoom.
              </p>
              <div className="entry-actions">
                <button className="entry-primary" onClick={() => setRole("student")}>Commencer maintenant <span>→</span></button>
                <button className="entry-secondary" onClick={() => setRole("teacher")}><span className="entry-play"><Play size={13} fill="currentColor" /></span> En savoir plus</button>
              </div>
            </div>

            <div className="entry-orb" aria-hidden="true">
              <div className="orb">
                <GraduationCap size={43} strokeWidth={1.7} />
              </div>
              <div className="orb-dot orb-dot-pink" />
              <div className="orb-dot orb-dot-blue" />
            </div>

            <div className="entry-compare">
              <div className="compare-card before">
                <span className="compare-kicker">AUJOURD&apos;HUI</span>
                <h2>5 outils éparpillés</h2>
                <div className="tool-list">
                  <div><i />Live Facebook</div>
                  <div><i />Groupe Facebook</div>
                  <div><i />Chat WhatsApp</div>
                  <div><i />Vidéos dispersées</div>
                  <div><i />Zoom</div>
                </div>
              </div>

              <button className="compare-arrow" aria-label="Entrer dans Mosta9balek" onClick={() => setRole("student")}>↗</button>

              <div className="compare-card after">
                <div className="compare-dot" />
                <span className="compare-kicker">AVEC MOSTA9BALEK</span>
                <h2>1 plateforme,<br />1 parcours</h2>
                <div className="benefit-list">
                  <div><CheckCircle2 size={18} /><span>Vidéos, lives &amp; replays</span></div>
                  <div><CheckCircle2 size={18} /><span>PDF pour chaque séance</span></div>
                  <div><CheckCircle2 size={18} /><span>Chat dédié professeur / étudiants</span></div>
                  <div><CheckCircle2 size={18} /><span>Paiement &amp; accès gérés par nous</span></div>
                  <div><CheckCircle2 size={18} /><span>Suivi de chaque étudiant</span></div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="landing-section landing-about landing-reveal" id="about">
          <div className="landing-section-inner about-layout">
            <div className="about-copy">
              <span className="landing-eyebrow">02 — À PROPOS</span>
              <h2>Un espace commun pour apprendre et enseigner.</h2>
              <p>
                Mosta9balek rassemble les enseignants et les étudiants autour d&apos;un
                parcours d&apos;apprentissage clair. Les cours, les échanges et le suivi
                pédagogique sont réunis au même endroit.
              </p>
              <p>
                Les enseignants partagent leurs contenus et accompagnent leurs classes ;
                les étudiants retrouvent leurs ressources et avancent à leur rythme.
              </p>
              <a className="landing-text-link" href="#features">Découvrir la plateforme <ChevronRight size={17} /></a>
            </div>
            <div className="about-visual" aria-label="Les enseignants et les étudiants réunis sur Mosta9balek">
              <div className="about-visual-glow" />
              <div className="about-person-card about-teacher">
                <span className="about-person-icon"><GraduationCap size={21} /></span>
                <span><strong>Enseignants</strong><small>Partagent leur expertise</small></span>
              </div>
              <div className="about-brand-card"><Logo compact /></div>
              <div className="about-person-card about-student">
                <span className="about-person-icon"><BookOpen size={20} /></span>
                <span><strong>Étudiants</strong><small>Progressent à leur rythme</small></span>
              </div>
              <div className="about-connector" aria-hidden="true"><span /><span /></div>
            </div>
          </div>
        </section>

        <section className="landing-section landing-features landing-reveal" id="features">
          <div className="landing-section-inner">
            <div className="landing-section-heading">
              <span className="landing-eyebrow">03 — FONCTIONNALITÉS</span>
              <h2>Tout le nécessaire pour apprendre ensemble.</h2>
              <p>Des outils pédagogiques essentiels, réunis dans un espace simple à utiliser.</p>
            </div>
            <div className="feature-grid">
              <FeatureCard icon={BookOpen} title="Cours en ligne" description="Retrouvez vos cours et leçons vidéo dans un parcours organisé." />
              <FeatureCard icon={Radio} title="Lives & replays" description="Participez aux sessions en direct et retrouvez les échanges." />
              <FeatureCard icon={FileText} title="PDF & documents" description="Accédez aux supports et ressources liés à vos cours." />
              <FeatureCard icon={LineChart} title="Suivi de progression" description="Visualisez votre avancement et les étapes déjà accomplies." />
              <FeatureCard icon={MessageCircle} title="Messagerie" description="Échangez avec les enseignants et votre groupe de cours." />
              <FeatureCard icon={ClipboardCheck} title="Devoirs & examens" description="Consultez les évaluations, déposez vos travaux et suivez les résultats." />
              <FeatureCard icon={CreditCard} title="Paiements & accès" description="Retrouvez les informations de paiement et l'accès à vos formations." />
            </div>
          </div>
        </section>

        <section className="landing-section landing-steps landing-reveal" id="how-it-works">
          <div className="landing-section-inner">
            <div className="landing-section-heading">
              <span className="landing-eyebrow">04 — COMMENT ÇA MARCHE ?</span>
              <h2>Commencez en trois étapes.</h2>
              <p>Un chemin simple, de la découverte d&apos;un cours à votre prochaine réussite.</p>
            </div>
            <div className="steps-grid">
              <ProcessStep number="01" icon={UserRound} title="Créez un compte" description="Choisissez votre espace et préparez votre profil." />
              <ProcessStep number="02" icon={Search} title="Trouvez votre cours" description="Explorez les formations et rejoignez celle qui vous correspond." />
              <ProcessStep number="03" icon={TrendingUp} title="Apprenez et progressez" description="Suivez les leçons, pratiquez et observez votre progression." />
            </div>
          </div>
        </section>

        <section className="landing-section landing-spaces landing-reveal" id="spaces">
          <div className="landing-section-inner">
            <div className="landing-section-heading">
              <span className="landing-eyebrow">05 — ESPACES UTILISATEURS</span>
              <h2>Un espace adapté à chaque rôle.</h2>
              <p>Choisissez un espace pour découvrir la démonstration correspondante.</p>
            </div>
            <div className="role-grid">
              <RoleButton role="student" title="Espace Étudiant" desc="Cours, progression et échanges avec votre classe." icon={BookOpen} onClick={() => setRole("student")} />
              <RoleButton role="teacher" title="Espace Enseignant" desc="Formations, étudiants et activité pédagogique." icon={GraduationCap} onClick={() => setRole("teacher")} />
              <RoleButton role="admin" title="Espace Administrateur" desc="Vue d'ensemble et gestion de la plateforme." icon={ShieldCheck} onClick={() => setRole("admin")} />
            </div>
          </div>
        </section>

        <section className="landing-cta landing-reveal" id="join">
          <div className="landing-cta-inner">
            <span className="landing-eyebrow">06 — REJOIGNEZ MOSTA9BALEK</span>
            <h2>Faites grandir votre prochain parcours d&apos;apprentissage.</h2>
            <p>Découvrez un espace pensé pour accompagner enseignants et étudiants.</p>
            <div className="landing-cta-actions">
              <button className="landing-cta-primary" onClick={() => setRole("student")}>Commencer maintenant <ChevronRight size={17} /></button>
              <a className="landing-cta-secondary" href="#spaces">Découvrir les espaces</a>
            </div>
          </div>
        </section>

        <footer className="landing-footer" id="contact">
          <div className="landing-footer-main">
            <div className="landing-footer-brand">
              <Logo onDark />
              <p>Un seul endroit pour enseigner et apprendre.</p>
            </div>
            <div className="landing-footer-links">
              <strong>Navigation</strong>
              <a href="#about">À propos</a>
              <a href="#features">Fonctionnalités</a>
              <a href="#how-it-works">Comment ça marche</a>
              <a href="#spaces">Espaces utilisateurs</a>
            </div>
            <div className="landing-footer-contact">
              <strong>Contact</strong>
              <p>Les coordonnées officielles ne sont pas encore renseignées.</p>
            </div>
          </div>
          <div className="landing-footer-bottom">
            <span>© Mosta9balek. Tous droits réservés.</span>
            <a href="#accueil">Retour en haut <ChevronRight size={14} /></a>
          </div>
        </footer>
      </main>
      <TestChatbot />
      </>
    );
  }

  const nav = navByRole[role];
  const enterView = (next: View) => { setView(next); setMenuOpen(false); };
  const switchRole = (nextRole: Role) => {
    setRole(nextRole);
    setView("dashboard");
    setMenuOpen(false);
    setProfileMenuOpen(false);
  };

  return (
    <>
    <div className={`app-shell${sidebarExpanded === true ? " sidebar-expanded" : sidebarExpanded === false ? " sidebar-collapsed" : ""}${darkMode ? " dark-mode" : ""}`}>
      {menuOpen && <button className="menu-backdrop" aria-label="Fermer" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="sidebar-head">
          <Logo replaceInitial />
          <button className="sidebar-collapse" onClick={toggleSidebar} aria-label={sidebarToggleLabel} title={sidebarToggleLabel}><ChevronLeft size={18} /></button>
          <button className="icon-btn mobile-only" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu"><X size={20} strokeWidth={1.9} /></button>
        </div>
        <nav className="side-nav">
          {nav.map((item) => (
            <button key={item.label} className={view === item.view ? "active" : ""} onClick={() => enterView(item.view)} aria-label={item.label} title={item.label}>
              <span className="nav-icon" aria-hidden="true"><item.icon size={21} strokeWidth={2} /></span>
              <span className="nav-label" aria-hidden="true">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-account" ref={profileMenuRef}>
          <button
            className="sidebar-profile"
            onClick={() => setProfileMenuOpen((open) => !open)}
            aria-label="Changer d’espace"
            aria-expanded={profileMenuOpen}
            aria-controls="sidebar-role-menu"
            title={`${role === "student" ? "Aya Bennani" : role === "teacher" ? "Yassine Amrani" : "Administrateur"} · Changer d’espace`}
          >
            <img src={role === "student" ? students[0].avatar : role === "teacher" ? "https://i.pravatar.cc/96?img=8" : "https://i.pravatar.cc/96?img=60"} alt="" />
            <div><strong>{role === "student" ? "Aya Bennani" : role === "teacher" ? "Yassine Amrani" : "Administrateur"}</strong><span>{role === "admin" ? "Super Admin" : role === "teacher" ? "Enseignant" : "Étudiante"}</span></div>
            <ChevronDown size={16} />
          </button>
          {profileMenuOpen && (
            <div className="sidebar-role-menu" id="sidebar-role-menu" aria-label="Changer d’espace">
              <button className="sidebar-role-settings" onClick={() => { setProfileMenuOpen(false); enterView("settings"); }}>
                <Settings size={16} /> Paramètres du profil
              </button>
              <div className="sidebar-role-divider" />
              <span className="sidebar-role-heading">Changer d’espace</span>
              {roleSwitcherOptions.map(({ role: nextRole, label, icon: RoleIcon }) => (
                <button
                  key={nextRole}
                  className={`sidebar-role-option${role === nextRole ? " active" : ""}`}
                  onClick={() => switchRole(nextRole)}
                  aria-pressed={role === nextRole}
                >
                  <RoleIcon size={16} />
                  <span>{label}</span>
                  {role === nextRole && <CheckCircle2 size={15} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setMenuOpen(true)} aria-label="Ouvrir la navigation"><Menu size={20} /></button>
          <div className="topbar-context">
            <span>{roleTitles[role]}</span>
            <strong>{viewTitles[view]}</strong>
          </div>
          <div className="search-box"><Search size={17} aria-hidden="true" /><input aria-label="Rechercher une formation ou un étudiant" placeholder="Rechercher une formation, un étudiant..." /><kbd>⌘ K</kbd></div>
          <div className="top-actions">
            <div className="lang-switch">
              {["FR", "EN", "AR"].map((item) => <button key={item} className={lang === item ? "active" : ""} onClick={() => { setLang(item); setRtl(item === "AR"); }}>{item}</button>)}
            </div>
            <button className="icon-btn theme-toggle" type="button" onClick={toggleDarkMode} aria-label={darkMode ? "Activer le mode clair" : "Activer le mode sombre"} aria-pressed={darkMode} title={darkMode ? "Mode clair" : "Mode sombre"}>
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button className="icon-btn notification" onClick={() => enterView("notifications")} aria-label="Ouvrir les notifications"><Bell size={19} /><i /></button>
            <div className="top-account">
              <span><strong>{role === "student" ? "Aya Bennani" : role === "teacher" ? "Yassine Amrani" : "Administrateur"}</strong><small>{roleTitles[role]}</small></span>
              <button className="top-avatar" onClick={() => { setView("dashboard"); setRole(null); }} title="Changer d’espace" aria-label="Changer d’espace"><img src={role === "student" ? students[0].avatar : role === "teacher" ? "https://i.pravatar.cc/96?img=8" : "https://i.pravatar.cc/96?img=60"} alt="" /></button>
            </div>
          </div>
        </header>

        <main className="content">
          {view === "dashboard" && <Dashboard role={role} enterView={enterView} notify={notify} />}
          {view === "formations" && <Formations enterView={enterView} notify={notify} />}
          {view === "formation" && <FormationDetails role={role} enterView={enterView} notify={notify} />}
          {view === "learn" && <Learning enterView={enterView} />}
          {view === "live" && <LiveClass enterView={enterView} notify={notify} />}
          {view === "chat" && <GroupChat notify={notify} />}
          {view === "calendar" && <CalendarPage />}
          {view === "assignments" && <Assignments role={role} notify={notify} />}
          {view === "financial" && <Financial role={role} notify={notify} />}
          {view === "notifications" && <NotificationsPage />}
          {view === "settings" && <SettingsPage role={role} notify={notify} />}
          {view === "students" && <StudentsPage role={role} notify={notify} />}
        </main>
      </section>
      {toast && <div className="toast"><CheckCircle2 size={18} /> {toast}</div>}
    </div>
    <TestChatbot />
    </>
  );
}

function FeatureCard({ icon: Icon, title, description }: {
  icon: typeof BookOpen; title: string; description: string;
}) {
  return (
    <article className="feature-card">
      <span className="feature-icon"><Icon size={21} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

function ProcessStep({ number, icon: Icon, title, description }: {
  number: string; icon: typeof UserRound; title: string; description: string;
}) {
  return (
    <article className="process-step">
      <div className="process-step-top"><span>{number}</span><Icon size={21} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

function RoleButton({ role, title, desc, icon: Icon, onClick }: {
  role: Role; title: string; desc: string; icon: typeof GraduationCap; onClick: () => void;
}) {
  return (
    <button className={`role-button ${role}`} onClick={onClick}>
      <span className="role-icon"><Icon size={24} /></span>
      <span><strong>{title}</strong><small>{desc}</small></span>
      <ChevronRight size={20} />
    </button>
  );
}

function Dashboard({ role, enterView, notify }: { role: Role; enterView: (v: View) => void; notify: (m: string) => void }) {
  if (role === "student") return (
    <>
      <div className="page-heading"><div><span className="eyebrow">SAMEDI 12 DÉCEMBRE</span><h1>Bonjour, Aya 👋</h1><p>Prête à continuer votre progression ?</p></div><button className="primary-btn" onClick={() => enterView("formations")}><Search size={17} /> Explorer</button></div>
      <div className="stats-grid">
        <StatCard title="Formations inscrites" value="6" change="+1 ce mois" icon={BookOpen} />
        <StatCard title="Cours en cours" value="4" icon={Play} tone="violet" />
        <StatCard title="Cours terminés" value="12" change="+3 cette semaine" icon={CheckCircle2} tone="green" />
        <StatCard title="Lives à venir" value="3" icon={Video} tone="orange" />
      </div>
      <section className="quick-access" aria-label="Accès rapides">
        <QuickAccessCard label="Mes formations" icon={BookOpen} onClick={() => enterView("formations")} />
        <QuickAccessCard label="Sessions Live" icon={Radio} onClick={() => enterView("live")} />
        <QuickAccessCard label="Messages" icon={MessageCircle} onClick={() => enterView("chat")} />
        <QuickAccessCard label="Devoirs & examens" icon={ClipboardCheck} onClick={() => enterView("assignments")} />
        <QuickAccessCard label="Calendrier" icon={CalendarDays} onClick={() => enterView("calendar")} />
      </section>
      <div className="dashboard-grid">
        <section className="panel progress-panel"><div className="panel-head"><div><h2>Votre progression</h2><p>Activité des 6 derniers mois</p></div><button className="select-btn">6 mois <ChevronDown size={14} /></button></div>
          <ResponsiveContainer width="100%" height={220}><AreaChart data={progressData}><defs><linearGradient id="blueArea" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#4F7DF3" stopOpacity={0.2}/><stop offset="95%" stopColor="#4F7DF3" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf0f5" vertical={false}/><XAxis dataKey="name" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} width={30}/><Tooltip/><Area type="monotone" dataKey="progress" stroke="#4F7DF3" strokeWidth={2.5} fill="url(#blueArea)"/></AreaChart></ResponsiveContainer>
        </section>
        <section className="panel"><div className="panel-head"><div><h2>Sessions Live</h2><p>À ne pas manquer</p></div><button className="text-btn" onClick={() => enterView("live")}>Voir tout</button></div>
          <LiveItem title="Fonctions & équations" teacher="Yassine Amrani" time="Aujourd&apos;hui · 18:30" />
          <LiveItem title="Atomes & liaisons" teacher="Sara Benali" time="Demain · 16:00" />
          <LiveItem title="Révision Python" teacher="Nadia El Mansouri" time="Lun · 17:30" />
        </section>
      </div>
      <div className="section-heading"><div><h2>Continuer l&apos;apprentissage</h2><p>Reprenez là où vous vous êtes arrêté</p></div><button className="text-btn" onClick={() => enterView("formations")}>Tout afficher</button></div>
      <div className="course-grid">{formations.slice(0, 4).map((course) => <CourseCard key={course.id} course={course} showProgress onOpen={() => enterView("learn")} />)}</div>
    </>
  );

  if (role === "teacher") return (
    <>
      <div className="page-heading"><div><span className="eyebrow">TABLEAU ENSEIGNANT</span><h1>Bonjour, Yassine 👋</h1><p>Voici les performances de vos formations.</p></div><button className="primary-btn" onClick={() => { notify("Modèle de formation créé"); enterView("formation"); }}><span>+</span> Nouvelle formation</button></div>
      <div className="stats-grid">
        <StatCard title="Étudiants totaux" value="5 842" change="+12% ce mois" icon={Users} />
        <StatCard title="Formations actives" value="8" icon={BookOpen} tone="violet" />
        <StatCard title="Revenus du mois" value="18 460 DH" change="+8,4%" icon={CircleDollarSign} tone="green" />
        <StatCard title="Note moyenne" value="4.9 / 5" change="96 avis" icon={Star} tone="orange" />
      </div>
      <div className="dashboard-grid">
        <section className="panel"><div className="panel-head"><div><h2>Revenus mensuels</h2><p>Évolution en DH</p></div><button className="select-btn">2026 <ChevronDown size={14}/></button></div><ResponsiveContainer width="100%" height={230}><BarChart data={revenueData}><CartesianGrid stroke="#edf0f5" vertical={false}/><XAxis dataKey="month" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} width={38}/><Tooltip/><Bar dataKey="revenue" fill="#7504FE" radius={[5,5,0,0]} barSize={28}/></BarChart></ResponsiveContainer></section>
        <section className="panel"><div className="panel-head"><div><h2>À faire</h2><p>Actions prioritaires</p></div></div><TaskLine title="12 devoirs à corriger" meta="Mathématiques 3AC" /><TaskLine title="1 retrait en attente" meta="2 400 DH" /><TaskLine title="Live dans 2 heures" meta="18 participants" /></section>
      </div>
      <div className="section-heading"><div><h2>Performances des formations</h2><p>Vos cours les plus suivis</p></div></div>
      <div className="table-panel"><table><thead><tr><th>Formation</th><th>Étudiants</th><th>Progression</th><th>Revenus</th><th>Note</th></tr></thead><tbody>{formations.slice(0,4).map((c,i)=><tr key={c.id}><td><strong>{c.title}</strong></td><td>{[1248,986,1540,2130][i].toLocaleString("fr-FR")}</td><td><div className="table-progress"><span style={{width:`${[68,42,81,55][i]}%`}}/></div>{[68,42,81,55][i]}%</td><td>{[7840,6420,9180,11240][i].toLocaleString("fr-FR")} DH</td><td><Star size={13} fill="#f6b94b" color="#f6b94b"/> {c.rating}</td></tr>)}</tbody></table></div>
    </>
  );

  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">VUE GÉNÉRALE</span><h1>Bonjour, Administrateur 👋</h1><p>Performance globale de Mostaqbalek.</p></div><button className="secondary-btn" onClick={() => notify("Rapport exporté en format DEMO")}><LineChart size={17}/> Exporter</button></div>
      <div className="stats-grid"><StatCard title="Étudiants" value="20 842" change="+18% ce mois" icon={Users}/><StatCard title="Enseignants" value="248" change="+9" icon={UserRound} tone="violet"/><StatCard title="Formations" value="1 284" change="+42" icon={BookOpen} tone="green"/><StatCard title="Revenus plateforme" value="284 600 DH" change="+14%" icon={CircleDollarSign} tone="orange"/></div>
      <div className="dashboard-grid">
        <section className="panel"><div className="panel-head"><div><h2>Croissance de la plateforme</h2><p>Inscriptions mensuelles</p></div><button className="select-btn">2026 <ChevronDown size={14}/></button></div><ResponsiveContainer width="100%" height={230}><AreaChart data={[{m:"Jan",v:1100},{m:"Fév",v:1500},{m:"Mar",v:1280},{m:"Avr",v:2100},{m:"Mai",v:1950},{m:"Jun",v:2600}]}><CartesianGrid stroke="#edf0f5" vertical={false}/><XAxis dataKey="m" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip/><Area type="monotone" dataKey="v" stroke="#4F7DF3" fill="#EAF0FF" strokeWidth={2.5}/></AreaChart></ResponsiveContainer></section>
        <section className="panel"><div className="panel-head"><div><h2>Demandes en attente</h2><p>À valider aujourd&apos;hui</p></div></div><TaskLine title="7 approbations enseignant" meta="Dernière demande il y a 12 min"/><TaskLine title="3 retraits à traiter" meta="Total : 8 200 DH"/><TaskLine title="2 réclamations" meta="Priorité moyenne"/></section>
      </div>
      <div className="section-heading"><div><h2>Activité récente</h2><p>Dernières actions sur la plateforme</p></div></div>
      <div className="activity-list">{students.map((s,i)=><div className="activity-item" key={s.name}><img src={s.avatar} alt=""/><div><strong>{s.name}</strong><span>{i%2 ? "a publié un devoir" : "s'est inscrit à une formation"}</span></div><time>{i+3} min</time></div>)}</div>
    </>
  );
}

function LiveItem({ title, teacher, time }: { title: string; teacher: string; time: string }) {
  return <div className="live-item"><div className="live-date"><Video size={16}/></div><div><strong>{title}</strong><span>{teacher}</span></div><small>{time}</small></div>;
}
function TaskLine({ title, meta }: { title: string; meta: string }) {
  return <div className="task-line"><div className="task-dot"/><div><strong>{title}</strong><span>{meta}</span></div><ChevronRight size={16}/></div>;
}

function Formations({ enterView, notify }: { enterView: (v: View) => void; notify: (m: string) => void }) {
  const [filter, setFilter] = useState("Tous");
  const filtered = filter === "Tous" ? formations : formations.filter((c) => c.subject === filter);
  return <>
    <div className="page-heading"><div><span className="eyebrow">CATALOGUE</span><h1>Explorer les formations</h1><p>Découvrez les meilleurs cours pour atteindre vos objectifs.</p></div><button className="primary-btn" onClick={() => notify("Filtres avancés ouverts")}><Settings2 size={17}/> Filtres</button></div>
    <div className="filter-row">{["Tous","Mathématiques","Physique-Chimie","Informatique","Langues"].map((f)=><button key={f} className={filter===f?"active":""} onClick={()=>setFilter(f)}>{f}</button>)}</div>
    <div className="course-grid large">{filtered.map((course)=><CourseCard key={course.id} course={course} onOpen={()=>enterView("formation")}/>)}</div>
  </>;
}

function FormationDetails({ role, enterView, notify }: { role: Role; enterView: (v: View) => void; notify: (m: string) => void }) {
  const course = formations[0];
  const [tab,setTab]=useState("Contenu");
  if (role !== "student") return (
    <>
      <div className="page-heading">
        <div><span className="eyebrow">{role === "admin" ? "MODERATION" : "CREATION"}</span><h1>{role === "admin" ? "Gérer les formations" : "Créer une formation"}</h1><p>{role === "admin" ? "Validez, modifiez ou suspendez les contenus." : "Publiez une nouvelle formation sur Mostaqbalek."}</p></div>
        <button className="secondary-btn" onClick={() => enterView("formations")}><ChevronLeft size={17}/> Retour</button>
      </div>
      <section className="panel creator-panel">
        <div className="creator-head"><div className="creator-icon"><GraduationCap size={22}/></div><div><h2>{role === "admin" ? "Contenu soumis à validation" : "Informations de la formation"}</h2><p>{role === "admin" ? "Demande reçue aujourd'hui à 14:32" : "Complétez les éléments essentiels"}</p></div></div>
        <div className="form-grid">
          <label>Titre de la formation<input defaultValue={role === "admin" ? "Mathématiques 3AC" : "Nouvelle formation"} /></label>
          <label>Matière<select defaultValue="Mathématiques"><option>Mathématiques</option><option>Physique-Chimie</option><option>Informatique</option><option>Langues</option></select></label>
          <label>Prix (DH)<input type="number" defaultValue={role === "admin" ? 200 : 150} /></label>
          <label>Niveau<select defaultValue="3AC"><option>3AC</option><option>Tronc commun</option><option>1ère Bac</option><option>2ème Bac</option></select></label>
        </div>
        <label className="creator-description">Description<textarea defaultValue="Formation complète avec cours, exercices corrigés, lives hebdomadaires et suivi personnalisé." /></label>
        <div className="creator-actions">
          {role === "admin" ? <><button className="danger-btn" onClick={() => notify("Formation suspendue")}>Suspendre</button><button className="primary-btn" onClick={() => notify("Formation approuvée et publiée")}>Approuver</button></> : <><button className="secondary-btn" onClick={() => notify("Brouillon enregistré")}>Enregistrer</button><button className="primary-btn" onClick={() => notify("Formation soumise à validation")}>Publier la formation</button></>}
        </div>
      </section>
    </>
  );
  return <>
    <div className="detail-hero" style={{backgroundImage:`linear-gradient(90deg, rgba(13,28,56,.94), rgba(13,28,56,.72)), url(${course.image})`}}>
      <div><span className="light-pill">{course.level} · {course.subject}</span><h1>{course.title}</h1><p>Maîtrisez les notions clés avec des exercices corrigés, des sessions Live et un suivi personnalisé.</p><div className="detail-teacher"><img src="https://i.pravatar.cc/96?img=8" alt=""/><div><span>Formateur</span><strong>{course.teacher}</strong></div><span className="rating-light"><Star size={15} fill="#f6b94b" color="#f6b94b"/> {course.rating} (284 avis)</span></div></div>
      <div className="enroll-card"><strong>{course.price} DH</strong><small>Étudiant paie {course.price+20} DH · Frais de service 20 DH</small><button className="primary-btn wide" onClick={()=>notify("Inscription confirmée en mode DEMO")}>S&apos;inscrire maintenant</button><div><CheckCircle2 size={15}/> Accès illimité</div><div><CheckCircle2 size={15}/> Certificat inclus</div><div><CheckCircle2 size={15}/> Support du formateur</div></div>
    </div>
    <div className="detail-layout"><div><div className="detail-tabs">{["Contenu","Description","Avis"].map((t)=><button key={t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}</div>
      {tab==="Contenu" && <div className="curriculum"><h2>Programme de formation</h2>{["Les nombres et le calcul","Les fonctions numériques","Équations & inéquations","Géométrie dans le plan"].map((s,i)=><details key={s} open={i===0}><summary><span>Module {i+1}</span><strong>{s}</strong><small>{i===0?"5 leçons":"4 leçons"} · {i===0?"1h 20m":"55m"}</small></summary><button onClick={()=>enterView("learn")}><Play size={14}/> Introduction au module <small>12:30</small></button><button><FileText size={14}/> Fiche de cours PDF <small>PDF</small></button></details>)}</div>}
      {tab==="Description" && <section className="text-panel"><h2>À propos de cette formation</h2><p>Une préparation complète du programme de mathématiques 3AC, avec des explications claires, des exercices progressifs et des annales corrigées.</p></section>}
      {tab==="Avis" && <section className="text-panel"><h2>Ce que disent les étudiants</h2><div className="review"><strong>★★★★★</strong><p>« Les explications sont très claires et les exercices m&apos;ont vraiment aidée à progresser. »</p><span>— Lina, 3AC</span></div></section>}
    </div></div>
  </>;
}

function Learning({ enterView }: { enterView: (v: View) => void }) {
  const [playing,setPlaying]=useState(false);
  const [tab,setTab]=useState("Description");
  return <>
    <div className="learning-head"><div><button className="back-btn" onClick={()=>enterView("formations")}><ChevronLeft size={18}/></button><div><span>Mathématiques 3AC</span><h1>Fonctions linéaires et affines</h1></div></div><div className="learning-progress"><span>Progression 68%</span><div><i /></div></div></div>
    <div className="learning-layout"><div className="learning-main">
      <div className={`video-player ${playing?"playing":""}`}><div className="video-bg"/><button className="play-button" onClick={()=>setPlaying(!playing)}>{playing?<span className="pause-bars"/>:<Play size={28} fill="white"/>}</button><div className="video-controls"><div className="scrubber"><i style={{width:playing?"38%":"18%"}}/></div><div className="control-row"><button onClick={()=>setPlaying(!playing)}>{playing?<span className="pause-bars small"/>:<Play size={17} fill="white"/>}</button><Volume2 size={18}/><span>{playing?"07:42":"03:18"} / 24:10</span><button className="speed-btn">1.0×</button><Settings size={17}/><Maximize size={18}/></div></div></div>
      <div className="lesson-tabs">{["Description","Documents","TD & exercices","Questions"].map((t)=><button key={t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}</div>
      <div className="lesson-panel"><h2>{tab}</h2>{tab==="Documents"?<div className="doc-row"><FileText/><div><strong>Fiche_fonctions_affines.pdf</strong><span>2.4 MB</span></div><button>Télécharger</button></div>:tab==="TD & exercices"?<div className="doc-row"><ClipboardCheck/><div><strong>TD 04 — Fonctions</strong><span>8 exercices corrigés</span></div><button>Ouvrir</button></div>:tab==="Questions"?<div className="qa-box"><strong>Posez une question</strong><input placeholder="Votre question..."/><button className="primary-btn">Envoyer</button></div>:<p>Dans cette leçon, nous étudierons la représentation graphique des fonctions linéaires et affines, leurs propriétés et leur application dans des problèmes concrets.</p>}</div>
      <div className="lesson-nav"><button><ChevronLeft size={17}/> Leçon précédente</button><button className="primary-btn" onClick={()=>setPlaying(true)}>Leçon suivante <ChevronRight size={17}/></button></div>
    </div>
    <aside className="lesson-sidebar"><div className="lesson-sidebar-head"><h2>Contenu du cours</h2><span>68%</span></div>{["Les nombres","Fonctions linéaires","Équations","Géométrie"].map((s,i)=><details key={s} open={i===1}><summary><span><b>{i+1}</b> {s}</span><ChevronDown size={15}/></summary>{["Introduction","Cours interactif","Exercices corrigés"].map((l,j)=><button key={l} className={i===1&&j===1?"active":""}><span className={j===0?"done":""}>{j===0?<CheckCircle2 size={15}/>:<Play size={14}/>}</span><div><strong>{l}</strong><small>{j===0?"12:30":"24:10"}</small></div></button>)}</details>)}</aside></div>
  </>;
}

function LiveClass({ enterView, notify }: { enterView: (v: View) => void; notify: (m: string) => void }) {
  const [tab,setTab]=useState("Chat");
  const [message,setMessage]=useState("");
  const [messages,setMessages]=useState(["Bonjour à tous !","Pouvez-vous expliquer le dernier exemple ?","Merci professeur 👏"]);
  const send=()=>{if(message.trim()){setMessages([...messages,message.trim()]);setMessage("");}};
  return <>
    <div className="live-page-head"><div><span className="live-badge"><i/> EN DIRECT</span><h1>Fonctions linéaires & affines</h1><p>Mathématiques 3AC · Yassine Amrani</p></div><button className="danger-btn" onClick={()=>enterView("dashboard")}>Quitter le Live</button></div>
    <div className="live-layout"><div className="live-stage"><div className="teacher-stream"><div className="stream-grid"/><div className="presenter"><img src="https://i.pravatar.cc/180?img=8" alt=""/><div className="presenter-info"><strong>Yassine Amrani</strong><span>Enseignant</span></div></div><div className="whiteboard"><h3>Fonctions affines</h3><p>f(x) = ax + b</p><div className="graph-lines"/></div><div className="stream-controls"><button><Volume2 size={18}/></button><button><Maximize size={18}/></button></div></div>
      <div className="live-bottom"><div><strong>1 248</strong><span>spectateurs</span></div><div><strong>42 min</strong><span>durée</span></div><div><strong>18</strong><span>questions</span></div></div></div>
      <aside className="live-chat"><div className="live-tabs">{["Chat","Participants","Questions"].map((t)=><button key={t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}{t==="Questions"&&<b>18</b>}</button>)}</div>
      {tab==="Chat"&&<><div className="chat-messages">{messages.map((m,i)=><div className="chat-message" key={i}><img src={i===0?"https://i.pravatar.cc/64?img=8":students[i%students.length].avatar} alt=""/><div><strong>{i===0?"Yassine Amrani":students[i%students.length].name}</strong><p>{m}</p></div></div>)}</div><div className="chat-compose"><button><Paperclip size={16}/></button><input value={message} onChange={(e)=>setMessage(e.target.value)} onKeyDown={(e)=>e.key==="Enter"&&send()} placeholder="Écrire un message..."/><button onClick={send}><Send size={16}/></button></div></>}
      {tab==="Participants"&&<div className="participant-list">{students.map((s)=><div key={s.name}><img src={s.avatar} alt=""/><strong>{s.name}</strong><span>En ligne</span></div>)}</div>}
      {tab==="Questions"&&<div className="question-list"><div className="pinned-question"><Pin size={14}/><strong>Question épinglée</strong><p>Quand utilisons-nous b = 0 ?</p></div><p><strong>Sara :</strong> La pente peut-elle être négative ?</p><p><strong>Amine :</strong> Exemple pratique, SVP.</p></div>}
    </aside></div>
  </>;
}

function GroupChat({ notify }: { notify: (m:string)=>void }) {
  const [text,setText]=useState("");
  const [messages,setMessages]=useState([
    {name:"Yassine Amrani",time:"09:42",text:"Bonjour à tous ! Le TD 04 est disponible dans les documents.",own:false},
    {name:"Inès Amrani",time:"09:48",text:"Merci professeur. Est-ce qu'il faut rendre tout l'exercice ?",own:false},
    {name:"Aya Bennani",time:"09:51",text:"J'ai ajouté mes questions sur les exercices 3 et 4.",own:true},
  ]);
  const send=()=>{if(text.trim()){setMessages([...messages,{name:"Aya Bennani",time:"Maintenant",text:text.trim(),own:true}]);setText("");notify("Message envoyé");}};
  return <div className="group-layout"><aside className="group-info"><div className="group-banner"><div className="group-icon">M3</div><h2>Mathématiques 3AC</h2><p>1 248 membres</p></div><div className="group-menu"><button className="active"><MessageCircle size={17}/> Discussions</button><button><Paperclip size={17}/> Documents</button><button><Pin size={17}/> Messages épinglés</button></div><div className="pinned-mini"><strong><Pin size={14}/> Annonce</strong><p>Le Live de samedi commence à 18h30.</p></div></aside>
    <section className="group-conversation"><div className="group-head"><div><h2>Groupe de formation</h2><span>Yassine Amrani + 1 247 membres</span></div><button className="icon-btn"><MoreHorizontal size={19}/></button></div>
      <div className="conversation-body">{messages.map((m,i)=><div className={`bubble-row ${m.own?"own":""}`} key={i}><img alt="" src={m.own?"https://i.pravatar.cc/64?img=47":"https://i.pravatar.cc/64?img=8"} /><div><strong>{m.name}</strong><p>{m.text}</p><small>{m.time}</small></div></div>)}</div>
      <div className="group-compose"><button><Paperclip size={18}/></button><input value={text} onChange={(e)=>setText(e.target.value)} onKeyDown={(e)=>e.key==="Enter"&&send()} placeholder="Écrire à tout le groupe..."/><button className="send-btn" onClick={send}><Send size={17}/></button></div>
    </section></div>;
}

function CalendarPage() {
  const days=Array.from({length:35},(_,i)=>i+1);
  return <>
    <div className="page-heading"><div><span className="eyebrow">PLANNING</span><h1>Calendrier</h1><p>Vos événements et sessions à venir.</p></div><button className="primary-btn"><span>+</span> Nouvel événement</button></div>
    <div className="calendar-layout"><section className="calendar-panel"><div className="calendar-head"><button><ChevronLeft size={17}/></button><h2>Décembre 2026</h2><button><ChevronRight size={17}/></button></div><div className="weekdays">{["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"].map(d=><span key={d}>{d}</span>)}</div><div className="calendar-grid">{days.map((d)=><div key={d} className={d===12?"today":d<1||d>31?"empty":""}>{d<=31&&<><b>{d}</b>{d===12&&<small className="event live-event">Live 18:30</small>}{d===15&&<small className="event exam-event">Examen</small>}{d===18&&<small className="event revision-event">Révision</small>}{d===24&&<small className="event live-event">Live 16:00</small>}</>}</div>)}</div></section>
      <aside className="calendar-agenda"><h2>Événements</h2><div className="agenda-item live"><time>18:30</time><div><strong>Live — Fonctions affines</strong><span>Yassine Amrani</span></div></div><div className="agenda-item exam"><time>10:00</time><div><strong>Examen de physique</strong><span>QCM · 60 minutes</span></div></div><div className="agenda-item revision"><time>16:30</time><div><strong>Session de révision</strong><span>Groupe Mathématiques</span></div></div></aside></div>
  </>;
}

function Assignments({ role, notify }: { role:Role; notify:(m:string)=>void }) {
  const [tab,setTab]=useState("Devoirs");
  const [submitted,setSubmitted]=useState(false);
  return <>
    <div className="page-heading"><div><span className="eyebrow">ÉVALUATIONS</span><h1>Devoirs & examens</h1><p>Suivez vos travaux et résultats.</p></div>{role==="teacher"&&<button className="primary-btn" onClick={()=>notify("Nouvelle évaluation créée")}><span>+</span> Créer</button>}</div>
    <div className="detail-tabs">{["Devoirs","Examens","Résultats"].map(t=><button key={t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}</div>
    {tab!=="Résultats"?<div className="assignment-list">{["TD 04 — Fonctions affines","QCM Physique — Les atomes","Projet Python — Analyse de données"].map((title,i)=><div className="assignment-row" key={title}><div className={`assignment-icon ${i===1?"violet":""}`}><ClipboardCheck size={20}/></div><div><strong>{title}</strong><span>{i===0?"Mathématiques 3AC":i===1?"Physique-Chimie":"Informatique"} · Échéance {i===0?"demain":"dans 4 jours"}</span></div>{role==="teacher"?<><span className="status-pill">12 à corriger</span><button className="secondary-btn" onClick={()=>notify("Interface de correction ouverte")}>Corriger</button></>:<>{submitted&&i===0?<span className="status-pill success"><CheckCircle2 size={13}/> Envoyé</span>:<button className="secondary-btn" onClick={()=>setSubmitted(true)}><Upload size={16}/> Déposer</button>}</>}</div>)}</div>:<div className="result-card"><div className="score-ring">17<span>/20</span></div><div><span>Dernier résultat</span><h2>TD 03 — Équations</h2><p>Excellent travail. Votre raisonnement est clair et rigoureux.</p></div><div className="result-actions"><strong>Mathématiques</strong><button className="text-btn">Voir le corrigé</button></div></div>}
  </>;
}

function Financial({ role, notify }: { role:Role; notify:(m:string)=>void }) {
  const [tab,setTab]=useState("Vue globale");
  return <>
    <div className="page-heading"><div><span className="eyebrow">FINANCES</span><h1>{role==="admin"?"Paiements & commissions":"Mes revenus"}</h1><p>{role==="admin"?"Simulation des flux financiers":"Solde disponible et transactions."}</p></div><span className="demo-badge">DEMO · AUCUN PAIEMENT RÉEL</span></div>
    <div className="stats-grid"><StatCard title={role==="admin"?"Revenus plateforme":"Revenus totaux"} value={role==="admin"?"284 600 DH":"18 460 DH"} change="+14%" icon={CircleDollarSign} tone="green"/><StatCard title={role==="admin"?"Commissions":"Solde en attente"} value={role==="admin"?"56 920 DH":"2 400 DH"} icon={Clock3} tone="orange"/><StatCard title={role==="admin"?"Retraits":"Montant payé"} value={role==="admin"?"38 200 DH":"16 060 DH"} icon={WalletCards} tone="violet"/><StatCard title="Frais fixes" value="20 DH" icon={ShieldCheck}/></div>
    <div className="finance-layout"><section className="panel"><div className="panel-head"><div><h2>Évolution mensuelle</h2><p>Montants en DH</p></div><div className="detail-tabs compact">{["Vue globale","Par formation"].map(t=><button key={t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}</div></div><ResponsiveContainer width="100%" height={250}><BarChart data={revenueData}><CartesianGrid stroke="#edf0f5" vertical={false}/><XAxis dataKey="month" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="revenue" fill="#315efb" radius={[5,5,0,0]} barSize={30}/></BarChart></ResponsiveContainer></section>
      <aside className="panel"><h2>Historique récent</h2>{["Paiement formation","Retrait validé","Commission plateforme"].map((t,i)=><div className="transaction" key={t}><span className={i===1?"orange":"green"}>{i===1?<CircleDollarSign size={17}/>:<TrendingUp size={17}/>}</span><div><strong>{t}</strong><small>{i===0?"Aya Bennani":"12 décembre 2026"}</small></div><b>{i===1?"-2 400 DH":"+220 DH"}</b></div>)}</aside></div>
    <div className="pricing-rule"><ShieldCheck/><div><strong>Règle commerciale</strong><p>Formation à 200 DH : l&apos;étudiant paie 220 DH, l&apos;enseignant reçoit 200 DH, Mostaqbalek gagne 20 DH. Pour une formation gratuite, l&apos;enseignant doit 20 DH par étudiant inscrit.</p></div><button className="primary-btn" onClick={()=>notify(role==="admin"?"Demande de retrait traitée en DEMO":"Demande de retrait envoyée en DEMO")}>Demander un retrait</button></div>
  </>;
}

function NotificationsPage() {
  const [items,setItems]=useState([
    {icon:BookOpen,title:"Nouvelle leçon disponible",text:"Fonctions affines — Module 2",time:"Il y a 8 min",tone:"blue"},
    {icon:Video,title:"Live dans 2 heures",text:"Révision des équations du second degré",time:"Il y a 24 min",tone:"violet"},
    {icon:MessageCircle,title:"Nouveau message du groupe",text:"Yassine Amrani a partagé une annonce",time:"Il y a 1 h",tone:"orange"},
    {icon:ClipboardCheck,title:"Devoir corrigé",text:"Votre TD 03 a reçu la note 17/20",time:"Hier",tone:"green"},
  ]);
  const [read,setRead]=useState<string[]>([]);
  return <><div className="page-heading"><div><span className="eyebrow">ACTUALITÉS</span><h1>Notifications</h1><p>Restez informé de toute votre activité.</p></div><button className="secondary-btn" onClick={()=>setRead(items.map(n=>n.title))}>Tout marquer comme lu</button></div><div className="notification-list">{items.map((n)=><div className={`notification-row ${read.includes(n.title)?"read":""}`} key={n.title}><div className={`stat-icon ${n.tone}`}><n.icon size={20}/></div><div><strong>{n.title}</strong><p>{n.text}</p></div><time>{n.time}</time><button className="icon-btn" title="Marquer comme lu" onClick={()=>setRead([...read,n.title])}><CheckCircle2 size={17}/></button></div>)}</div></>;
}

function SettingsPage({ role, notify }: { role:Role; notify:(m:string)=>void }) {
  const [tab,setTab]=useState("Profil");
  return <><div className="page-heading"><div><span className="eyebrow">MON COMPTE</span><h1>Paramètres</h1><p>Gérez votre profil et vos préférences.</p></div></div><div className="settings-layout"><aside className="settings-nav">{["Profil","Sécurité","Notifications","Préférences"].map((t,i)=><button key={t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{i===0?<UserRound size={17}/>:i===1?<ShieldCheck size={17}/>:i===2?<Bell size={17}/>:<Settings2 size={17}/>} {t}</button>)}</aside><section className="panel settings-panel">
  {tab==="Profil" ? <><div className="profile-cover"/><div className="profile-edit"><img src={role==="student"?"https://i.pravatar.cc/128?img=47":role==="teacher"?"https://i.pravatar.cc/128?img=8":"https://i.pravatar.cc/128?img=60"} alt=""/><button className="secondary-btn" onClick={()=>notify("Sélecteur de photo ouvert")}>Changer la photo</button></div><div className="form-grid"><label>Prénom<input defaultValue={role==="student"?"Aya":role==="teacher"?"Yassine":"Administrateur"}/></label><label>Nom<input defaultValue={role==="student"?"Bennani":role==="teacher"?"Amrani":"Mostaqbalek"}/></label><label>Email<input defaultValue={role==="student"?"aya.bennani@email.ma":role==="teacher"?"y.amrani@email.ma":"admin@mostaqbalek.ma"}/></label><label>Téléphone<input defaultValue="+212 6 12 34 56 78"/></label></div></> : <div className="form-grid settings-simple"><label>{tab==="Sécurité"?"Mot de passe actuel":tab==="Notifications"?"Préférences d'email":"Langue"}<input defaultValue={tab==="Sécurité"?"********":tab==="Notifications"?"Toutes les notifications":"Français"}/></label><label>{tab==="Sécurité"?"Nouveau mot de passe":tab==="Notifications"?"Notifications push":"Fuseau horaire"}<input defaultValue={tab==="Sécurité"?"********":tab==="Notifications"?"Activées":"Casablanca"}/></label></div>}
  <div className="settings-actions"><button className="danger-text" onClick={()=>notify("Déconnexion simulée")}>Se déconnecter</button><button className="primary-btn" onClick={()=>notify("Modifications enregistrées")}>Enregistrer</button></div></section></div></>;
}

function StudentsPage({ role, notify }: { role:Role; notify:(m:string)=>void }) {
  const [query,setQuery]=useState("");
  const [open,setOpen]=useState(false);
  const all=[...students,...students].slice(0,8);
  const filtered=all.filter(s=>s.name.toLowerCase().includes(query.toLowerCase()));
  return <><div className="page-heading"><div><span className="eyebrow">{role==="admin"?"GESTION":"COMMUNAUTÉ"}</span><h1>{role==="admin"?"Utilisateurs & enseignants":"Mes étudiants"}</h1><p>Découvrez les personnes associées à votre espace.</p></div><button className="primary-btn" onClick={()=>setOpen(!open)}><Search size={17}/> Rechercher</button></div>{open&&<div className="search-panel"><Search size={16}/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom de l'utilisateur..." /></div>}<div className="table-panel"><table><thead><tr><th>Utilisateur</th><th>Niveau / Rôle</th><th>Formations</th><th>Progression</th><th>Statut</th></tr></thead><tbody>{filtered.map((s,i)=><tr key={`${s.name}-${i}`}><td><div className="table-person"><img src={s.avatar} alt=""/><strong>{s.name}</strong></div></td><td>{role==="admin"?(i%3?"Enseignant":"Étudiant"):s.level}</td><td>{i+3}</td><td><div className="table-progress"><span style={{width:`${45+i*7}%`}}/></div></td><td><button className="status-pill success" onClick={()=>notify(`${s.name} sélectionné`)}>Actif</button></td></tr>)}</tbody></table></div></>;
}

