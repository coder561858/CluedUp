import React, { useState } from 'react';
import {
  Mail,
  Copy,
  Check,
  Send,
  Lightbulb,
  HelpCircle,
  Clock,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export default function OutreachGeneratorView({ templates = [] }) {
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id || 'tpl-office-hours');
  const [copied, setCopied] = useState(false);

  const activeTemplate = templates.find(t => t.id === selectedTemplateId) || templates[0];

  // Store form state for current active template
  const [formValues, setFormValues] = useState(() => {
    const initial = {};
    activeTemplate?.fields?.forEach(f => {
      initial[f.key] = f.default || '';
    });
    return initial;
  });

  const handleTemplateChange = (tpl) => {
    setSelectedTemplateId(tpl.id);
    const initial = {};
    tpl.fields?.forEach(f => {
      initial[f.key] = f.default || '';
    });
    setFormValues(initial);
    setCopied(false);
  };

  const handleInputChange = (key, value) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
  };

  // Replace placeholders in subject and body
  const renderTemplateText = (text = '') => {
    let result = text;
    Object.keys(formValues).forEach(key => {
      const val = formValues[key] || `[${key}]`;
      result = result.split(`{${key}}`).join(val);
    });
    return result;
  };

  const renderedSubject = renderTemplateText(activeTemplate?.subject);
  const renderedBody = renderTemplateText(activeTemplate?.body);

  const handleCopy = () => {
    const fullText = `Subject: ${renderedSubject}\n\n${renderedBody}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-bold mb-2 border border-emerald-200 dark:border-emerald-800">
          <Mail className="w-3.5 h-3.5" />
          <span>The Awkwardness-Free Communication Assistant</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Never Feel Awkward Emailing Professors or Seniors
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
          Many first-gen students don’t reach out because they fear sounding unprofessional or burdensome. Fill in 3 simple blanks, and copy a warm, polite message ready to send.
        </p>
      </div>

      {/* Template Selector Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800 pb-3 overflow-x-auto scrollbar-none">
        {templates.map((tpl) => {
          const isSelected = tpl.id === selectedTemplateId;
          return (
            <button
              key={tpl.id}
              onClick={() => handleTemplateChange(tpl)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-2 ${isSelected
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
                }`}
            >
              <Mail className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
              <span>{tpl.title}</span>
            </button>
          );
        })}
      </div>

      {activeTemplate && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Form Inputs */}
          <div className="lg:col-span-5 space-y-5 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                Recipient: {activeTemplate.recipientType}
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-2">
                Customize Your Details
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {activeTemplate.situation}
              </p>
            </div>

            <div className="space-y-3.5 pt-2">
              {activeTemplate.fields?.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={formValues[field.key] || ''}
                    onChange={(e) => handleInputChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              ))}
            </div>

            {/* Quick First-Gen Etiquette Tips */}
            <div className="mt-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Golden Rules of College Email:</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                <li>• <strong>Best time to send:</strong> Tuesday to Thursday between 9:00 AM and 3:00 PM.</li>
                <li>• <strong>Always use your student email:</strong> Avoid personal Gmail so it doesn't land in spam.</li>
                <li>• <strong>No response?</strong> Wait 4 to 5 business days, then send a polite 1-sentence follow-up.</li>
              </ul>
            </div>
          </div>

          {/* Right Column: Live Email Preview & Copy */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between overflow-hidden">
            <div className="p-6">
              {/* Email mock top bar */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-slate-400 dark:bg-slate-600"></div>
                  <div className="w-3 h-3 rounded-full bg-slate-400 dark:bg-slate-600"></div>
                  <div className="w-3 h-3 rounded-full bg-slate-400 dark:bg-slate-600"></div>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 ml-2">Live Email Draft</span>
                </div>

                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold transition-all shadow-xs border border-slate-800 dark:border-slate-700"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Full Message</span>
                    </>
                  )}
                </button>
              </div>

              {/* Subject Line */}
              <div className="mb-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">
                  Subject Line:
                </span>
                <div className="text-sm font-bold text-slate-900 dark:text-white select-all">
                  {renderedSubject}
                </div>
              </div>

              {/* Body */}
              <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-2">
                  Message Body:
                </span>
                <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 dark:text-slate-200 leading-relaxed select-all">
                  {renderedBody}
                </pre>
              </div>
            </div>

            {/* Bottom encouraging note */}
            <div className="p-4 bg-emerald-50/80 dark:bg-emerald-950/40 border-t border-emerald-100 dark:border-emerald-900/60 flex items-center justify-between text-xs text-emerald-950 dark:text-emerald-300">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Professors and seniors genuinely want to help students who reach out politely. Press send with confidence!</span>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
