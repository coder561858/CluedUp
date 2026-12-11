import React from 'react';
import {
  Compass,
  Map,
  Award,
  Users,
  BookOpen,
  MessageSquare,
  SlidersHorizontal,
  LogIn,
  LogOut,
  Sun,
  Moon
} from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  profile,
  isAuthenticated = true,
  theme = 'light',
  onToggleTheme,
  onOpenOnboarding,
  onOpenLogin,
  onLogout,
  studentYear = 1
}) {
  const isMentor = profile?.role === 'mentor';

  const navItems = isMentor
    ? [
      { id: 'dashboard', label: 'Mentor Dashboard', icon: Compass },
      { id: 'community', label: 'Student Questions', icon: MessageSquare },
    ]
    : [
      { id: 'dashboard', label: 'My Starting Point', icon: Compass },
      { id: 'roadmaps', label: 'Roadmap & Tasks', icon: Map },
      { id: 'opportunities', label: 'Scholarships & Internships', icon: Award },
      { id: 'mentors', label: 'Find a Mentor', icon: Users },
      { id: 'glossary', label: 'English Dictionary', icon: BookOpen },
      { id: 'community', label: 'Safe Q&A', icon: MessageSquare },
    ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div
            className="flex items-center gap-3 cursor-pointer select-none"
            onClick={() => setActiveTab('dashboard')}
          >
            <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-slate-800 border border-slate-800 dark:border-slate-700 flex items-center justify-center text-emerald-400 shadow-xs">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center">
                <span className="font-brand italic font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white leading-tight py-0.5 pr-1">
                  Clued
                  <span className="inline-block pr-1.5 bg-gradient-to-r from-emerald-500 to-teal-400 dark:from-emerald-400 dark:to-cyan-300 bg-clip-text text-transparent">
                    Up
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Actions: Theme Toggle + Profile / Login */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Dark Mode Toggle Button */}
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all shadow-xs"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle dark mode"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 animate-in spin-in-180 duration-200" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600 transition-transform" />
              )}
            </button>

            {isAuthenticated && profile ? (
              <>
                {profile.role !== 'mentor' && (
                  <button
                    onClick={onOpenOnboarding}
                    className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-emerald-500 dark:hover:border-emerald-600 transition-all"
                    title="Update your goals and academic year"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>Year Settings</span>
                  </button>
                )}

                {/* Logged in User Pill */}
                <div
                  onClick={profile.role !== 'mentor' ? onOpenOnboarding : undefined}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 ${profile.role !== 'mentor' ? 'cursor-pointer hover:border-emerald-500 dark:hover:border-emerald-600' : ''} transition-all shadow-xs`}
                  title={profile.role === 'mentor' ? 'Mentor Account' : 'Click to update your academic goals'}
                >
                  <div className="w-7 h-7 rounded-lg bg-slate-900 text-white font-extrabold flex items-center justify-center text-xs">
                    {profile.name?.charAt(0) || (profile.role === 'mentor' ? 'M' : 'S')}
                  </div>
                  <div className="text-left hidden sm:block">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                        {profile.name?.split(' ')[0] || (profile.role === 'mentor' ? 'Mentor' : 'Student')}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                      {profile.role === 'mentor' ? 'Verified Mentor' : `Year ${studentYear}`}
                    </div>
                  </div>
                </div>

                {/* Logout Button */}
                <button
                  onClick={onLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-amber-800 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:border-amber-200 dark:hover:border-amber-900 transition-all"
                  title="Log out of current account"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              </>
            ) : (
              <button
                onClick={onOpenLogin}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-emerald-700 hover:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-xs font-bold shadow-xs transition-all"
              >
                <LogIn className="w-4 h-4" />
                <span>Log In / Demo Accounts</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 scrollbar-none border-t border-slate-100 dark:border-slate-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${isActive
                  ? 'bg-slate-900 dark:bg-slate-800 text-white shadow-xs font-bold border border-slate-800 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
                  }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
