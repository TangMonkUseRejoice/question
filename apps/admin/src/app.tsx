import { ToastProvider } from '@questionnaire/ui';
import { AdminRouter } from './router';

/**
 * 后台应用入口。
 */
export function App() {
  return (
    <ToastProvider>
      <AdminRouter />
    </ToastProvider>
  );
}
