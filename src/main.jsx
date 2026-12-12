import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './index.css';
import { SearchProvider } from './context/SearchProvider.jsx';
import { ThemeProvider } from './context/ThemeProvider.jsx';
import { LanguageProvider } from './context/LanguageProvider.jsx';
import App from './App.jsx';
import ScrollToTop from './utils/ScrollToTop.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <ThemeProvider>
        <LanguageProvider>
          <SearchProvider>
            <App />
          </SearchProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
