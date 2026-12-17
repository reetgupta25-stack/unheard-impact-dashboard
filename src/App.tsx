import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { UnheardProvider } from './context/UnheardContext';
import { EvidenceExplorerPage } from './pages/EvidenceExplorerPage';
import { FieldActionPlanPage } from './pages/FieldActionPlanPage';
import { HiddenQuestionsPage } from './pages/HiddenQuestionsPage';
import { MethodologyPage } from './pages/MethodologyPage';
import { OverviewPage } from './pages/OverviewPage';
import { ProgrammesPage } from './pages/ProgrammesPage';
import { ReportsPage } from './pages/ReportsPage';

export default function App() {
  return (
    <UnheardProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/programmes" element={<ProgrammesPage />} />
            <Route path="/evidence" element={<EvidenceExplorerPage />} />
            <Route path="/questions" element={<HiddenQuestionsPage />} />
            <Route path="/actions" element={<FieldActionPlanPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/methodology" element={<MethodologyPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </UnheardProvider>
  );
}
