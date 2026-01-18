import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );

  // Retrait du splash screen après le chargement
  setTimeout(() => {
    const globalWin = window as any;
    if (globalWin.hideMNSplash) globalWin.hideMNSplash();
  }, 1000);
}