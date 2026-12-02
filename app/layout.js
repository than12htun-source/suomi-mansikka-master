import './globals.css';
import Providers from '@/components/Providers';
import Header from '@/components/Header';
import SectionNav from '@/components/SectionNav';
import { APP_NAME, AUTHOR } from '@/lib/config';

export const metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description:
    'Suomalaisen mansikanviljelyn opas — viljelykalenteri, lajikkeet, maa- ja vesihoito sekä tautien ja tuholaisten tunnistus.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="fi">
      <body className="min-h-screen bg-emerald-50 text-slate-800 font-sans text-base flex flex-col">
        <Providers>
          <Header />
          <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 flex flex-col lg:flex-row items-start gap-6">
            <SectionNav />
            <main className="w-full min-w-0">{children}</main>
          </div>
          <footer className="border-t border-emerald-200 bg-white/70 text-center text-xs text-slate-500 py-4">
            © {new Date().getFullYear()} {AUTHOR}
          </footer>
        </Providers>
      </body>
    </html>
  );
}
