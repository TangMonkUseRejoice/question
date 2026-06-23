import React from 'react';
import ReactDOM from 'react-dom/client';
import '@questionnaire/ui/styles.css';
import './styles.css';
import { App } from './app';

async function enableMocking() {
  if (import.meta.env.VITE_ENABLE_MOCK === 'false') return;

  const { worker } = await import('./mocks/browser');

  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: '/mockServiceWorker.js'
    }
  });
}

enableMocking().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
