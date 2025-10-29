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
import { LogOut } from 'lucide-react';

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
        ? 'w-full min-h-screen bg-background overflow-hidden relative flex justify-center'
        : 'w-full min-h-screen bg-background overflow-hidden relative'
    }>
      {isDesktop && (
        <div className="w-full max-w-6xl h-full bg-background overflow-hidden relative shadow-lg">
          {/* Header for Desktop */}
          <header className="flex justify-between items-center p-6 bg-gradient-to-r from-amber-50 to-amber-100 border-b shadow-sm rounded-t-2xl">
            <LanguageSelector
              currentLanguage={language}
              onLanguageChange={setLanguage}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="hover:bg-amber-200 transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </header>

          {/* Main Content */}
          <main className="w-full h-full overflow-y-auto pt-0 pb-[90px] px-6 bg-gradient-to-b from-transparent to-amber-50/20">
            {renderContent()}
          </main>

          {/* Bottom Navigation */}
          <BottomNav activeTab={activeTab} onTabChange={setActiveTab} language={language} />
        </div>
      )}

      {!isDesktop && (
        <>
          {/* Professional Mobile Header */}
          <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-background/95 to-background/80 backdrop-blur-md border-b border-border/50 shadow-sm">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center shadow-sm">
                  <span className="text-white font-bold text-sm">AS</span>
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
          <main className="w-full h-full overflow-y-auto pt-[80px] pb-[120px] bg-gradient-to-b from-background via-background to-amber-50/10">
            <div className="px-4 py-4 space-y-4">
              {renderContent()}
            </div>
          </main>

          {/* Professional Bottom Navigation with Safe Area */}
          <BottomNav activeTab={activeTab} onTabChange={setActiveTab} language={language} />
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop and Tablet View: Full-screen layout */}
      <div className="hidden md:block min-h-screen bg-gradient-to-br from-amber-50 via-background to-amber-100 p-8">
        <Screen isDesktop />
      </div>

      {/* Mobile View: Full-screen layout */}
      <div className="block md:hidden min-h-screen bg-gradient-to-br from-amber-50 via-background to-amber-100">
        <Screen />
      </div>
    </div>
  );
}
