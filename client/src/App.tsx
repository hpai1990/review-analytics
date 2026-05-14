import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Analytics from './components/Analytics';
import ErrorLogAnalysis from './components/ErrorLogAnalysis';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Analytics />} />
          <Route path="/errorlog-analysis" element={<ErrorLogAnalysis />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
