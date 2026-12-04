import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { FontsProvider } from './features/fonts/FontsContext';
import './styles/global.scss';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FontsProvider>
      <App />
    </FontsProvider>
  </StrictMode>,
);
