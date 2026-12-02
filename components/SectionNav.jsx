'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home } from 'lucide-react';
import { useLang } from './providers/LanguageProvider';
import { SECTIONS } from '@/lib/sections';

const HOME_LABEL = { fi: 'Etusivu', en: 'Home' };

// Navigation bar shown on every page except the home page (which has its own cards).
export default function SectionNav() {
  const pathname = usePathname();
  const { tr } = useLang();
  if (pathname === '/') return null;

  const base = 'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition whitespace-nowrap lg:whitespace-normal lg:w-full';
  const idle = 'bg-white text-emerald-900 border border-emerald-200 hover:bg-emerald-100';
  const active = 'bg-emerald-700 text-white shadow-md';

  return (
    <nav aria-label="Sections" className="w-full lg:w-64 lg:shrink-0 lg:sticky lg:top-4">
      <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
        <Link href="/" className={`${base} ${idle}`}>
          <Home size={16} />
          {tr(HOME_LABEL)}
        </Link>
        {SECTIONS.map(({ id, href, icon: Icon, title, children }) => {
          const isBranchActive = children?.some((child) => pathname === child.href || pathname.startsWith(`${child.href}/`));
          const isActive = pathname === href || pathname.startsWith(`${href}/`) || isBranchActive;
          const showChildren = isActive && children?.length;
          return (
            <div key={id} className="shrink-0 lg:w-full">
              <Link href={href} aria-current={pathname === href ? 'page' : undefined} className={`${base} ${isActive ? active : idle}`}>
                <Icon size={16} />
                {tr(title)}
              </Link>
              {showChildren && (
                <div className="flex gap-2 mt-2 lg:flex-col lg:ml-4 lg:pl-3 lg:border-l lg:border-emerald-200">
                  {children.map((child) => {
                    const childActive = pathname === child.href || pathname.startsWith(`${child.href}/`);
                    return (
                      <Link key={child.id} href={child.href} aria-current={childActive ? 'page' : undefined} className={`${base} ${childActive ? active : idle} lg:text-xs lg:px-3`}>
                        {tr(child.title)}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
