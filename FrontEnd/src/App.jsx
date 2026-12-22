import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { UniverseProvider } from './context/UniverseContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ParallelLoader } from './components/common/ParallelLoader';
import LandingPage from './pages/LandingPage';
import CreateUniverse from './pages/CreateUniverse';
import Explorer from './pages/Explorer';
import TimelineDetails from './pages/TimelineDetails';
import Compare from './pages/Compare';
import Simulate from './pages/Simulate';
import Saved from './pages/Saved';
import Settings from './pages/Settings';
import Legal from './pages/Legal';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';

const App = () => {
  const appContentRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // The landing page settles into place while the loader's portals open.
  // Transform-only (no blur on a WebGL page), origin pinned near the hero, and
  // cleared afterwards so `position: fixed` children (the nav) behave normally.
  const handleTransitionStart = () => {
    const el = appContentRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const origin = `50% ${Math.round(window.innerHeight * 0.45)}px`;
    gsap.fromTo(
      el,
      { scale: 1.06, transformOrigin: origin },
      {
        scale: 1,
        transformOrigin: origin,
        duration: 1.8,
        ease: "expo.out",
        clearProps: "transform,transformOrigin",
      }
    );
  };

  const handleLoadingComplete = () => {
    setIsLoaded(true);
  };

  return (
    <ErrorBoundary>
      <ParallelLoader
        onTransitionStart={handleTransitionStart}
        onLoadingComplete={handleLoadingComplete}
      />
      <div ref={appContentRef} className="w-full min-h-dvh">
        <Router>
          <AuthProvider>
            <UniverseProvider>
              <AppLayout>
                <Routes>
                  {/* Public routes */}
                  <Route path="/" element={<LandingPage isLoaded={isLoaded} />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<SignUp />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/legal" element={<Legal />} />

                  {/* Protected routes */}
                  <Route path="/create" element={<ProtectedRoute><CreateUniverse /></ProtectedRoute>} />
                  <Route path="/explore" element={<ProtectedRoute><Explorer /></ProtectedRoute>} />
                  <Route path="/explore/:universeId" element={<ProtectedRoute><Explorer /></ProtectedRoute>} />
                  <Route path="/universe/:universeId" element={<ProtectedRoute><Explorer /></ProtectedRoute>} />
                  <Route path="/universe/:universeId/reality/:realityId" element={<ProtectedRoute><TimelineDetails /></ProtectedRoute>} />
                  <Route path="/compare" element={<ProtectedRoute><Compare /></ProtectedRoute>} />
                  <Route path="/simulate" element={<ProtectedRoute><Simulate /></ProtectedRoute>} />
                  <Route path="/simulate/:universeId" element={<ProtectedRoute><Simulate /></ProtectedRoute>} />
                  <Route path="/simulate/:universeId/:realityId" element={<ProtectedRoute><Simulate /></ProtectedRoute>} />
                  <Route path="/saved" element={<ProtectedRoute><Saved /></ProtectedRoute>} />
                  <Route path="/archive" element={<ProtectedRoute><Saved /></ProtectedRoute>} />
                  <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </AppLayout>
            </UniverseProvider>
          </AuthProvider>
        </Router>
      </div>
    </ErrorBoundary>
  );
};

export default App;
