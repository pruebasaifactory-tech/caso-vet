import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import Farms from './pages/Farms';
import Animals from './pages/Animals';
import AnimalDetail from './pages/AnimalDetail';
import Visits from './pages/Visits';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <div className="container mt-4">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/farms" element={<Farms />} />
            <Route path="/animals" element={<Animals />} />
            <Route path="/animals/:id" element={<AnimalDetail />} />
            <Route path="/visits" element={<Visits />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
