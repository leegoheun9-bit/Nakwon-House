import { useState } from 'react';
import { HeritageTour3D } from './components/HeritageTour3D';
import { NakwonGuidePage } from './components/NakwonGuidePage';
import { SuppliesPage } from './components/SuppliesPage';
import { Lang } from './data/nakwonGuideData';
import { heritageAudio } from './three/audio';

/** /supplies 는 호스트용 비품 페이지다. 정적 배포(Vercel)에서 vercel.json rewrite로 같은 index.html을 받는다. */
const IS_SUPPLIES_PAGE = window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/supplies';

/** 문의 폼 전송 뒤 FormSubmit이 _next(?sent=1&lang=ko)로 돌려보내면 그 언어로 이어진다. */
const INITIAL_LANG: Lang =
  new URLSearchParams(window.location.search).get('lang') === 'ko' ? 'ko' : 'en';

export default function App() {
  const [lang, setLang] = useState<Lang>(INITIAL_LANG);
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
