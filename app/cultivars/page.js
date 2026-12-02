import PageShell from '@/components/PageShell';
import CultivarsContent from '@/components/sections/CultivarsContent';

export const metadata = { title: 'Lajikkeet ja vyöhykkeet · Varieties and Zones' };

export default function Page() {
  return (
    <PageShell sectionId="cultivars">
      <CultivarsContent />
    </PageShell>
  );
}
