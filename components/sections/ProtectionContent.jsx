'use client';

import PhotoPanel from './protection/PhotoPanel';
import ResultPanel from './protection/ResultPanel';
import { useDiagnostics } from './protection/useDiagnostics';
import { useLang } from '../providers/LanguageProvider';

const CAMERA_ERROR = { fi: 'Kameraa ei voitu käynnistää.', en: 'Unable to access camera.' };

// Pest & disease data: lib/data/pathogens.js, pictures: public/pathogens/
export default function ProtectionContent() {
  const { tr } = useLang();
  const diagnostics = useDiagnostics({ onCameraError: () => alert(tr(CAMERA_ERROR)) });

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <PhotoPanel d={diagnostics} />
      <ResultPanel d={diagnostics} />
    </div>
  );
}
