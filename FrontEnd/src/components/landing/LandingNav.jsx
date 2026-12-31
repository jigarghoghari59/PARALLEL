// src/components/landing/LandingNav.jsx
import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import {
  Search,
  Bell,
  X,
  Menu,
  LogOut,
  LayoutDashboard,
  Settings as SettingsIcon,
} from "lucide-react";
import { settingsService } from "../../services/settingsService";
import { useAuth } from "../../context/AuthContext";

function getInitials(name, email) {
  const source = (name || "").trim();
  if (source) {
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    return source.slice(0, 2).toUpperCase();
  }
  const cleanEmail = (email || "").trim();
  if (cleanEmail) return cleanEmail.slice(0, 2).toUpperCase();
  return "P";
}

export const LandingNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const displayName = user?.name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Explorer";
  const displayEmail = user?.email || "";
  const initials = getInitials(displayName, displayEmail);

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  const handleSignOut = async () => {
    try {
      await logout();
      setProfileMenuOpen(false);
      setMobileMenuOpen(false);
      navigate("/", { replace: true });
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  // Scroll detection for dynamic navigation styling
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef(null);

  // Notifications state
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationsRef = useRef(null);
  const [notifications] = useState([
    {
      id: "n1",
      title: "New reality timeline branched",
      desc: "Bio-Architect path in Neo-Kyoto reached 96% coherence",
      time: "15m ago",
      unread: true,
    },
    {
      id: "n2",
      title: "Multiverse synchronization",
      desc: "Deep Space Pioneer timeline updated with 4 new choice nodes",
      time: "2h ago",
      unread: true,
    },
    {
      id: "n3",
      title: "Coherence simulation stable",
      desc: "Acoustic Ecology branch diverged into 3 alternate possibilities",
      time: "1d ago",
      unread: false,
    },
  ]);

  // Mobile menu toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Profile
  const [profile, setProfile] = useState(() => settingsService.getProfile());

  useEffect(() => {
    const handleProfileUpdate = (e) => {
      if (e.detail) setProfile(e.detail);
    };
    window.addEventListener("parallel:profile-updated", handleProfileUpdate);
    return () => window.removeEventListener("parallel:profile-updated", handleProfileUpdate);
  }, []);

  // Keyboard shortcut CMD+K / CTRL+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setShowNotifications(false);
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    if (!profileMenuOpen) return undefined;
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [profileMenuOpen]);

  // Close menus on route or search query change
  useEffect(() => {
    setMobileMenuOpen(false);
    setShowNotifications(false);
    setProfileMenuOpen(false);
  }, [location.pathname, location.search]);

  // Lock background & Lenis scroll while mobile drawer is open, auto-close at >=768px
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    document.documentElement.style.overscrollBehavior = "none";

    const mq = window.matchMedia("(min-width: 768px)");
    const handleMediaChange = (e) => {
      if (e.matches) setMobileMenuOpen(false);
    };
    if (mq.matches) {
      setMobileMenuOpen(false);
    }
    mq.addEventListener("change", handleMediaChange);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
      mq.removeEventListener("change", handleMediaChange);
    };
  }, [mobileMenuOpen]);

  // Close notification popover on outside pointerdown
  useEffect(() => {
    if (!showNotifications) return;
    const handlePointerDown = (e) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [showNotifications]);

  const toggleNotifications = () => {
    setShowNotifications((prev) => {
      const next = !prev;
      if (next) setMobileMenuOpen(false);
      return next;
    });
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => {
      const next = !prev;
      if (next) setShowNotifications(false);
      return next;
    });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setShowNotifications(false);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/explore");
    }
  };

  const navLinks = [
    { to: "/", label: "Home", number: "01" },
    { to: "/explore", label: "Explore", number: "02" },
    { to: "/create", label: "Create reality", number: "03" },
    { to: "/compare", label: "Compare", number: "04" },
    { to: "/saved", label: "Saved", number: "05" },
  ];

  return (
    <>
      <header
        data-page-nav=""
        data-lenis-prevent={mobileMenuOpen ? "" : undefined}
        className={`fixed top-0 inset-x-0 z-50 transition-[padding,background-color,border-color,box-shadow] duration-200 ease-out ${
          isScrolled
            ? "py-2.5 md:py-3 bg-paper/95 border-b border-rule shadow-lg backdrop-blur-sm"
            : "py-3.5 md:py-5 bg-transparent border-b border-transparent"
        } px-4 sm:px-6 lg:px-12`}
      >
        <div className="max-w-[1440px] mx-auto flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] gap-2 md:gap-4">
          {/* Left: Brand Logo */}
          <Link to="/" data-page-logo="" className="flex items-center gap-2.5 group shrink-0 justify-self-start min-h-[44px] md:min-h-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45 }}
              className="relative w-8 h-8 flex items-center justify-center"
            >
              <svg
                viewBox="0 0 40 24"
                className="w-8 h-5 text-ink transition-transform duration-200"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2.2" strokeOpacity="0.9" />
                <circle cx="28" cy="12" r="8" stroke="currentColor" strokeWidth="2.2" strokeOpacity="0.9" />
                <circle cx="12" cy="12" r="3" fill="var(--color-accent)" />
                <circle cx="28" cy="12" r="3" fill="var(--color-purple)" />
              </svg>
            </motion.div>
            <motion.span
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="text-ink text-sm sm:text-base font-bold tracking-normal group-hover:text-white transition-colors"
            >
              Parallel
            </motion.span>
          </Link>

          {/* Center: Desktop Navigation Bar */}
          <LayoutGroup id="landing-nav">
            <nav className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full bg-card border border-rule shadow-sm justify-self-center">
              {navLinks.map((item) => {
                const isActive =
                  item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    data-page-voce=""
                    className={`relative px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap select-none transition-colors duration-200 ease-out group ${
                      isActive ? "text-accent-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {/* Active sliding pill */}
                    {isActive && (
                      <motion.span
                        layoutId="activeNavIndicator"
                        className="absolute inset-0 rounded-full bg-accent pointer-events-none"
                        transition={{ type: "spring", stiffness: 380, damping: 34, mass: 0.8 }}
                      />
                    )}

                    {/* Subtle hover pill + underline for non-active links */}
                    <span
                      className={`absolute inset-0 rounded-full bg-white/[0.04] transition-opacity duration-150 pointer-events-none ${
                        isActive ? "opacity-0" : "opacity-0 group-hover:opacity-100"
                      }`}
                    />
                    <span
                      className={`absolute bottom-1 left-4 right-4 h-[1.5px] bg-accent/80 origin-left transition-transform duration-200 ease-out pointer-events-none ${
                        isActive ? "scale-x-0 opacity-0" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />

                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </LayoutGroup>

          {/* Right: Search + Notifications + Profile */}
          <div data-page-nav-right="" className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 justify-self-end">
            {/* Search Pill: Fixed container prevents layout shifts, while form expands cleanly to the left */}
            <div className="hidden sm:block relative w-44 lg:w-48 h-11 md:h-8">
              <form
                onSubmit={handleSearchSubmit}
                onClick={() => searchInputRef.current?.focus()}
                className={`absolute right-0 top-0 h-11 md:h-8 rounded-full bg-card border flex items-center gap-2 px-3 transition-[width,border-color,box-shadow] duration-200 ease-out cursor-text ${
                  searchFocused
                    ? "w-64 lg:w-72 border-accent shadow-md shadow-accent/5 z-20"
                    : "w-44 lg:w-48 border-rule hover:border-white/20 z-10"
                }`}
              >
                <Search
                  size={13}
                  className={`shrink-0 transition-colors ${
                    searchFocused ? "text-accent" : "text-muted"
                  }`}
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search realities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className="bg-transparent text-base md:text-xs text-ink placeholder:text-muted/60 focus:outline-none w-full"
                />
              </form>
            </div>

            {/* Notification Bell */}
            <div ref={notificationsRef} className="relative">
              <button
                onClick={toggleNotifications}
                aria-label="Notifications"
                className={`relative w-11 h-11 md:w-8 md:h-8 rounded-full border flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                  showNotifications
                    ? "bg-accent text-accent-ink border-accent"
                    : "bg-surface hover:bg-card text-muted hover:text-ink border-rule"
                }`}
              >
                <Bell size={13} aria-hidden="true" />
                <span className="absolute top-2.5 right-2.5 md:top-1.5 md:right-1.5 w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
              </button>

              {/* Notification Popover */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className={`fixed left-4 right-4 ${
                      isScrolled ? "top-[72px]" : "top-[80px]"
                    } sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-3 w-auto sm:w-88 max-h-[calc(100dvh-96px)] overflow-y-auto sm:max-h-none sm:overflow-visible rounded-card bg-card border border-rule p-4 shadow-2xl z-50`}
                  >
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-rule">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-ink">Signals</span>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-accent/20 text-accent">
                          2 new
                        </span>
                      </div>
                      <button
                        onClick={() => setShowNotifications(false)}
                        className="min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 flex items-center justify-center -mr-2.5 -my-2 md:m-0 text-muted hover:text-ink text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-focus"
                        aria-label="Close notifications"
                      >
                        <X size={13} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className="p-2.5 rounded-lg bg-surface hover:bg-card border border-rule transition-colors cursor-pointer"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs font-semibold text-ink leading-snug">{n.title}</h4>
                            <span className="text-xs text-muted whitespace-nowrap">{n.time}</span>
                          </div>
                          <p className="text-xs text-muted mt-1 leading-relaxed">{n.desc}</p>
                        </div>
                      ))}
                    </div>

                    <Link
                      to="/explore"
                      onClick={() => setShowNotifications(false)}
                      className="mt-3 flex items-center justify-center min-h-[44px] md:min-h-0 md:block md:text-center md:py-2 rounded-lg bg-surface hover:bg-card text-xs font-medium text-accent border border-rule transition-colors"
                    >
                      View multiverse telemetry
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Auth Controls / Profile Avatar Menu */}
            {!isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium text-muted hover:text-ink border border-rule bg-surface hover:bg-card whitespace-nowrap transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-accent text-accent-ink hover:opacity-90 whitespace-nowrap transition-opacity"
                >
                  Sign up
                </Link>
              </div>
            ) : (
              <div ref={profileMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  aria-label="Open profile menu"
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  title={displayEmail || displayName}
                  className="relative w-8 h-8 rounded-full border border-rule overflow-hidden shrink-0 hover:border-accent/60 focus-visible:outline-2 focus-visible:outline-focus transition-colors cursor-pointer flex items-center justify-center bg-surface text-[11px] font-semibold text-accent"
                >
                  {profile.avatar ? (
                    <img
                      src={profile.avatar}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span aria-hidden="true">{initials}</span>
                  )}
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      role="menu"
                      aria-label="Profile menu"
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-3 w-60 rounded-card bg-card border border-rule p-2 shadow-2xl z-50"
                    >
                      <div className="px-3 py-2.5 border-b border-rule mb-1.5">
                        <p className="text-xs font-semibold text-ink truncate">{displayName}</p>
                        {displayEmail && (
                          <p className="text-[11px] text-muted truncate mt-0.5">{displayEmail}</p>
                        )}
                      </div>

                      <Link
                        role="menuitem"
                        to="/dashboard"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-ink hover:bg-surface transition-colors"
                      >
                        <LayoutDashboard size={14} className="text-muted shrink-0" aria-hidden="true" />
                        <span>Dashboard</span>
                      </Link>

                      <Link
                        role="menuitem"
                        to="/settings"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-ink hover:bg-surface transition-colors"
                      >
                        <SettingsIcon size={14} className="text-muted shrink-0" aria-hidden="true" />
                        <span>Settings</span>
                      </Link>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer mt-1 border-t border-rule pt-2.5"
                      >
                        <LogOut size={14} className="shrink-0" aria-hidden="true" />
                        <span>Log out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Mobile Menu Trigger Button */}
            <button
              onClick={toggleMobileMenu}
              aria-label="Toggle mobile menu"
              className="md:hidden w-11 h-11 rounded-full border border-rule bg-surface flex items-center justify-center text-ink hover:border-white/20 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X size={15} aria-hidden="true" /> : <Menu size={15} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            data-lenis-prevent=""
            className="fixed inset-0 z-40 bg-paper md:hidden flex flex-col justify-between pt-22 pb-8 px-6 overflow-y-auto overscroll-contain"
          >
            <div className="space-y-6">
              <form
                onSubmit={handleSearchSubmit}
                className="h-11 rounded-full bg-card border border-rule focus-within:border-accent flex items-center gap-2.5 px-4 transition-colors"
              >
                <input
                  type="text"
                  placeholder="Search realities..."
                  aria-label="Search realities"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-base text-ink placeholder:text-muted/60 focus:outline-none w-full min-w-0"
                />
                <button
                  type="submit"
                  aria-label="Search realities"
                  className="min-w-[44px] min-h-[44px] -mr-2.5 flex items-center justify-center text-muted hover:text-accent transition-colors cursor-pointer shrink-0"
                >
                  <Search size={15} aria-hidden="true" />
                </button>
              </form>

              <div>
                <p className="text-xs font-medium text-accent mb-2">
                  Navigation index
                </p>

                <div className="space-y-1">
                  {navLinks.map((item, idx) => {
                    const isActive =
                      item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
                    return (
                      <motion.div
                        key={item.to}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay: idx * 0.04 }}
                      >
                        <Link
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center justify-between min-h-[44px] py-3 border-b border-rule text-base font-semibold transition-colors ${
                            isActive ? "text-accent" : "text-ink hover:text-accent"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span className="text-xs text-muted">{item.number}</span>
                            <span>{item.label}</span>
                          </span>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-rule flex flex-col gap-2.5">
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-full border border-rule bg-surface text-sm font-medium text-ink hover:bg-card transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-full bg-accent text-accent-ink text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    Sign up
                  </Link>
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-surface border border-rule mb-1">
                    <div className="w-9 h-9 rounded-full border border-rule bg-card flex items-center justify-center text-xs font-semibold text-accent overflow-hidden shrink-0">
                      {profile.avatar ? (
                        <img src={profile.avatar} alt={displayName} className="w-full h-full object-cover" />
                      ) : (
                        <span aria-hidden="true">{initials}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">{displayName}</p>
                      {displayEmail && (
                        <p className="text-xs text-muted truncate">{displayEmail}</p>
                      )}
                    </div>
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-rule bg-surface text-sm font-medium text-ink hover:bg-card transition-colors"
                  >
                    <LayoutDashboard size={15} aria-hidden="true" />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-rule bg-surface text-sm font-medium text-ink hover:bg-card transition-colors"
                  >
                    <SettingsIcon size={15} aria-hidden="true" />
                    <span>Settings</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-red-500/40 bg-red-500/10 text-sm font-medium text-red-300 cursor-pointer"
                  >
                    <LogOut size={15} aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
