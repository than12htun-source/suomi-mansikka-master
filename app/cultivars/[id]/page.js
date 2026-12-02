import PageShell from '@/components/PageShell';
import CultivarDetail from '@/components/sections/CultivarDetail';

export const metadata = { title: 'Strawberry variety details' };

export default async function Page({ params }) {
  const { id } = await params;
  return (
    <PageShell sectionId="cultivars">
      <CultivarDetail id={id} />
    </PageShell>
  );
}
