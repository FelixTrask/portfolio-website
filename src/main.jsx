import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AppStateProvider } from './AppState';
import './styles/base.css';
import './styles/sky.css';
import './styles/boot.css';
import './styles/chrome.css';
import './styles/sections.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppStateProvider>
      <App />
    </AppStateProvider>
  </StrictMode>
);
