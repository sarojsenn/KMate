import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SwapProvider } from './context/SwapContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import SwapBoard from './pages/SwapBoard';
import TimetablePage from './pages/TimetablePage';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import Footer from './components/Footer';
import ParticleBackground from './components/ParticleBackground';

// New KMate 2.0 Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCompanies from './pages/admin/AdminCompanies';
import AdminNotices from './pages/admin/AdminNotices';
import AdminDSA from './pages/admin/AdminDSA';
import AdminUsers from './pages/admin/AdminUsers';
import AdminTimetables from './pages/admin/AdminTimetables';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminSettings from './pages/admin/AdminSettings';
import PlacementsHub from './pages/placements/PlacementsHub';
import CompanyDetails from './pages/placements/CompanyDetails';
import DSAHub from './pages/dsa/DSAHub';
import CommunityBoard from './pages/community/CommunityBoard';
import Profile from './pages/Profile';

import AdminLayout from './components/layout/AdminLayout';
import AdminSetup from './pages/AdminSetup';

export default function App() {
  return (
    <AuthProvider>
      <SwapProvider>
        <BrowserRouter>
          <div className="relative min-h-screen flex flex-col bg-white dark:bg-[#111111] text-gray-900 dark:text-white transition-colors duration-300">
            <ParticleBackground />
            <div className="relative z-10 flex flex-col min-h-screen">
              <Navbar />
              <main className="flex-1 pt-14">
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/login" element={<Login />} />
                  {/* Admin bootstrap — remove after first use */}
                  <Route path="/admin-setup" element={<AdminSetup />} />
                  <Route path="/swap" element={
                    <ProtectedRoute>
                      <SwapBoard />
                    </ProtectedRoute>
                  } />
                  <Route path="/timetable" element={
                    <ProtectedRoute>
                      <TimetablePage />
                    </ProtectedRoute>
                  } />
                  
                  {/* New Protected Routes */}
                  <Route path="/placements" element={
                    <ProtectedRoute>
                      <PlacementsHub />
                    </ProtectedRoute>
                  } />
                  <Route path="/placements/:id" element={
                    <ProtectedRoute>
                      <CompanyDetails />
                    </ProtectedRoute>
                  } />
                  <Route path="/dsa" element={
                    <ProtectedRoute>
                      <DSAHub />
                    </ProtectedRoute>
                  } />
                  <Route path="/community" element={
                    <ProtectedRoute>
                      <CommunityBoard />
                    </ProtectedRoute>
                  } />
                  <Route path="/profile" element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } />

                  {/* Admin Routes with Layout */}
                  <Route path="/admin" element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }>
                    <Route index element={<AdminDashboard />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="timetables" element={<AdminTimetables />} />
                    <Route path="companies" element={<AdminCompanies />} />
                    <Route path="notices" element={<AdminNotices />} />
                    <Route path="dsa" element={<AdminDSA />} />
                    <Route path="analytics" element={<AdminAnalytics />} />
                    <Route path="settings" element={<AdminSettings />} />
                  </Route>

                </Routes>
              </main>
              <Footer />
            </div>
          </div>
        </BrowserRouter>
      </SwapProvider>
    </AuthProvider>
  );
}
