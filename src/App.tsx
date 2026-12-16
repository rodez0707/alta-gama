import { useMemo } from 'react';
import { ScrollytellingService } from './application/scrollytellingService';
import { SCROLLYTELLING_STAGES } from './domain/scrollytelling';
import { StageMediaRegistry } from './infrastructure/stageMediaRegistry';
import { SiteFooter } from './presentation/components/SiteFooter';
import { TopBar } from './presentation/components/TopBar';
import { useLanguage } from './presentation/hooks/useLanguage';
import { useScrollObserver } from './presentation/hooks/useScrollObserver';
import { useTheme } from './presentation/hooks/useTheme';
import { LegacyClosingSection, UnifiedScrollytellingSection } from './presentation/sections';

/** Root application shell — Complete 4-stage Canvas scrollytelling and institutional closing. */
export function App() {
  const { theme, toggleTheme } = useTheme();
  useScrollObserver();
  const { language, selectLanguage } = useLanguage();

  const stages = useMemo(() => {
    const service = new ScrollytellingService(SCROLLYTELLING_STAGES, new StageMediaRegistry());
    return service.getActiveStages();
  }, []);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <TopBar language={language} onSelectLanguage={selectLanguage} />
      <main>
        <UnifiedScrollytellingSection stages={stages} />
        <LegacyClosingSection />
      </main>
      <SiteFooter theme={theme} onToggleTheme={toggleTheme} />
    </div>
  );
}

export default App;
