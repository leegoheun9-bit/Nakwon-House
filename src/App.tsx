import { useState } from 'react';
import { HeritageTour3D } from './components/HeritageTour3D';
import { NakwonGuidePage } from './components/NakwonGuidePage';
import { Lang } from './data/nakwonGuideData';
import { heritageAudio } from './three/audio';

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [show3DTour, setShow3DTour] = useState(false);

  const handleLaunch3DTour = () => {
    heritageAudio.setEnabled(true);
    setShow3DTour(true);
  };

  const handleExit3DTour = () => {
    heritageAudio.setEnabled(false);
    setShow3DTour(false);
  };

  return (
    <>
      <NakwonGuidePage
        lang={lang}
        onChangeLang={setLang}
        onLaunch3DTour={handleLaunch3DTour}
      />
      {show3DTour && (
        <HeritageTour3D
          lang={lang}
          onChangeLang={setLang}
          onExitToGuide={handleExit3DTour}
        />
      )}
    </>
  );
}
