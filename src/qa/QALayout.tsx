import { type ReactNode } from 'react';
import { QAProvider } from './QAContext';
import { QAInspectorPanel, type DockerLabInfo } from './QAInspectorPanel';

/**
 * Split-screen wrapper for the standalone (non-routed) apps: the app renders on
 * the left (70%), the QA Inspector on the right (30%). Wrap the app's content in
 * <QALayout> and call the useQAPanel setters from inside the children to feed
 * Requirements / DB / API / Solutions into the inspector.
 *
 * Modules whose real API/DB testing lives in a downloadable Docker lab pass
 * `dockerLab` (adds an "API Lab" tab) and `showDataTabs={false}` (hides the
 * simulated DB/API tabs), mirroring the Catalog.
 */
export const QALayout = ({
  children,
  dockerLab,
  showDataTabs = true,
}: {
  children: ReactNode;
  dockerLab?: DockerLabInfo;
  showDataTabs?: boolean;
}) => {
  return (
    <QAProvider>
      <div className="qa-layout">
        <div className="qa-layout__app">
          <div className="qa-layout__app-inner">
            {children}
          </div>
        </div>
        <div className="qa-layout__inspector">
          <QAInspectorPanel dockerLab={dockerLab} showDataTabs={showDataTabs} />
        </div>
      </div>
    </QAProvider>
  );
};
