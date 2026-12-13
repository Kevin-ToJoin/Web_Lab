import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import {
  Bug,
  ShoppingCart,
  Landmark,
  Activity,
  LineChart,
  ChevronRight,
  Home,
  UserPlus,
  BedDouble,
  Utensils,
  GraduationCap,
  ShieldCheck,
  KeyRound,
  Smartphone,
} from 'lucide-react';
import './index.css';
// Each app is code-split into its own lazy chunk to keep the initial bundle small.
const CatalogAppV02 = lazy(() =>
  import('./apps/catalog-v02').then((m) => ({ default: m.CatalogAppV02 })),
);
const EcommerceApp = lazy(() =>
  import('./apps/ecommerce').then((m) => ({ default: m.EcommerceApp })),
);
const BankApp = lazy(() => import('./apps/bank').then((m) => ({ default: m.BankApp })));
const HealthcareApp = lazy(() =>
  import('./apps/healthcare').then((m) => ({ default: m.HealthcareApp })),
);
const TradingApp = lazy(() => import('./apps/trading').then((m) => ({ default: m.TradingApp })));
const RegistrationApp = lazy(() =>
  import('./apps/registration').then((m) => ({ default: m.RegistrationApp })),
);
const HotelApp = lazy(() => import('./apps/HotelApp').then((m) => ({ default: m.HotelApp })));
const DeliveryApp = lazy(() =>
  import('./apps/DeliveryApp').then((m) => ({ default: m.DeliveryApp })),
);
const ExamApp = lazy(() => import('./apps/ExamApp').then((m) => ({ default: m.ExamApp })));
const InsuranceApp = lazy(() =>
  import('./apps/InsuranceApp').then((m) => ({ default: m.InsuranceApp })),
);
const AuthApp = lazy(() => import('./apps/AuthApp').then((m) => ({ default: m.AuthApp })));
const MobileApp = lazy(() => import('./apps/MobileApp').then((m) => ({ default: m.MobileApp })));
import { ErrorBoundary } from './components/ErrorBoundary';
import { BugReporterProvider } from './context/BugReporterContext';
import { BugReporterButton } from './components/BugReporter/BugReporterButton';
import { BugReporterModal } from './components/BugReporter/BugReporterModal';
import { MyReportsPanel } from './components/BugReporter/MyReportsPanel';
import { knownBugs, TOTAL_BUGS } from './data/knownBugs';
import { LanguageProvider, useI18n } from './i18n/LanguageContext';
import { LanguageToggle } from './i18n/LanguageToggle';

