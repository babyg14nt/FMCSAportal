import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Carriers from './pages/Carriers';
import CarrierDetail from './pages/CarrierDetail';
import VinDecoder from './pages/VinDecoder';
import Inspections from './pages/Inspections';
import ContactValidation from './pages/ContactValidation';
import FraudReports from './pages/FraudReports';
import DataSources from './pages/DataSources';
import Login from './pages/Login';

import { handleGoogleRedirect } from './lib/googleAuth';
handleGoogleRedirect();

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/carriers" element={<Carriers />} />
              <Route path="/carrier/:dot" element={<CarrierDetail />} />
              <Route path="/vin-decoder" element={<VinDecoder />} />
              <Route path="/inspections" element={<Inspections />} />
              <Route path="/contact-validation" element={<ContactValidation />} />
              <Route path="/fraud-reports" element={<FraudReports />} />
              <Route path="/data-sources" element={<DataSources />} />
              <Route path="/login" element={<Login />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
