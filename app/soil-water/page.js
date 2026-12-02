import PageShell from '@/components/PageShell';
import SoilWaterContent from '@/components/sections/SoilWaterContent';

export const metadata = { title: 'Maa- ja vesihoito · Soil and Water Management' };

export default function Page() {
  return (
    <PageShell sectionId="soil-water">
      <SoilWaterContent />
    </PageShell>
  );
}