// --- Main Menu ---
const MainMenu = () => {
  const { t } = useI18n();

  const bugCountFor = (id: string) => knownBugs.filter((b) => b.appId === id).length;
  // The level range comes from the registry, like the bug count, so the badge
  // can't drift from the catalogue as bugs are added ("Levels 1–9" / "Level 10").
  const levelLabelFor = (id: string) => {
    const levels = knownBugs.filter((b) => b.appId === id).map((b) => b.level);
    if (levels.length === 0) return '';
    const min = Math.min(...levels);
    const max = Math.max(...levels);
    return min === max ? `${t('hub.level')} ${min}` : `${t('hub.levels')} ${min}–${max}`;
  };

  const apps = [
    {
      id: 'catalog',
      title: 'Product Catalog',
      description: 'Basic observation & UI bugs. Great starting point for beginners.',
      difficulty: 'Easy',
      difficultyColor: 'var(--success)',
      icon: <Bug size={24} className="app-icon" style={{ color: 'var(--success)' }} />,
      path: '/catalog',
    },
    {
      id: 'ecommerce',
      title: 'E-commerce Store',
      description: 'Boundary value & equivalence partitioning bugs in cart and checkout.',
      difficulty: 'Medium',
      difficultyColor: 'var(--primary)',
      icon: <ShoppingCart size={24} className="app-icon" style={{ color: 'var(--primary)' }} />,
      path: '/ecommerce',
    },
    {
      id: 'registration',
      title: 'Registration Portal',
      description: 'Multi-step form with state bugs',
      difficulty: 'Medium',
      difficultyColor: 'var(--primary)',
      icon: <UserPlus size={24} className="app-icon" style={{ color: 'var(--primary)' }} />,
      path: '/registration',
    },
    {
      id: 'bank',
      title: 'Bank Core System',
      description: 'State transitions, session management & async submission bugs.',
      difficulty: 'Hard',
      difficultyColor: '#eab308',
      icon: <Landmark size={24} className="app-icon" style={{ color: '#eab308' }} />,
      path: '/bank',
    },
    {
      id: 'healthcare',
      title: 'Patient Portal',
      description: 'Decision table logic, complex date validation & unreachable branches.',
      difficulty: 'Expert',
      difficultyColor: 'var(--secondary)',
      icon: <Activity size={24} className="app-icon" style={{ color: 'var(--secondary)' }} />,
      path: '/healthcare',
    },
    {
      id: 'trading',
      title: 'Trading Dashboard',
      description: 'Race conditions, floating-point cascades & timezone offset bugs.',
      difficulty: 'Impossible',
      difficultyColor: 'var(--danger)',
      icon: <LineChart size={24} className="app-icon" style={{ color: 'var(--danger)' }} />,
      path: '/trading',
    },
    {
      id: 'hotel',
      title: 'Hotel Booking (StayEasy)',
      description: 'Date-range logic, occupancy limits, pricing math & overbooking.',
      difficulty: 'Medium',
      difficultyColor: 'var(--primary)',
      icon: <BedDouble size={24} className="app-icon" style={{ color: 'var(--primary)' }} />,
      path: '/hotel',
    },
    {
      id: 'delivery',
      title: 'Food Delivery (QuickBite)',
      description: 'Delivery zones, time windows, order minimums, promo stacking & tip math.',
      difficulty: 'Medium',
      difficultyColor: 'var(--primary)',
      icon: <Utensils size={24} className="app-icon" style={{ color: 'var(--primary)' }} />,
      path: '/delivery',
    },
    {
      id: 'exam',
      title: 'Online Exam (CertifyHub)',
      description: 'Timer/auto-submit, pass-cutoff boundaries, scoring & negative marking.',
      difficulty: 'Hard',
      difficultyColor: '#eab308',
      icon: <GraduationCap size={24} className="app-icon" style={{ color: '#eab308' }} />,
      path: '/exam',
    },
    {
      id: 'insurance',
      title: 'Insurance Quote (SecureQuote)',
      description: 'Multi-factor decision tables, premium multipliers & discount clamps.',
      difficulty: 'Expert',
      difficultyColor: 'var(--secondary)',
      icon: <ShieldCheck size={24} className="app-icon" style={{ color: 'var(--secondary)' }} />,
      path: '/insurance',
    },
    {
      id: 'auth',
      title: 'Account Security (VaultAuth)',
      description: 'Password strength, token expiry, rate-limit lockout, sessions & 2FA.',
      difficulty: 'Expert',
      difficultyColor: 'var(--secondary)',
      icon: <KeyRound size={24} className="app-icon" style={{ color: 'var(--secondary)' }} />,
      path: '/auth',
    },
    {
      id: 'mobile',
      title: 'Mobile Wallet (MobiTap)',
      description:
        'Mobile UX bugs: touch targets, viewport overflow, input types, gestures & a11y.',
      difficulty: 'Medium',
      difficultyColor: 'var(--primary)',
      icon: <Smartphone size={24} className="app-icon" style={{ color: 'var(--primary)' }} />,
      path: '/mobile',
    },
  ];

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem' }}>
        <LanguageToggle />
      </div>
      <header style={{ textAlign: 'center', marginBottom: '3rem', marginTop: '1rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '1rem',
          }}
        >
          <Bug size={48} color="var(--primary)" />
          <h1 style={{ fontSize: '3rem' }} className="text-glow">
            TestLab <span style={{ color: 'var(--primary)' }}>101</span>
          </h1>
        </div>
        <p
          style={{
            fontSize: '1.25rem',
            maxWidth: '600px',
            margin: '0 auto',
            color: 'var(--text-muted)',
          }}
        >
          {t('hub.subtitle')}
        </p>
        <p
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginTop: '1.25rem',
            fontSize: '1rem',
            fontWeight: 600,
            color: 'var(--primary)',
            padding: '0.4rem 1rem',
            background: 'color-mix(in srgb, var(--primary) 12%, transparent)',
            border: '1px solid color-mix(in srgb, var(--primary) 35%, transparent)',
            borderRadius: 'var(--radius-full)',
          }}
        >
          {t('hub.badge', { n: TOTAL_BUGS, apps: apps.length })}
        </p>
      </header>

      {/* How to use */}
      <div
        className="glass-panel"
        style={{
          padding: '1.5rem 2rem',
          marginBottom: '2.5rem',
          borderLeft: '3px solid var(--primary)',
        }}
      >
        <h3 style={{ marginBottom: '0.75rem', color: 'var(--primary)' }}>{t('hub.howTitle')}</h3>
        <ol
          style={{
            paddingLeft: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.4rem',
            color: 'var(--text-muted)',
            lineHeight: 1.6,
          }}
        >
          <li>{t('hub.how1')}</li>
          <li>{t('hub.how2')}</li>
          <li>{t('hub.how3')}</li>
          <li>{t('hub.how4')}</li>
        </ol>
      </div>

      <div className="grid-cards">
        {apps.map((app, index) => (
          <Link
            key={app.id}
            to={app.path}
            className="glass-panel app-card"
            style={{
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              color: 'inherit',
              textDecoration: 'none',
              animationDelay: `${index * 0.1}s`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {app.icon}
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '0.2rem 0.6rem',
                    background: `color-mix(in srgb, ${app.difficultyColor} 15%, transparent)`,
                    color: app.difficultyColor,
                    borderRadius: 'var(--radius-full)',
                    border: `1px solid color-mix(in srgb, ${app.difficultyColor} 40%, transparent)`,
                  }}
                >
                  {t(`diff.${app.difficulty}`)}
                </span>
                <span
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-disabled)',
                    padding: '0.2rem 0.6rem',
                    background: 'rgba(255,255,255,0.06)',
                    borderRadius: 'var(--radius-full)',
                  }}
                >
                  {levelLabelFor(app.id)}
                </span>
              </div>
            </div>
            <h3>{t(`app.${app.id}.title`)}</h3>
            <p style={{ flexGrow: 1, color: 'var(--text-muted)' }}>{t(`app.${app.id}.desc`)}</p>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '0.5rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  color: 'var(--primary)',
                  fontWeight: 500,
                }}
              >
                {t('hub.start')} <ChevronRight size={18} />
              </div>
              <span
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-disabled)',
                  padding: '0.2rem 0.6rem',
                  background: 'rgba(255,255,255,0.06)',
                  borderRadius: 'var(--radius-full)',
                }}
              >
                {t('hub.bugs', { n: bugCountFor(app.id) })}
              </span>
            </div>
          </Link>
        ))}
      </div>

      <style>{`
        .app-card {
          transition: transform var(--transition-normal), box-shadow var(--transition-normal), border-color var(--transition-normal);
        }
        .app-card:focus-visible {
          outline: 2px solid var(--primary);
          outline-offset: 3px;
        }
        .app-card:hover, .app-card:focus-visible {
          transform: translateY(-5px);
          box-shadow: 0 15px 30px -5px rgba(0, 0, 0, 0.5);
          border-color: var(--primary);
        }
        .app-card:hover .app-icon, .app-card:focus-visible .app-icon {
          transform: scale(1.1);
        }
        .app-icon {
          transition: transform var(--transition-fast);
        }
      `}</style>
    </div>
  );
};

