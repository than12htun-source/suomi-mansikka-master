import PageShell from '@/components/PageShell';
import LinksContent from '@/components/sections/LinksContent';

export const metadata = { title: 'Hyödylliset linkit · Useful Links' };

export default function Page() {
  return (
    <PageShell sectionId="links">
      <LinksContent />
    </PageShell>
  );
}
