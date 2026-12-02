'use client';

import RequireAuth from './RequireAuth';
import { useLang } from './providers/LanguageProvider';
import { getSection } from '@/lib/sections';

// Common frame for every section page: title, description and (optional) login check.
// Usage in app/<section>/page.js:  <PageShell sectionId="calendar"><CalendarContent /></PageShell>
export default function PageShell({ sectionId, children }) {
  const { tr } = useLang();
  const section = getSection(sectionId);
  if (!section) return children;
  const Icon = section.icon;

  return (
    <RequireAuth>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-emerald-900 flex items-center gap-2">
            <Icon size={26} className="text-emerald-700" />
            {tr(section.title)}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">{tr(section.desc)}</p>
        </div>
        {children}
      </div>
    </RequireAuth>
  );
}
