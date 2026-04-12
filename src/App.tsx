import { HashRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { ActionsProvider } from '@/context/ActionsContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import AdminPage from '@/pages/AdminPage';
import KontextPage from '@/pages/KontextPage';
import KonversationPage from '@/pages/KonversationPage';
import BenachrichtigungPage from '@/pages/BenachrichtigungPage';
import LinkPage from '@/pages/LinkPage';
import NachrichtPage from '@/pages/NachrichtPage';
import KommunikationStartenPage from '@/pages/KommunikationStartenPage';

const KonversationStartenPage = lazy(() => import('@/pages/intents/KonversationStartenPage'));
const KonversationUeberwachenPage = lazy(() => import('@/pages/intents/KonversationUeberwachenPage'));

export default function App() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <ActionsProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<DashboardOverview />} />
              <Route path="kontext" element={<KontextPage />} />
              <Route path="konversation" element={<KonversationPage />} />
              <Route path="benachrichtigung" element={<BenachrichtigungPage />} />
              <Route path="link" element={<LinkPage />} />
              <Route path="nachricht" element={<NachrichtPage />} />
              <Route path="kommunikation-starten" element={<KommunikationStartenPage />} />
              <Route path="admin" element={<AdminPage />} />
              <Route path="intents/konversation-starten" element={<Suspense fallback={null}><KonversationStartenPage /></Suspense>} />
              <Route path="intents/konversation-ueberwachen" element={<Suspense fallback={null}><KonversationUeberwachenPage /></Suspense>} />
            </Route>
          </Routes>
        </ActionsProvider>
      </HashRouter>
    </ErrorBoundary>
  );
}
