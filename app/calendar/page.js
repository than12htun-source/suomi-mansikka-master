import PageShell from '@/components/PageShell';
import CalendarContent from '@/components/sections/CalendarContent';

export const metadata = { title: 'Viljelykalenteri · Cropping Calendar' };

export default function Page() {
  return (
    <PageShell sectionId="calendar">
      <CalendarContent />
    </PageShell>
  );
}
