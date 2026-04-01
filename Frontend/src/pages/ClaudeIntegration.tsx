import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Copy, CheckCheck } from 'lucide-react';

const promptTemplates = [
  {
    id: 1,
    title: 'Profile Analysis Session',
    tag: 'Session 1 · One-time',
    description: 'Upload your resume to Claude and define ideal connection criteria.',
    prompt: `Here is my LinkedIn profile [paste/upload resume].
Analyze my profile and tell me:
1. What kind of people should I connect with
2. What industries align with my skills
3. What seniority levels make sense
4. What companies would value my profile
Save this analysis so we can use it for finding connections.`,
  },
  {
    id: 2,
    title: 'Company Research (Perplexity)',
    tag: 'Session 2 · One-time',
    description: 'Use Perplexity (live web) to find 200-400 real AI/ML companies.',
    prompt: `List top 100 AI/ML startups in India founded 2020-2025 with founder names and LinkedIn company pages.

List top 100 AI/ML startups globally (US, UK, Europe, Singapore) that are Series A to Series C with 50-500 employees.

List top 50 AI/ML companies in India that are actively hiring ML engineers in 2025.`,
  },
  {
    id: 3,
    title: 'Daily People Generation',
    tag: 'Session 3+ · Daily',
    description: 'Generate a batch of 30-40 targeted connection prospects formatted as CSV.',
    prompt: `I need you to generate my next batch of LinkedIn connections.

CONTEXT FILES ATTACHED:
- master_company_list.md (my target companies)
- ideal_connections_criteria.md (what kind of people I need)
- progress.md (batches already generated — do NOT repeat)

RULES:
1. Generate exactly 35 people for today's batch
2. Mix: 8-10 Founders/Co-founders, 8-10 CTOs/VPs, 5-7 HR, 5-7 Senior Engineers, 3-5 Thought Leaders
3. 60% Indian, 40% Global
4. Do NOT repeat anyone from previous batches
5. Each person: Full Name, Role, Company, Why Connect (1 line), LinkedIn Search URL, Category, Priority

OUTPUT FORMAT (CSV):
Name,Role,Company,Category,Priority,Why_Connect,LinkedIn_URL,Status
"Rahul Sharma","CTO","Fractal Analytics","Founder","High","Leading NLP in India","https://www.linkedin.com/search/results/people/?keywords=Rahul+Sharma+Fractal","Pending"

Generate the CSV now.`,
  },
];

const steps = [
  {
    n: 1,
    title: 'Profile Analysis',
    desc: 'Upload resume to Claude → get ideal_connections_criteria.md',
  },
  {
    n: 2,
    title: 'Company Research',
    desc: 'Use Perplexity to find AI/ML companies → master_company_list.md',
  },
  {
    n: 3,
    title: 'Daily Batch Generation',
    desc: 'Upload context files + progress.md → Claude outputs CSV',
  },
  {
    n: 4,
    title: 'Import & Track',
    desc: 'Upload CSV to Growth Hub, mark statuses, export progress.md',
  },
];

export default function ClaudeIntegration() {
  const [copied, setCopied] = useState<number | null>(null);

  const copy = (id: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="p-5 max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
          <Bot className="w-4 h-4 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Claude Integration</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Prompt templates and workflow for AI-powered batch generation
          </p>
        </div>
      </div>

      {/* Workflow Steps */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <h2 className="text-base font-bold text-slate-800 mb-3">Daily Workflow</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {steps.map((s) => (
            <div key={s.n} className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                {s.n}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">{s.title}</p>
                <p className="text-sm text-slate-500 mt-0.5">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Prompt Templates */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-800">Prompt Templates</h2>
        {promptTemplates.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
          >
            <div className="flex items-start justify-between px-4 py-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-800">{t.title}</h3>
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    {t.tag}
                  </span>
                </div>
                <p className="text-sm text-slate-500 mt-0.5">{t.description}</p>
              </div>
              <button
                onClick={() => copy(t.id, t.prompt)}
                title="Copy prompt"
                className="ml-3 p-1.5 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0"
              >
                {copied === t.id ? (
                  <CheckCheck className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-400" />
                )}
              </button>
            </div>
            <div className="bg-slate-50 px-4 py-3 max-h-40 overflow-y-auto">
              <pre className="text-sm text-slate-600 whitespace-pre-wrap font-mono leading-relaxed">
                {t.prompt}
              </pre>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Pro tip */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
        <p className="text-sm font-bold text-blue-700 mb-1">💡 Pro Tip</p>
        <p className="text-sm text-blue-600">
          Always upload <code className="bg-blue-100 px-1 rounded">progress.md</code> (exported from
          Growth Hub) at the start of each Claude session to avoid duplicate suggestions.
        </p>
      </div>
    </div>
  );
}
