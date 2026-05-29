import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SearchProvider } from './context/SearchContext';
import Header from './components/Header';
import LandingPage from './pages/LandingPage';
import SearchResultsPage from './pages/SearchResultsPage';
import DecisionDetailPage from './pages/DecisionDetailPage';

function App() {
  return (
    <Router>
      <SearchProvider>
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/decision/:caseRef" element={<DecisionDetailPage />} />
          </Routes>
        </main>
      </SearchProvider>
    </Router>
  );
}

export default App;
