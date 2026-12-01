import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AllRoutes from './routes/allRoutes';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 text-gray-900 selection:bg-emerald-600 selection:text-white">
        <AllRoutes />
      </div>
    </BrowserRouter>
  );
}

export default App;
