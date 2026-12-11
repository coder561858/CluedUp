import React, { useState } from 'react';
import {
  Users,
  Search,
  Star,
  MessageSquare,
  Calendar,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  Globe,
  MapPin,
  Lock
} from 'lucide-react';
import BookMentorModal from './BookMentorModal.jsx';

export default function MentorsView({ mentors = [], onBookMentor, onConfirmBooking, isAuthenticated = false, onOpenLogin }) {
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalMentor, setActiveModalMentor] = useState(null);

  const specialtiesList = [
    'All',
    'Imposter Syndrome',
    'Freshman Resume Building',
    'Breaking into Web Dev',
    'Talking to Professors',
    'Scholarship Essays',
    'Balancing Work & College',
    'Zero Prior Coding'
  ];

  const filtered = mentors.filter(m => {
    const matchesSpecialty = selectedSpecialty === 'All' || m.specialties.includes(selectedSpecialty);
    const matchesSearch = !searchQuery ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.almaMater.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.bio.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSpecialty && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-bold mb-2 border border-emerald-200 dark:border-emerald-800">
          <Users className="w-3.5 h-3.5" />
          <span>Step 3: Mentors from the Same Background</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Connect With Someone Who’s Been There
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
          Verified first-generation seniors and tech alumni who didn't have family connections either. Ask your awkward questions in a safe, judgment-free space.
        </p>
      </div>

      {/* Guest Mode Notice */}
      {!isAuthenticated && (
        <div className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <Lock className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              You are browsing mentors in <strong>Guest Mode</strong>. Log in with your student account to send a chat or resume review request.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenLogin?.()}
            className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-emerald-700 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shrink-0"
          >
            Log In to Book
          </button>
        </div>
      )}

      {/* Specialty Filter Chips & Search */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex space-x-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {specialtiesList.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedSpecialty(tag)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${selectedSpecialty === tag
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
                  }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mentor or company..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Mentors Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((mentor) => (
          <div
            key={mentor.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-600 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              {/* Profile Card Header */}
              <div className="flex items-start gap-4">
                <img
                  src={mentor.avatar}
                  alt={mentor.name}
                  className="w-16 h-16 rounded-2xl object-cover shrink-0 border-2 border-slate-100 dark:border-slate-800 shadow-sm"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {mentor.name}
                    </h3>
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {mentor.badge}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                    {mentor.role}
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                    <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{mentor.almaMater}</span>
                  </div>

                  <div className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-0.5">
                    <Globe className="w-3 h-3 text-slate-400" />
                    <span>Languages: {mentor.languages?.join(', ')}</span>
                  </div>
                </div>
              </div>

              {/* Bio: Personal First-Gen Journey */}
              <div className="mt-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
                "{mentor.bio}"
              </div>

              {/* Specialties */}
              <div className="mt-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1.5">
                  Can help you with:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {mentor.specialties.map((spec, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-800"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions & Rating */}
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="text-slate-800 dark:text-white font-bold">{mentor.rating}</span>
                <span className="text-slate-400 dark:text-slate-500">({mentor.helpfulAnswers} answers)</span>
              </div>

              <div className="flex items-center gap-2">
                {isAuthenticated ? (
                  <button
                    onClick={() => setActiveModalMentor(mentor)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book 15-min Chat</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onOpenLogin?.()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm border border-slate-700"
                  >
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Log in to Request Chat</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal (only when authenticated) */}
      <BookMentorModal
        isOpen={isAuthenticated && !!activeModalMentor}
        mentor={activeModalMentor}
        onClose={() => setActiveModalMentor(null)}
        onConfirmBooking={onConfirmBooking}
      />
    </div>
  );
}