// Translated fallback text for lazy-loaded routes.
const LoadingLabel = () => {
  const { t } = useI18n();
  return <>{t('nav.loading')}</>;
};

// --- 404 Page ---
const NotFound = () => {
  const { t } = useI18n();
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1.5rem',
        textAlign: 'center',
        padding: '2rem',
        background: 'var(--bg-base)',
        color: 'var(--text-primary)',
      }}
    >
      <Bug size={56} color="var(--text-disabled)" />
      <h1 style={{ fontSize: '4rem', fontWeight: 700, color: 'var(--text-disabled)' }}>404</h1>
      <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '400px' }}>
        {t('notFound.text')}
      </p>
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'var(--primary)',
          color: '#fff',
          padding: '0.75rem 1.75rem',
          borderRadius: '6px',
          textDecoration: 'none',
          fontWeight: 600,
          fontSize: '1rem',
        }}
      >
        <Home size={18} /> {t('nav.backToHub')}
      </Link>
    </div>
  );
};

// The router base is derived from Vite's BASE_URL (set from vite.config `base`).
// Online (Vercel) builds under /Lab101/; the Docker image builds with VITE_BASE=/
// and serves at the root, so the basename follows automatically.
const ROUTER_BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

function App() {
  return (
    <LanguageProvider>
      <BugReporterProvider>
        <Router basename={ROUTER_BASENAME}>
          <Suspense
            fallback={
              <div
                style={{
                  minHeight: '100vh',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--bg-base)',
                  color: 'var(--text-muted)',
                }}
              >
                <Bug size={20} style={{ marginRight: '0.5rem' }} aria-hidden="true" />{' '}
                <LoadingLabel />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<MainMenu />} />
              <Route
                path="/catalog/*"
                element={
                  <ErrorBoundary appName="Product Catalog">
                    <CatalogAppV02 />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/ecommerce/*"
                element={
                  <ErrorBoundary appName="E-commerce Store">
                    <EcommerceApp />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/registration/*"
                element={
                  <ErrorBoundary appName="Registration Portal">
                    <RegistrationApp />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/bank/*"
                element={
                  <ErrorBoundary appName="Bank Core System">
                    <BankApp />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/healthcare/*"
                element={
                  <ErrorBoundary appName="Patient Portal">
                    <HealthcareApp />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/trading/*"
                element={
                  <ErrorBoundary appName="Trading Dashboard">
                    <TradingApp />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/hotel"
                element={
                  <ErrorBoundary appName="Hotel Booking (StayEasy)">
                    <HotelApp />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/delivery"
                element={
                  <ErrorBoundary appName="Food Delivery (QuickBite)">
                    <DeliveryApp />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/exam"
                element={
                  <ErrorBoundary appName="Online Exam (CertifyHub)">
                    <ExamApp />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/insurance"
                element={
                  <ErrorBoundary appName="Insurance Quote (SecureQuote)">
                    <InsuranceApp />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/auth"
                element={
                  <ErrorBoundary appName="Account Security (VaultAuth)">
                    <AuthApp />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/mobile"
                element={
                  <ErrorBoundary appName="Mobile Wallet (MobiTap)">
                    <MobileApp />
                  </ErrorBoundary>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <BugReporterButton />
          <BugReporterModal />
          <MyReportsPanel />
        </Router>
      </BugReporterProvider>
    </LanguageProvider>
  );
}

export default App;
