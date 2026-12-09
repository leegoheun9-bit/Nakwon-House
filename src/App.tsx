import { useState } from 'react';
import { HeritageTour3D } from './components/HeritageTour3D';
import { NakwonGuidePage } from './components/NakwonGuidePage';
import { SuppliesPage } from './components/SuppliesPage';
import { Lang } from './data/nakwonGuideData';
import { heritageAudio } from './three/audio';

/** /supplies 는 호스트용 비품 페이지다. 정적 배포(Vercel)에서 vercel.json rewrite로 같은 index.html을 받는다. */
const IS_SUPPLIES_PAGE = window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/supplies';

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

  if (IS_SUPPLIES_PAGE) {
    return <SuppliesPage />;
  }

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
