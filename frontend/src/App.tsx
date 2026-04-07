import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { NewCandidatePage } from './pages/NewCandidatePage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/candidates/new" element={<NewCandidatePage />} />
    </Routes>
  );
}

export default App;
