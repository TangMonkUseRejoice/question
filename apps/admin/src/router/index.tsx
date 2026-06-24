import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../features/auth/login-page';
import { DashboardPage } from '../features/dashboard/dashboard-page';
import { ModelVendorsPage } from '../features/models/model-vendors-page';
import { ModelsPage } from '../features/models/models-page';
import { SurveyConfigPage } from '../features/surveys/survey-config-page';
import { SurveysPage } from '../features/surveys/surveys-page';
import { AdminLayout } from '../layouts/admin-layout';
import { useAuth } from './use-auth';

/**
 * 使用 Browser History 的后台路由。
 */
export function AdminRouter() {
  const auth = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={auth.login} />} />
        <Route
          element={auth.isAuthed ? <AdminLayout onLogout={auth.logout} /> : <Navigate to="/login" replace />}
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/surveys" element={<SurveysPage />} />
          <Route path="/surveys/:surveyId/config" element={<SurveyConfigPage />} />
          <Route path="/models" element={<ModelsPage />} />
          <Route path="/models/vendors" element={<ModelVendorsPage />} />
        </Route>
        <Route path="*" element={<Navigate to={auth.isAuthed ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
