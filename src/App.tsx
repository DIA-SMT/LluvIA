import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import DashboardPanel from './components/dashboard/DashboardPanel';
import MapView from './components/map/MapView';
import DataUpload from './components/data/DataUpload';
import HistoricalView from './components/historical/HistoricalView';
import ScenarioBuilder from './components/scenarios/ScenarioBuilder';
import AIAssistant from './components/ai/AIAssistant';
import ReportGenerator from './components/reports/ReportGenerator';
import DrainagePanel from './components/drainage/DrainagePanel';
import HydraulicModelPanel from './components/hydraulic/HydraulicModelPanel';
import MultitemporalPanel from './components/multitemporal/MultitemporalPanel';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPanel />} />
        <Route path="/mapa" element={<MapView />} />
        <Route path="/datos" element={<DataUpload />} />
        <Route path="/historico" element={<HistoricalView />} />
        <Route path="/escenarios" element={<ScenarioBuilder />} />
        <Route path="/ia" element={<AIAssistant />} />
        <Route path="/reportes" element={<ReportGenerator />} />
        <Route path="/drenaje" element={<DrainagePanel />} />
        <Route path="/modelos" element={<HydraulicModelPanel />} />
        <Route path="/multitemporal" element={<MultitemporalPanel />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
