import { X, Trash2, Bug, CheckCircle, AlertCircle } from 'lucide-react';
import { useBugReporter, type BugReport, type Severity } from '../../context/BugReporterContext';
import { knownBugs, TOTAL_BUGS } from '../../data/knownBugs';
import { useI18n } from '../../i18n/LanguageContext';

const APP_LABELS: Record<string, string> = {
  catalog: 'Product Catalog',
  ecommerce: 'E-commerce Store',
  bank: 'Bank Core System',
  healthcare: 'Patient Portal',
  trading: 'Trading Dashboard',
  registration: 'Registration Portal',
  hotel: 'Hotel Booking (StayEasy)',
  delivery: 'Food Delivery (QuickBite)',
  exam: 'Online Exam (CertifyHub)',
  insurance: 'Insurance Quote (SecureQuote)',
  auth: 'Account Security (VaultAuth)',
  mobile: 'Mobile Wallet (MobiTap)',
};

const severityColor: Record<Severity, string> = {
  Critical: 'var(--danger)',
  High: '#f97316',
  Medium: '#eab308',
  Low: 'var(--success)',
};

const ScoreBadge = ({ appId }: { appId: string }) => {
  const { getScoreForApp } = useBugReporter();
  const { found, total } = getScoreForApp(appId);
  if (total === 0) return null;
  const pct = Math.round((found / total) * 100);
  return (
    <span
      style={{
        fontSize: '0.75rem',
        fontWeight: 700,
        padding: '0.2rem 0.6rem',
        borderRadius: 'var(--radius-full)',
        background: found > 0 ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)',
        color: found > 0 ? 'var(--success)' : 'var(--text-disabled)',
      }}
    >
      {found}/{total} bugs · {pct}%
    </span>
  );
};

const ReportCard = ({ report }: { report: BugReport }) => {
  const { t } = useI18n();
  const known = report.matchedKnownBugId
    ? knownBugs.find((b) => b.id === report.matchedKnownBugId)
    : null;

  return (
    <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '0.5rem',
          marginBottom: '0.5rem',
        }}
      >
        <h4 style={{ fontSize: '0.9rem', fontWeight: 600, flex: 1 }}>{report.title}</h4>
        <span
          style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            color: severityColor[report.severity],
            flexShrink: 0,
          }}
        >
          {report.severity}
        </span>
      </div>

      {known ? (
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}
        >
          <CheckCircle size={13} color="var(--success)" />
          <span style={{ fontSize: '0.78rem', color: 'var(--success)', fontWeight: 600 }}>
            {t('reports.matched', { id: known.id, level: known.level, technique: known.technique })}
          </span>
        </div>
      ) : (
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}
        >
          <AlertCircle size={13} color="var(--text-disabled)" />
          <span style={{ fontSize: '0.78rem', color: 'var(--text-disabled)' }}>
            {t('reports.unverified')}
          </span>
        </div>
      )}

      <p style={{ fontSize: '0.78rem', color: 'var(--text-disabled)', marginTop: '0.25rem' }}>
        {new Date(report.createdAt).toLocaleString()}
      </p>
    </div>
  );
};

export const MyReportsPanel = () => {
  const { isReportsPanelOpen, toggleReportsPanel, reports, clearReports, getScoreForApp } =
    useBugReporter();
  const { t } = useI18n();

  if (!isReportsPanelOpen) return null;

  // Group reports by app
  const byApp = Object.keys(APP_LABELS).reduce<Record<string, BugReport[]>>((acc, id) => {
    acc[id] = reports.filter((r) => r.appId === id);
    return acc;
  }, {});

  const totalFound = Object.keys(APP_LABELS).reduce((sum, id) => sum + getScoreForApp(id).found, 0);
  const totalKnown = knownBugs.length;

  // Distinct known bugs found across ALL apps (no double-counting)
  const globalFound = new Set(
    reports.map((r) => r.matchedKnownBugId).filter((id): id is string => Boolean(id)),
  ).size;
  const globalPct = Math.round((globalFound / TOTAL_BUGS) * 100);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1800,
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) toggleReportsPanel();
      }}
    >
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: '100%',
          maxWidth: '500px',
          background: 'var(--bg-surface)',
          borderLeft: '1px solid var(--glass-border)',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.5rem 1.5rem 1rem',
            borderBottom: '1px solid var(--glass-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '0.25rem',
              }}
            >
              <Bug size={20} color="var(--danger)" />
              <h2 style={{ fontSize: '1.1rem' }}>{t('reports.title')}</h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {t('reports.totalVerified')}{' '}
              <strong style={{ color: 'var(--success)' }}>{totalFound}</strong> / {totalKnown}{' '}
              {t('reports.knownBugs')}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '0.4rem' }}
            onClick={toggleReportsPanel}
            aria-label={t('reports.closeAria')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Global progress — platform-wide distinct bugs found */}
        <div
          className="glass-panel"
          style={{
            margin: '1.25rem 1.5rem 0',
            padding: '1.25rem',
            background: 'rgba(255,255,255,0.02)',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '0.5rem',
              justifyContent: 'space-between',
              marginBottom: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
              <span
                style={{
                  fontSize: '2.25rem',
                  fontWeight: 800,
                  lineHeight: 1,
                  background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {globalFound}
              </span>
              <span style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                / {TOTAL_BUGS} {t('reports.bugsFound')}
              </span>
            </div>
            <span
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                color: globalFound > 0 ? 'var(--success)' : 'var(--text-muted)',
              }}
            >
              {globalPct}%
            </span>
          </div>
          <div
            style={{
              background: 'var(--glass-border)',
              borderRadius: 'var(--radius-full)',
              height: '8px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
                width: `${globalPct}%`,
                transition: 'width 0.5s ease',
              }}
            />
          </div>
        </div>

        {/* Reports by app */}
        <div style={{ padding: '1rem 1.5rem', flex: 1 }}>
          {reports.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-disabled)' }}>
              <Bug size={40} style={{ marginBottom: '1rem', opacity: 0.3 }} />
              <p>{t('reports.empty')}</p>
              <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>{t('reports.emptyHint')}</p>
            </div>
          ) : (
            Object.entries(byApp).map(([appId, appReports]) => {
              if (appReports.length === 0) return null;
              return (
                <div key={appId} style={{ marginBottom: '2rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <h3
                      style={{
                        fontSize: '0.9rem',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {t(`app.${appId}.title`)}
                    </h3>
                    <ScoreBadge appId={appId} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {appReports.map((r) => (
                      <ReportCard key={r.id} report={r} />
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {reports.length > 0 && (
          <div
            style={{
              padding: '1rem 1.5rem',
              borderTop: '1px solid var(--glass-border)',
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%', color: 'var(--danger)' }}
              onClick={clearReports}
            >
              <Trash2 size={16} aria-hidden="true" /> {t('reports.clear')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
