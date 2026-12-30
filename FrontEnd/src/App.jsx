import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { UniverseProvider } from './context/UniverseContext';
import { AuthProvider } from './context/AuthContext';
import { AuthTransitionOverlay } from './components/auth/AuthTransitionOverlay';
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
import SentenceAuth from './pages/SentenceAuth';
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
              <AuthTransitionOverlay />
              <Routes>
                {/* Standalone Finish-the-sentence auth routes (outside AppLayout; stays mounted across /login <-> /signup) */}
                <Route element={<SentenceAuth />}>
                  <Route path="/login" element={null} />
                  <Route path="/signup" element={null} />
                </Route>

                {/* Main app routes inside AppLayout */}
                <Route
                  path="*"
                  element={
                    <AppLayout>
                      <Routes>
                        <Route path="/" element={<LandingPage isLoaded={isLoaded} />} />
                        <Route path="/dashboard" element={<Explorer />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password" element={<ResetPassword />} />
                        <Route path="/legal" element={<Legal />} />
                        <Route path="/create" element={<CreateUniverse />} />
                        <Route path="/explore" element={<Explorer />} />
                        <Route path="/explore/:universeId" element={<Explorer />} />
                        <Route path="/universe/:universeId" element={<Explorer />} />
                        <Route path="/universe/:universeId/reality/:realityId" element={<TimelineDetails />} />
                        <Route path="/compare" element={<Compare />} />
                        <Route path="/simulate" element={<Simulate />} />
                        <Route path="/simulate/:universeId" element={<Simulate />} />
                        <Route path="/simulate/:universeId/:realityId" element={<Simulate />} />
                        <Route path="/saved" element={<Saved />} />
                        <Route path="/archive" element={<Saved />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </AppLayout>
                  }
                />
              </Routes>
            </UniverseProvider>
          </AuthProvider>
        </Router>
      </div>
    </ErrorBoundary>
  );
};

export default App;
