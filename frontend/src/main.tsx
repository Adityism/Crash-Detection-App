import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import TrackPage from './pages/TrackPage';
import EndedPage from './pages/EndedPage';
import HealthPage from './pages/HealthPage';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HealthPage />} />
        <Route path="/t/:token" element={<TrackPage />} />
        <Route path="/ended" element={<EndedPage />} />
        <Route path="/health" element={<HealthPage />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
