import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import SymptomIdentifier from './components/SymptomIdentifier';
import { SymptomProvider } from './context/SymptomContext';
import './index.css';

function App() {
  return (
    <SymptomProvider>
      <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <div className="min-h-screen bg-white">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/identify" element={<SymptomIdentifier />} />
          </Routes>
        </div>
      </Router>
    </SymptomProvider>
  );
}

export default App;