import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  CheckCircle2,
  Lightbulb,
  Loader2,
  AlertCircle,
  X
} from 'lucide-react';

export default function GlossaryView({
  glossary = [],
  onLookupTerm,
  isAuthenticated = true,
  onOpenLogin
}) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const categories = [
    'All',
    'Tech & Coding',
    'College Academics',
    'Career & Internships',
    'Mindset & Wellness',
    'General English'
  ];

  const trimmedSearch = searchQuery.trim();
  const normalizedSearch = trimmedSearch.toLowerCase();

  const filteredTerms = glossary.filter((item) => {
    const matchesCat = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = !normalizedSearch ||
      item.term.toLowerCase().includes(normalizedSearch) ||
      item.plainEnglish.toLowerCase().includes(normalizedSearch) ||
      item.jargonDefinition.toLowerCase().includes(normalizedSearch) ||
      (item.queryKey && item.queryKey.toLowerCase().includes(normalizedSearch));
    return matchesCat && matchesSearch;
  });

  const hasExactTermMatch = !normalizedSearch || glossary.some((item) =>
    item.term.toLowerCase().trim() === normalizedSearch ||
    (item.queryKey && item.queryKey.toLowerCase().trim() === normalizedSearch)
  );

  const handleLookupSubmit = async (e) => {
    e?.preventDefault();
    if (!trimmedSearch || !onLookupTerm || lookupLoading) return;
    if (!isAuthenticated && !hasExactTermMatch) {
      if (onOpenLogin) onOpenLogin();
      return;
    }
    try {
      setLookupError('');
      setLookupLoading(true);
      setActiveCategory('All');
      await onLookupTerm(trimmedSearch);
    } catch (err) {
      setLookupError(err.message || `Could not find a plain-English meaning for "${trimmedSearch}".`);
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold mb-2 border border-slate-200 dark:border-slate-700">
          <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Simple Explanations — Zero Assumed Knowledge</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          College &amp; Tech English Dictionary
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
          Search any English word, college phrase, or tech term to get its everyday plain-English meaning — with zero assumed knowledge.
        </p>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex space-x-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${activeCategory === cat
                ? 'bg-slate-900 dark:bg-slate-800 text-white shadow-xs border border-slate-800 dark:border-slate-700'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <form onSubmit={handleLookupSubmit} className="flex items-center gap-2 w-full lg:w-96 shrink-0">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (lookupError) setLookupError('');
              }}
              placeholder="Search or type any word..."
              className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setLookupError('');
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {onLookupTerm && trimmedSearch && (
            <button
              type="submit"
              disabled={lookupLoading}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5 transition-colors"
            >
              {lookupLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{lookupLoading ? 'Searching...' : (!isAuthenticated && !hasExactTermMatch ? 'Log in to Define' : 'Define')}</span>
            </button>
          )}
        </form>
      </div>

      {/* Error message */}
      {lookupError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>{lookupError}</span>
        </div>
      )}

      {/* Prompt to look up an exact new word even when partial description matches exist */}
      {onLookupTerm && trimmedSearch && !hasExactTermMatch && filteredTerms.length > 0 && (
        <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-700 dark:text-slate-200">
            Want a dedicated plain-English explanation specifically for <strong>&quot;{trimmedSearch}&quot;</strong>?
          </div>
          <button
            type="button"
            disabled={lookupLoading}
            onClick={handleLookupSubmit}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold transition-colors shrink-0"
          >
            {lookupLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BookOpen className="w-3.5 h-3.5" />}
            <span>
              {lookupLoading
                ? 'Explaining...'
                : !isAuthenticated
                  ? 'Log In / Sign Up to Explain'
                  : `Explain "${trimmedSearch}"`}
            </span>
          </button>
        </div>
      )}

      {/* Empty state with instant plain-English lookup */}
      {filteredTerms.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {trimmedSearch
              ? `"${trimmedSearch}" isn't in the starter list yet`
              : `No terms in ${activeCategory} yet`}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {trimmedSearch
              ? (!isAuthenticated
                  ? 'Please log in or sign up to look up and save new words.'
                  : 'Look it up right now to translate it into everyday plain English and save it to your dictionary.')
              : 'Switch categories or search any word above to get its plain-English meaning.'}
          </p>
          {onLookupTerm && trimmedSearch && (
            <button
              type="button"
              disabled={lookupLoading}
              onClick={handleLookupSubmit}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold transition-colors"
            >
              {lookupLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>
                {lookupLoading
                  ? 'Translating to Plain English...'
                  : !isAuthenticated
                    ? `Log In / Sign Up to Look Up "${trimmedSearch}"`
                    : `Get Plain English Meaning for "${trimmedSearch}"`}
              </span>
            </button>
          )}
        </div>
      ) : (
        /* Glossary Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTerms.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-600 p-6 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div>
                {/* Category & Term */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {item.category}
                    </span>
                    {item.isDynamic && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        Added Lookup
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                    Plain English Meaning
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-2">
                  {item.term}
                </h3>

                {/* The Jargon vs Plain English Box */}
                <div className="mt-4 space-y-2.5">
                  {/* Formal Jargon definition */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 line-through">
                    <span className="font-bold text-slate-600 dark:text-slate-300 not-italic block mb-0.5">
                      Formal / Dictionary wording:
                    </span>
                    &quot;{item.jargonDefinition}&quot;
                  </div>

                  {/* Plain English Translation */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-emerald-300/60 dark:border-emerald-800/60 text-xs">
                    <span className="font-extrabold text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-1.5 mb-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>In Plain English:</span>
                    </span>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                      {item.plainEnglish}
                    </p>
                  </div>
                </div>

                {/* Why It Matters */}
                <div className="mt-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong className="text-slate-800 dark:text-white block mb-0.5">Why you should care:</strong>
                  {item.whyItMatters}
                </div>
              </div>

              {/* Beginner Action Tip */}
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2 bg-amber-50/60 dark:bg-amber-950/40 p-2.5 rounded-lg border border-amber-200/50 dark:border-amber-900/40">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-[11px] text-amber-950 dark:text-amber-200">
                  <strong className="text-amber-900 dark:text-amber-100">Beginner Step:</strong> {item.beginnerAction}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
