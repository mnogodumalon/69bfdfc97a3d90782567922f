import { HashRouter, Routes, Route } from 'react-router-dom';
import { ActionsProvider } from '@/context/ActionsContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import { WorkflowPlaceholders } from '@/components/WorkflowPlaceholders';
import AdminPage from '@/pages/AdminPage';
import KontextPage from '@/pages/KontextPage';
import KonversationPage from '@/pages/KonversationPage';
import BenachrichtigungPage from '@/pages/BenachrichtigungPage';
import LinkPage from '@/pages/LinkPage';
import NachrichtPage from '@/pages/NachrichtPage';
import KommunikationStartenPage from '@/pages/KommunikationStartenPage';

export default function App() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <ActionsProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<><div className="mb-8"><WorkflowPlaceholders /></div><DashboardOverview /></>} />
              <Route path="kontext" element={<KontextPage />} />
              <Route path="konversation" element={<KonversationPage />} />
              <Route path="benachrichtigung" element={<BenachrichtigungPage />} />
              <Route path="link" element={<LinkPage />} />
              <Route path="nachricht" element={<NachrichtPage />} />
              <Route path="kommunikation-starten" element={<KommunikationStartenPage />} />
              <Route path="admin" element={<AdminPage />} />
            </Route>
          </Routes>
        </ActionsProvider>
      </HashRouter>
    </ErrorBoundary>
  );
}
