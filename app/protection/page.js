import PageShell from '@/components/PageShell';
import ProtectionContent from '@/components/sections/ProtectionContent';

export const metadata = { title: 'Tautien ja tuholaisten torjunta · Pest and Disease Management' };

export default function Page() {
  return (
    <PageShell sectionId="protection">
      <ProtectionContent />
    </PageShell>
  );
}
