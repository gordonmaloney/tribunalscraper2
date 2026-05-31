import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { SearchProvider } from './context/SearchContext';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import LandingPage from './pages/LandingPage';
import SearchResultsPage from './pages/SearchResultsPage';
import DecisionDetailPage from './pages/DecisionDetailPage';
import FAQPage from './pages/FAQPage';
import AuthPage from './pages/AuthPage';
import SavedCasesPage from './pages/SavedCasesPage';

function App() {
  const [theme, setTheme] = useState(() => {
    const saved = window.localStorage.getItem("ts-theme");
    if (saved === "light" || saved === "dark") return saved;
    if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) return "dark";
    if (window.matchMedia?.("(prefers-color-scheme: light)").matches) return "light";
    return "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem("ts-theme", theme);
  }, [theme]);

  return (
    <Router>
      <AuthProvider>
        <SearchProvider>
          <Header
            theme={theme}
            onToggleTheme={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
          />
          <main>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/search" element={<SearchResultsPage />} />
              <Route path="/faq" element={<FAQPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/saved" element={<SavedCasesPage />} />
              <Route path="/decision/:caseRef" element={<DecisionDetailPage />} />
            </Routes>
          </main>
        </SearchProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
