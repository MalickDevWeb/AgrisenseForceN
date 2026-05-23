import { useState } from 'react';
import { Dashboard } from '@/components/Dashboard';
import { PlantDiagnostic } from '@/components/PlantDiagnostic';
import { IrrigationOptimization } from '@/components/IrrigationOptimization';
import { FertilizerRecommendations } from '@/components/FertilizerRecommendations';
import { Shop } from '@/components/Shop';
import { AgriBot } from '@/components/AgriBot';
import { Community } from '@/components/Community';
import { BottomNav } from '@/components/BottomNav';
import { LanguageSelector } from '@/components/LanguageSelector';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut, Wheat } from 'lucide-react';

export default function Index() {
  const [activeTab, setActiveTab] = useState('home');
  const [language, setLanguage] = useState('fr');
  const { logout } = useAuth();

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Dashboard language={language} />;
      case 'diagnostic':
        return <PlantDiagnostic language={language} />;
      case 'irrigation':
        return <IrrigationOptimization language={language} />;
      case 'fertilizer':
        return <FertilizerRecommendations language={language} />;
      case 'shop':
        return <Shop language={language} />;
      case 'agribot':
        return <AgriBot language={language} />;
      case 'community':
        return <Community language={language} />;
      default:
        return <Dashboard language={language} />;
    }
  };

  const Screen = ({ isDesktop }: { isDesktop?: boolean }) => (
    <div className={
      isDesktop
        ? 'w-full min-h-screen overflow-hidden relative flex justify-center'
        : 'w-full min-h-screen overflow-hidden relative'
    }>
      {/* VIBRANT SENEGALESE BACKGROUND BLOBS FOR GLASSMORPHISM */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#fdfbf7] dark:bg-[#0a1a12]">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-green-500/30 blur-[120px] mix-blend-multiply dark:mix-blend-screen animate-blob" />
        <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-yellow-400/30 blur-[100px] mix-blend-multiply dark:mix-blend-screen animate-blob [animation-delay:2000ms]" />
        <div className="absolute bottom-[-10%] left-[10%] w-[60%] h-[50%] rounded-full bg-red-500/20 blur-[130px] mix-blend-multiply dark:mix-blend-screen animate-blob [animation-delay:4000ms]" />
      </div>
      {isDesktop && (
        <div className="w-full max-w-6xl h-full bg-background overflow-hidden relative shadow-lg">
          {/* Header for Desktop */}
          <header className="flex justify-between items-center px-6 py-4 bg-gradient-to-r from-green-900 via-green-800 to-emerald-700 border-b shadow-lg rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg ring-2 ring-green-400/40">
                <img src="/agrisen-logo.png" alt="AgriSen AI" className="w-full h-full object-cover" />
              </div>
              <div>
                <span className="text-white font-bold text-base flex items-center gap-1.5">
                  <Wheat className="w-4 h-4 text-yellow-400" />
                  AgriSen AI
                </span>
                <span className="text-green-300 text-xs">Assistant Agricole Intelligent</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <LanguageSelector
                currentLanguage={language}
                onLanguageChange={setLanguage}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                className="bg-white/10 border-white/30 text-white hover:bg-white/20 transition-colors"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </header>

          {/* Main Content */}
          <main className="w-full h-full overflow-y-auto pt-0 pb-[90px] px-6 relative z-10">
            {renderContent()}
          </main>

          {/* Bottom Navigation */}
          <div className="relative z-20">
            <BottomNav activeTab={activeTab} onTabChange={setActiveTab} language={language} />
          </div>
        </div>
      )}

      {!isDesktop && (
        <>
          {/* Professional Mobile Header */}
          <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-background/95 to-background/80 backdrop-blur-md border-b border-border/50 shadow-sm">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl overflow-hidden shadow-md ring-2 ring-primary/30">
                  <img
                    src="/agrisen-logo.png"
                    alt="AgriSen AI"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h1 className="text-sm font-semibold text-foreground">AgriSense AI</h1>
                  <p className="text-xs text-muted-foreground">Assistant Agricole</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <LanguageSelector
                  currentLanguage={language}
                  onLanguageChange={setLanguage}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={logout}
                  className="bg-background/80 backdrop-blur-sm border-border/50 hover:bg-destructive/10 hover:border-destructive/50 transition-all duration-200"
                >
                  <LogOut className="w-3 h-3 mr-1" />
                  <span className="text-xs">Quitter</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content with Professional Spacing */}
          <main className="w-full h-full overflow-y-auto pt-[80px] pb-[120px] relative z-10">
            <div className="px-4 py-4 space-y-4">
              {renderContent()}
            </div>
          </main>

          {/* Professional Bottom Navigation with Safe Area */}
          <div className="relative z-20">
            <BottomNav activeTab={activeTab} onTabChange={setActiveTab} language={language} />
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-transparent text-foreground font-sans">
      {/* Desktop and Tablet View: Full-screen layout */}
      <div className="hidden md:block min-h-screen p-8 relative">
        <Screen isDesktop />
      </div>

      {/* Mobile View: Full-screen layout */}
      <div className="block md:hidden min-h-screen relative">
        <Screen />
      </div>
    </div>
  );
}
