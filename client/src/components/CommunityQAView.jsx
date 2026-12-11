import React, { useState } from 'react';
import { 
  MessageSquare, 
  ThumbsUp, 
  Send, 
  CheckCircle2, 
  HelpCircle, 
  ShieldCheck, 
  Heart,
  Reply
} from 'lucide-react';

export default function CommunityQAView({ 
  questions = [], 
  profile = null,
  onAskQuestion, 
  onUpvoteQuestion,
  onAnswerQuestion
}) {
  const isMentor = profile?.role === 'mentor';

  const [newQuestionText, setNewQuestionText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Mindset & Imposter Syndrome');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mentor filtering & reply state
  const [mentorFilter, setMentorFilter] = useState('all'); // 'all' | 'unanswered' | 'answered'
  const [replyDrafts, setReplyDrafts] = useState({});
  const [openReplyId, setOpenReplyId] = useState(null);
  const [postingReplyId, setPostingReplyId] = useState(null);

  const categories = [
    'Mindset & Imposter Syndrome',
    'Skills & Priorities',
    'College Navigation',
    'Internships & Resume',
    'Scholarships & Financial Aid'
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;

    setIsSubmitting(true);
    onAskQuestion({
      question: newQuestionText.trim(),
      category: selectedCategory
    });
    setNewQuestionText('');
    setIsSubmitting(false);
  };

  const handleReplySubmit = async (e, qId) => {
    e.preventDefault();
    const content = (replyDrafts[qId] || '').trim();
    if (!content || !onAnswerQuestion) return;

    setPostingReplyId(qId);
    await onAnswerQuestion(qId, content);
    setReplyDrafts(prev => ({ ...prev, [qId]: '' }));
    setOpenReplyId(null);
    setPostingReplyId(null);
  };

  const unansweredCount = questions.filter(q => !q.answers || q.answers.length === 0).length;
  const answeredCount = questions.length - unansweredCount;

  const displayedQuestions = isMentor
    ? questions.filter(q => {
        const hasAnswers = q.answers && q.answers.length > 0;
        if (mentorFilter === 'unanswered') return !hasAnswers;
        if (mentorFilter === 'answered') return hasAnswers;
        return true;
      })
    : questions;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          {isMentor ? 'Student Questions & Mentorship Inbox' : 'Safe Questions & Verified Mentor Answers'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
          {isMentor
            ? 'Read questions from first-generation students and share honest, practical advice based on your experience.'
            : 'There are no dumb questions here. Ask freely or read how seniors and mentors solved the exact challenges you are facing.'}
        </p>
      </div>

      {/* MENTOR VIEW: Inbox Filter Bar instead of Ask Question box */}
      {isMentor ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Questions From Students
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {unansweredCount > 0
                  ? `${unansweredCount} question${unansweredCount === 1 ? '' : 's'} waiting for a mentor response`
                  : 'All student questions currently have at least one mentor reply. Feel free to add your perspective!'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: `All (${questions.length})` },
              { id: 'unanswered', label: `Needs Answer (${unansweredCount})` },
              { id: 'answered', label: `Answered (${answeredCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setMentorFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  mentorFilter === tab.id
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white border-slate-900 dark:border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* STUDENT / GUEST VIEW: Ask Question Card */
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
            <HelpCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>Ask a Question to First-Gen Seniors &amp; Mentors</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Ask anonymously or with your student profile. Verified mentors answer within 24 hours.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Category:</span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    selectedCategory === cat
                      ? 'bg-emerald-600 text-white border-emerald-600 font-semibold'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={newQuestionText}
              onChange={(e) => setNewQuestionText(e.target.value)}
              placeholder="e.g. Is it worth attending hackathons if I only know basic variables and printing?"
              className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Safe space: Kind, constructive answers only.</span>
              </div>
              <button
                type="submit"
                disabled={isSubmitting || !newQuestionText.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post Question</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Questions Feed */}
      <div className="space-y-5">
        {displayedQuestions.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-xl p-10 border border-slate-200 dark:border-slate-800 text-center">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No student questions in this filter yet.
            </p>
          </div>
        ) : (
          displayedQuestions.map((q) => {
            const needsAnswer = !q.answers || q.answers.length === 0;
            const showReplyForm = isMentor && (openReplyId === q.id || needsAnswer);

            return (
              <div
                key={q.id}
                className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 space-y-4"
              >
                {/* Question Header */}
                <div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        {q.category}
                      </span>
                      {isMentor && needsAnswer && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                          Needs Answer
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      Asked by {q.askedBy} • {q.createdAt}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-2">
                    {q.question}
                  </h3>
                </div>

                {/* Existing Answers */}
                {q.answers && q.answers.length > 0 && (
                  <div className="space-y-3 pt-1">
                    {q.answers.map((ans) => (
                      <div
                        key={ans.id}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700"
                      >
                        <div className="flex items-center gap-3 mb-2.5">
                          <img
                            src={ans.authorAvatar}
                            alt={ans.author}
                            className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                          />
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-slate-900 dark:text-white">
                                {ans.author}
                              </span>
                              {ans.isVerifiedMentor && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center gap-1 border border-emerald-200 dark:border-emerald-800">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Verified Mentor</span>
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {ans.createdAt ? `${ans.createdAt} • First-Gen Mentor Answer` : 'First-Gen Alum Answer'}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                          {ans.content}
                        </p>

                        <div className="mt-2.5 flex items-center justify-end">
                          <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
                            <Heart className="w-3.5 h-3.5 fill-emerald-600 dark:fill-emerald-400 text-emerald-600 dark:text-emerald-400" />
                            <span>{ans.upvotes} students found this helpful</span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Mentor Reply Composer */}
                {showReplyForm && (
                  <form onSubmit={(e) => handleReplySubmit(e, q.id)} className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Write your answer as {profile.name}:
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={replyDrafts[q.id] || ''}
                      onChange={(e) => setReplyDrafts(prev => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Share practical, encouraging advice without jargon..."
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                    <div className="flex items-center justify-end gap-2">
                      {!needsAnswer && (
                        <button
                          type="button"
                          onClick={() => setOpenReplyId(null)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={postingReplyId === q.id || !(replyDrafts[q.id] || '').trim()}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{postingReplyId === q.id ? 'Posting...' : 'Post Mentor Answer'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* Question Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onUpvoteQuestion(q.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 font-medium transition-colors"
                    >
                      <ThumbsUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Helpful Question ({q.upvotes})</span>
                    </button>

                    {isMentor && !showReplyForm && (
                      <button
                        onClick={() => setOpenReplyId(q.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-semibold transition-colors"
                      >
                        <Reply className="w-3.5 h-3.5" />
                        <span>Add Mentor Answer</span>
                      </button>
                    )}
                  </div>

                  <span className="text-slate-400 dark:text-slate-500">
                    {q.answers?.length || 0} Mentor {q.answers?.length === 1 ? 'Answer' : 'Answers'}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
