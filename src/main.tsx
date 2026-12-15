import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
// Czcionki (opis w src/theme.css): UI, pixel art i kod SQL.
import '@fontsource-variable/inter';
import '@fontsource/pixelify-sans/500.css';
import '@fontsource/pixelify-sans/700.css';
import '@fontsource-variable/jetbrains-mono';
import './theme.css';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
