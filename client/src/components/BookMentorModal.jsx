import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MessageSquare, CheckCircle2, Send, AlertCircle } from 'lucide-react';

export default function BookMentorModal({ isOpen, onClose, mentor, onConfirmBooking }) {
  const [bookingType, setBookingType] = useState('15-min Coffee Chat');
  const [topic, setTopic] = useState('');
  const [preferredTime, setPreferredTime] = useState('This Thursday at 4:00 PM EST');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setError('');
      setSubmitting(false);
    }
  }, [isOpen, mentor?.id]);

  if (!isOpen || !mentor) return null;

  const safeQuestionPrompts = [
    "How did you balance coursework with learning practical coding skills?",
    "What should I put on my resume when I have zero prior tech experience?",
    "How do I approach a professor for help without feeling awkward?",
    "Can you give me honest feedback on my first-year project idea?"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onConfirmBooking({
        mentorId: mentor.id,
        mentorName: mentor.name,
        type: bookingType,
        topic: topic.trim() || 'General guidance & getting started',
        date: preferredTime
      });
      setSubmitted(true);
      setTopic('');
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 1600);
    } catch (err) {
      setError(err.message || 'Could not send request. Please make sure you are logged in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 dark:bg-slate-950 p-6 text-white relative border-b border-slate-800">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <img
              src={mentor.avatar}
              alt={mentor.name}
              className="w-12 h-12 rounded-xl object-cover border-2 border-emerald-400"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">{mentor.name}</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {mentor.badge}
                </span>
              </div>
              <p className="text-xs text-slate-300">{mentor.role}</p>
            </div>
          </div>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-white">Session Request Sent!</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mentor.name} has been notified and will email you the video link. You’ve taken a huge step!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Interaction Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['15-min Coffee Chat', 'Async Q&A Advice', 'Resume Review'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setBookingType(type)}
                    className={`p-2.5 rounded-xl border text-xs font-semibold transition-all ${bookingType === type
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-300 font-bold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {bookingType.includes('Coffee Chat') && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Preferred Time Slot
                </label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="This Thursday at 4:00 PM EST" className="bg-white dark:bg-slate-800">This Thursday at 4:00 PM EST</option>
                  <option value="This Friday at 2:30 PM EST" className="bg-white dark:bg-slate-800">This Friday at 2:30 PM EST</option>
                  <option value="Saturday at 11:00 AM EST" className="bg-white dark:bg-slate-800">Saturday at 11:00 AM EST</option>
                  <option value="Next Tuesday at 5:00 PM EST" className="bg-white dark:bg-slate-800">Next Tuesday at 5:00 PM EST</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                What would you like to ask or discuss?
              </label>
              <textarea
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Type your question or click one of the safe prompt ideas below..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Safe Prompt Suggestions for shy students */}
            <div>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                Feeling shy? Click any safe question prompt to auto-fill:
              </span>
              <div className="space-y-1.5">
                {safeQuestionPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTopic(prompt)}
                    className="w-full text-left p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-emerald-50 dark:hover:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300 hover:text-emerald-900 dark:hover:text-emerald-300 border border-slate-200/60 dark:border-slate-700 transition-colors"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold shadow-md shadow-emerald-600/20"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? 'Sending...' : 'Confirm & Send Request'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
