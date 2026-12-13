import { useState } from 'react';
import { useQAPanel, type BugSolution } from './QAContext';
import { IstqbTags } from './IstqbTags';
import { useI18n } from '../i18n/LanguageContext';
import { LanguageToggle } from '../i18n/LanguageToggle';
import { BookOpen, Database, TerminalSquare, Send, Lightbulb, Lock, Bug } from 'lucide-react';

// ─── Minimal Markdown Renderer ────────────────────────────────────────────────
// Handles: ## h2, ### h3, **bold**, `inline code`, - list items, ```code blocks```
const renderMarkdown = (md: string) => {
  const lines = md.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;
  let listBuffer: string[] = [];

  const inlineFormat = (text: string): string =>
    text
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text-main)">$1</strong>')
      .replace(
        /`([^`]+)`/g,
        '<code style="background:rgba(59,130,246,0.15);color:#93c5fd;padding:0.1rem 0.3rem;border-radius:3px;font-size:0.85em">$1</code>',
      );

  const flushList = (key: string) => {
    if (listBuffer.length === 0) return;
    elements.push(
      <ul
        key={key}
        style={{
          paddingLeft: '1.25rem',
          margin: '0.5rem 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
        }}
      >
        {listBuffer.map((item, idx) => (
          <li
            key={idx}
            style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}
            dangerouslySetInnerHTML={{ __html: inlineFormat(item) }}
          />
        ))}
      </ul>,
    );
    listBuffer = [];
  };

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('```')) {
      flushList(`flush-before-code-${i}`);
      const fenceLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        fenceLines.push(lines[i]);
        i++;
      }
      elements.push(
        <pre
          key={`code-${i}`}
          style={{
            background: '#0d1117',
            border: '1px solid #1e293b',
            borderRadius: '6px',
            padding: '0.75rem 1rem',
            margin: '0.75rem 0',
            overflowX: 'auto',
          }}
        >
          <code
            style={{
              fontSize: '0.8rem',
              color: '#93c5fd',
              fontFamily: 'monospace',
              whiteSpace: 'pre',
            }}
          >
            {fenceLines.join('\n')}
          </code>
        </pre>,
      );
      i++;
      continue;
    }
    if (line.startsWith('### ')) {
      flushList(`flush-${i}`);
      elements.push(
        <h3
          key={i}
          style={{
            fontSize: '0.9rem',
            fontWeight: 600,
            color: 'var(--text-main)',
            margin: '1.25rem 0 0.4rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            opacity: 0.7,
          }}
        >
          {line.slice(4)}
        </h3>,
      );
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      flushList(`flush-${i}`);
      elements.push(
        <h2
          key={i}
          style={{
            fontSize: '1rem',
            fontWeight: 700,
            color: 'var(--primary)',
            margin: '0 0 0.75rem',
            borderBottom: '1px solid rgba(59,130,246,0.2)',
            paddingBottom: '0.4rem',
          }}
        >
          {line.slice(3)}
        </h2>,
      );
      i++;
      continue;
    }
    if (line.trim().startsWith('|')) {
      flushList(`flush-before-table-${i}`);
      const splitRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const isSeparator = (row: string) => splitRow(row).every((c) => /^:?-{3,}:?$/.test(c));
      const rows: string[][] = [];
      let header: string[] | null = null;
      const start = i;
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        if (isSeparator(lines[i])) {
          // The row before the separator is the header.
          if (rows.length > 0 && header === null) header = rows.pop()!;
        } else {
          rows.push(splitRow(lines[i]));
        }
        i++;
      }
      const cellStyle = {
        border: '1px solid var(--glass-border)',
        padding: '0.35rem 0.5rem',
        textAlign: 'left' as const,
        verticalAlign: 'top' as const,
      };
      elements.push(
        <div key={`table-${start}`} style={{ overflowX: 'auto', margin: '0.5rem 0' }}>
          <table
            style={{
              borderCollapse: 'collapse',
              width: '100%',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
            }}
          >
            {header && (
              <thead>
                <tr>
                  {header.map((c, idx) => (
                    <th
                      key={idx}
                      style={{ ...cellStyle, color: 'var(--text-main)', fontWeight: 600 }}
                      dangerouslySetInnerHTML={{ __html: inlineFormat(c) }}
                    />
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {rows.map((r, ridx) => (
                <tr key={ridx}>
                  {r.map((c, idx) => (
                    <td
                      key={idx}
                      style={cellStyle}
                      dangerouslySetInnerHTML={{ __html: inlineFormat(c) }}
                    />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (line.startsWith('- ')) {
      listBuffer.push(line.slice(2));
      i++;
      continue;
    }
    if (line.startsWith('---')) {
      flushList(`flush-hr-${i}`);
      elements.push(
        <hr
          key={i}
          style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '1rem 0' }}
        />,
      );
      i++;
      continue;
    }
    if (line.trim() === '') {
      flushList(`flush-blank-${i}`);
      elements.push(<div key={i} style={{ height: '0.5rem' }} />);
      i++;
      continue;
    }
    flushList(`flush-p-${i}`);
    elements.push(
      <p
        key={i}
        style={{ color: 'var(--text-muted)', lineHeight: 1.7, margin: '0.25rem 0' }}
        dangerouslySetInnerHTML={{ __html: inlineFormat(line) }}
      />,
    );
    i++;
  }

  flushList('flush-end');
  return elements;
};

// ─── Solution diff card ───────────────────────────────────────────────────────
const SolutionCard = ({ sol }: { sol: BugSolution }) => (
  <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)' }}>
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '0.5rem',
        gap: '0.5rem',
      }}
    >
      <code
        style={{
          fontSize: '0.75rem',
          color: 'var(--primary)',
          background: 'rgba(59,130,246,0.12)',
          padding: '0.15rem 0.5rem',
          borderRadius: '4px',
        }}
      >
        {sol.bugId}
      </code>
      <span style={{ fontSize: '0.7rem', color: 'var(--text-disabled)', fontStyle: 'italic' }}>
        {sol.technique}
      </span>
    </div>
    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>{sol.title}</h4>
    <p style={{ fontSize: '0.75rem', color: 'var(--text-disabled)', marginBottom: '0.6rem' }}>
      📁 {sol.location}
    </p>
    <IstqbTags bugId={sol.bugId} />
    <p
      style={{
        fontSize: '0.82rem',
        color: 'var(--text-muted)',
        marginBottom: '0.75rem',
        lineHeight: 1.6,
      }}
    >
      {sol.explanation}
    </p>
    <div
      style={{
        borderLeft: '3px solid var(--danger)',
        background: 'rgba(239,68,68,0.07)',
        borderRadius: '0 4px 4px 0',
        padding: '0.6rem 0.75rem',
        marginBottom: '0.5rem',
      }}
    >
      <p
        style={{
          fontSize: '0.68rem',
          color: 'var(--danger)',
          fontWeight: 700,
          marginBottom: '0.25rem',
          letterSpacing: '0.05em',
        }}
      >
        BUGGY
      </p>
      <pre
        style={{
          margin: 0,
          fontSize: '0.75rem',
          color: '#fca5a5',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {sol.buggyCode}
      </pre>
    </div>
    <div
      style={{
        borderLeft: '3px solid var(--success)',
        background: 'rgba(16,185,129,0.07)',
        borderRadius: '0 4px 4px 0',
        padding: '0.6rem 0.75rem',
      }}
    >
      <p
        style={{
          fontSize: '0.68rem',
          color: 'var(--success)',
          fontWeight: 700,
          marginBottom: '0.25rem',
          letterSpacing: '0.05em',
        }}
      >
        FIX
      </p>
      <pre
        style={{
          margin: 0,
          fontSize: '0.75rem',
          color: '#6ee7b7',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {sol.fixedCode}
      </pre>
    </div>
  </div>
);

// ─── Solutions lock screen ────────────────────────────────────────────────────
const SolutionsLock = () => {
  const { unlockSolutions, solutionsLoading, solutionsError } = useQAPanel();
  const { t } = useI18n();
  const [pwd, setPwd] = useState('');
  const [err, setErr] = useState(false);

  const handleUnlock = async () => {
    setErr(false);
    const ok = await unlockSolutions(pwd);
    if (!ok) {
      setErr(true);
      setPwd('');
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
      <Lock size={40} color="var(--text-disabled)" style={{ marginBottom: '1rem' }} />
      <h3 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>{t('lock.title')}</h3>
      <p
        style={{
          color: 'var(--text-muted)',
          fontSize: '0.85rem',
          marginBottom: '1.5rem',
          lineHeight: 1.6,
        }}
      >
        {t('lock.desc')}
      </p>
      <div style={{ display: 'flex', gap: '0.5rem', maxWidth: '260px', margin: '0 auto' }}>
        <input
          type="password"
          className="input-field"
          placeholder={t('lock.placeholder')}
          value={pwd}
          onChange={(e) => {
            setPwd(e.target.value);
            setErr(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleUnlock();
          }}
          disabled={solutionsLoading}
          style={{ flex: 1, border: err ? '1px solid var(--danger)' : undefined }}
          aria-label={t('lock.placeholder')}
        />
        <button
          type="button"
          className="btn btn-primary"
          style={{ padding: '0.75rem 1rem' }}
          onClick={handleUnlock}
          disabled={solutionsLoading}
          aria-label={t('lock.button')}
        >
          <Lightbulb size={16} aria-hidden="true" />
        </button>
      </div>
      {solutionsLoading && (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem' }}>…</p>
      )}
      {err && !solutionsError && (
        <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
          {t('lock.wrong')}
        </p>
      )}
      {solutionsError && (
        <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
          {solutionsError}
        </p>
      )}
    </div>
  );
};

// Info for a module's downloadable backend lab. When provided, the inspector
// shows an "API Lab" tab explaining how to run it (real API + DB + network
// testing that a mocked UI can't teach).
export interface DockerLabInfo {
  name: string; // e.g. "TechMart Catalog API"
  port: number; // e.g. 4002
  bugCount: number; // bugs in the backend lab
  composeUrl: string; // direct download of this module's docker-compose.yml
}

// ─── Component ────────────────────────────────────────────────────────────────
// `showDataTabs` (default true) controls the simulated DB + API tabs. Modules
// whose real API/DB testing lives in the downloadable Docker lab (e.g. Catalog)
// pass false and provide `dockerLab` so the web inspector stays focused on the
// presentation layer (Requirements, Bug Reporter, Solutions) while pointing to
// the real backend lab.
export const QAInspectorPanel = ({
  showDataTabs = true,
  dockerLab,
}: {
  showDataTabs?: boolean;
  dockerLab?: DockerLabInfo;
}) => {
  const [selectedTab, setActiveTab] = useState<'reqs' | 'db' | 'api' | 'docker' | 'solutions'>(
    'reqs',
  );
  const { t } = useI18n();
  const { requirementsMarkdown, dbTables, apiEndpoints, solutions, solutionsUnlocked } =
    useQAPanel();
  const [apiResponses, setApiResponses] = useState<Record<number, string>>({});
  // Track the live request-body text per endpoint so the handler sees edits.
  const [requestBodies, setRequestBodies] = useState<Record<number, string>>({});

  const setResponse = (idx: number, text: string) =>
    setApiResponses((prev) => ({ ...prev, [idx]: text }));

  const sendRequest = async (idx: number, ep: (typeof apiEndpoints)[number]) => {
    setResponse(idx, '⏳  Simulating network latency...');
    const body = requestBodies[idx] ?? ep.payloadTemplate ?? '';
    await new Promise((r) => setTimeout(r, 600));
    try {
      if (ep.handler) {
        // Real, functional response derived from live app logic.
        const res = await ep.handler(body);
        const statusText =
          res.status >= 200 && res.status < 300
            ? 'OK'
            : res.status >= 400 && res.status < 500
              ? 'Client Error'
              : res.status >= 500
                ? 'Server Error'
                : '';
        setResponse(idx, `${res.status} ${statusText}\n\n${JSON.stringify(res.body, null, 2)}`);
      } else if (ep.expectedResponse) {
        setResponse(idx, `200 OK\n\n${ep.expectedResponse}`);
      } else {
        setResponse(idx, `200 OK\n\n{}`);
      }
    } catch (e) {
      setResponse(idx, `500 Server Error\n\n${(e as Error).message}`);
    }
  };

  const tabs = [
    { id: 'reqs' as const, label: t('tab.reqs'), icon: <BookOpen size={14} aria-hidden="true" /> },
    // The DB viewer stays whenever the page feeds it tables, even in modules
    // whose API moved to the Docker lab: many hints and "evidence corners"
    // (verification codes, Registrations_Log, stored ages, account owners)
    // live only in these tables, which are the web app's own state.
    ...(showDataTabs || Object.keys(dbTables).length > 0
      ? [{ id: 'db' as const, label: t('tab.db'), icon: <Database size={14} aria-hidden="true" /> }]
      : []),
    ...(showDataTabs
      ? [
          {
            id: 'api' as const,
            label: t('tab.api'),
            icon: <TerminalSquare size={14} aria-hidden="true" />,
          },
        ]
      : []),
    ...(dockerLab
      ? [
          {
            id: 'docker' as const,
            label: t('tab.apilab'),
            icon: <TerminalSquare size={14} aria-hidden="true" />,
          },
        ]
      : []),
    {
      id: 'solutions' as const,
      label: t('tab.solutions'),
      icon: <Lightbulb size={14} aria-hidden="true" />,
    },
  ];
  // A tab can disappear when the page changes (e.g. no DB tables); fall back
  // to Requirements instead of showing a panel with no selected tab.
  const activeTab = tabs.some((tab) => tab.id === selectedTab) ? selectedTab : 'reqs';

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-surface)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.6rem 0.9rem',
          borderBottom: '1px solid var(--glass-border)',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            letterSpacing: '0.04em',
            color: 'var(--text-muted)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
          }}
        >
          <Bug size={14} aria-hidden="true" /> {t('qa.title')}
        </span>
        <LanguageToggle compact />
      </div>
      <div
        role="tablist"
        aria-label={t('qa.title')}
        style={{ display: 'flex', borderBottom: '1px solid var(--glass-border)', flexShrink: 0 }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1,
              padding: '0.875rem',
              background: activeTab === tab.id ? 'rgba(59,130,246,0.08)' : 'transparent',
              border: 'none',
              borderBottom:
                activeTab === tab.id ? '2px solid var(--primary)' : '2px solid transparent',
              color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              letterSpacing: '0.03em',
              transition: 'all 150ms',
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Extra bottom padding so the floating "File Bug Report" button never
          covers the last lines of a tab: they can always scroll above it. */}
      <div role="tabpanel" style={{ padding: '1.5rem 1.5rem 5.5rem', flex: 1, overflowY: 'auto' }}>
        {activeTab === 'reqs' && (
          <div>
            {requirementsMarkdown ? (
              renderMarkdown(requirementsMarkdown)
            ) : (
              <p style={{ color: 'var(--text-disabled)' }}>{t('reqs.empty')}</p>
            )}
          </div>
        )}

        {activeTab === 'docker' && dockerLab && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              fontSize: '0.85rem',
              lineHeight: 1.6,
            }}
          >
            <div>
              <h3 style={{ color: 'var(--primary)', fontSize: '1rem', marginBottom: '0.4rem' }}>
                {t('lab.title')}
              </h3>
              <p style={{ color: 'var(--text-muted)' }}>
                {t('lab.intro')}{' '}
                <strong style={{ color: 'var(--text-main)' }}>
                  {t('lab.bugs', { n: dockerLab.bugCount })}
                </strong>
                .
              </p>
            </div>

            <div
              style={{
                background: 'rgba(59,130,246,0.06)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                padding: '0.9rem 1rem',
              }}
            >
              <div
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--text-disabled)',
                  letterSpacing: '0.05em',
                  marginBottom: '0.5rem',
                  textTransform: 'uppercase',
                }}
              >
                {t('lab.runTitle')}
              </div>
              <ol
                style={{
                  margin: 0,
                  paddingLeft: '1.1rem',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem',
                }}
              >
                <li>
                  {t('lab.step1pre')}{' '}
                  <a
                    href="https://www.docker.com/products/docker-desktop/"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--primary)' }}
                  >
                    Docker Desktop
                  </a>{' '}
                  {t('lab.step1post')}
                </li>
                <li>{t('lab.step2')}</li>
                <li>{t('lab.step3')}</li>
              </ol>
              <pre
                style={{
                  margin: '0.6rem 0 0',
                  background: '#0d1117',
                  color: '#93c5fd',
                  border: '1px solid #1e293b',
                  borderRadius: '6px',
                  padding: '0.6rem 0.8rem',
                  fontFamily: 'monospace',
                  fontSize: '0.8rem',
                  overflowX: 'auto',
                }}
              >
                docker compose up
              </pre>
            </div>

            <div>
              <div
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--text-disabled)',
                  letterSpacing: '0.05em',
                  marginBottom: '0.4rem',
                  textTransform: 'uppercase',
                }}
              >
                {t('lab.thenOpen')}
              </div>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                <code style={{ fontFamily: 'monospace', color: 'var(--text-main)' }}>
                  http://localhost:{dockerLab.port}/_lab/requirements
                </code>{' '}
                — {t('lab.rules')}
                <br />
                <code style={{ fontFamily: 'monospace', color: 'var(--text-main)' }}>
                  http://localhost:8080
                </code>{' '}
                — {t('lab.adminer')}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <a
                href={dockerLab.composeUrl}
                download="docker-compose.yml"
                className="btn btn-primary"
                style={{ fontSize: '0.8rem', padding: '0.5rem 0.9rem', textDecoration: 'none' }}
              >
                {t('lab.download')}
              </a>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-disabled)', margin: 0 }}>
              {t('lab.footer')}
              <code style={{ fontFamily: 'monospace' }}> /_lab/bugs?key=REVEAL</code>.
            </p>
          </div>
        )}

        {activeTab === 'db' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {Object.keys(dbTables).length === 0 ? (
              <p style={{ color: 'var(--text-disabled)' }}>{t('db.empty')}</p>
            ) : (
              Object.entries(dbTables).map(([tableName, data]) => (
                <div key={tableName}>
                  <h3
                    style={{
                      marginBottom: '0.75rem',
                      color: 'var(--primary)',
                      fontFamily: 'monospace',
                      fontSize: '0.85rem',
                    }}
                  >
                    ▸ {tableName}
                  </h3>
                  <div
                    style={{
                      background: '#0d1117',
                      border: '1px solid #1e293b',
                      padding: '0.75rem 1rem',
                      borderRadius: '6px',
                      overflowX: 'auto',
                    }}
                  >
                    <pre
                      style={{ margin: 0, fontSize: '0.75rem', color: '#93c5fd', lineHeight: 1.6 }}
                    >
                      {JSON.stringify(data, null, 2)}
                    </pre>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'solutions' &&
          (solutionsUnlocked ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {solutions.length === 0 ? (
                <p style={{ color: 'var(--text-disabled)' }}>{t('sol.empty')}</p>
              ) : (
                solutions.map((sol) => <SolutionCard key={sol.bugId} sol={sol} />)
              )}
            </div>
          ) : (
            <SolutionsLock />
          ))}

        {activeTab === 'api' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {apiEndpoints.length === 0 ? (
              <p style={{ color: 'var(--text-disabled)' }}>{t('api.empty')}</p>
            ) : (
              apiEndpoints.map((ep, i) => {
                const methodColor =
                  ep.method === 'GET'
                    ? '#34d399'
                    : ep.method === 'POST'
                      ? '#60a5fa'
                      : ep.method === 'DELETE'
                        ? '#f87171'
                        : '#fbbf24';
                const response = apiResponses[i];
                const isError = response ? /^[45]\d\d/.test(response) : false;
                return (
                  <div key={i} className="glass-panel" style={{ padding: '1rem' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.4rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          color: methodColor,
                          fontFamily: 'monospace',
                          fontSize: '0.8rem',
                          background: `${methodColor}18`,
                          padding: '0.15rem 0.5rem',
                          borderRadius: '4px',
                        }}
                      >
                        {ep.method}
                      </span>
                      <code
                        style={{
                          fontFamily: 'monospace',
                          fontSize: '0.8rem',
                          color: 'var(--text-main)',
                          wordBreak: 'break-all',
                        }}
                      >
                        {ep.path}
                      </code>
                      {ep.handler && (
                        <span
                          style={{
                            fontSize: '0.62rem',
                            color: 'var(--success)',
                            border: '1px solid var(--success)',
                            borderRadius: '3px',
                            padding: '0 0.3rem',
                          }}
                        >
                          LIVE
                        </span>
                      )}
                    </div>
                    <p
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                        marginBottom: '0.75rem',
                        lineHeight: 1.5,
                      }}
                    >
                      {ep.description}
                    </p>

                    {ep.payloadTemplate && (
                      <div style={{ marginBottom: '0.75rem' }}>
                        <label
                          style={{
                            fontSize: '0.7rem',
                            color: 'var(--text-disabled)',
                            display: 'block',
                            marginBottom: '0.25rem',
                          }}
                        >
                          Request body (JSON):
                        </label>
                        <textarea
                          aria-label={`Request body for ${ep.method} ${ep.path}`}
                          style={{
                            width: '100%',
                            background: '#0d1117',
                            color: '#e2e8f0',
                            border: '1px solid #1e293b',
                            padding: '0.5rem',
                            fontFamily: 'monospace',
                            fontSize: '0.75rem',
                            borderRadius: '4px',
                            minHeight: '72px',
                            resize: 'vertical',
                          }}
                          defaultValue={ep.payloadTemplate}
                          onChange={(e) =>
                            setRequestBodies((prev) => ({ ...prev, [i]: e.target.value }))
                          }
                        />
                      </div>
                    )}

                    <button
                      type="button"
                      aria-label={`Send ${ep.method} request to ${ep.path}`}
                      className="btn btn-primary"
                      style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem', gap: '0.35rem' }}
                      onClick={() => sendRequest(i, ep)}
                    >
                      <Send size={12} aria-hidden="true" /> Send
                    </button>

                    {response && (
                      <div
                        style={{
                          marginTop: '0.75rem',
                          background: '#0d1117',
                          border: '1px solid #1e293b',
                          padding: '0.75rem',
                          borderRadius: '4px',
                        }}
                      >
                        <pre
                          style={{
                            margin: 0,
                            fontSize: '0.72rem',
                            color: isError ? '#f87171' : '#34d399',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                          }}
                        >
                          {response}
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
