import { Cloud, CloudRain, Sun, Wind, TrendingUp, AlertTriangle, Sprout, Coins } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NotificationsPanel } from '@/components/NotificationsPanel';

interface DashboardProps {
  language: string;
}

const translations = {
  fr: {
    title: "AgriSen AI",
    subtitle: "Votre assistant agricole intelligent",
    weather: "Météo au Champ",
    temp: "32°C",
    humidity: "Humidité: 68%",
    wind: "Harmattan: 8 km/h",
    rain: "Pluie attendue dans 24h - 15mm prévus",
    alerts: "Alertes Régionales",
    cropHealth: "État des Cultures",
    healthy: "Sain",
    attention: "Attention",
    recommendations: "Conseils du Jour",
    rec1: "💧 Arrosage: 18h-20h (baisse des températures)",
    rec2: "🌱 Semis arachide: Idéal dans les prochaines 48h",
    rec3: "⚠️ Chenilles détectées au Nord - traiter au neem",
    location: "Dakar, Sénégal",
    season: "Saison des pluies (Hivernage)",
    marketPrices: "Cours du Marché",
    peanut: "Arachide",
    millet: "Mil",
    onion: "Oignon local",
  },
  en: {
    title: "AgriSen AI",
    subtitle: "Your smart farming assistant",
    weather: "Field Weather",
    temp: "32°C",
    humidity: "Humidity: 68%",
    wind: "Harmattan: 8 km/h",
    rain: "Rain expected in 24h - 15mm forecast",
    alerts: "Regional Alerts",
    cropHealth: "Crop Health",
    healthy: "Healthy",
    attention: "Attention",
    recommendations: "Today's Advice",
    rec1: "💧 Watering: 6pm-8pm (temperature drop)",
    rec2: "🌱 Peanut sowing: Ideal in next 48h",
    rec3: "⚠️ Caterpillars in North - treat with neem",
    location: "Dakar, Senegal",
    season: "Rainy season (Hivernage)",
    marketPrices: "Market Prices",
    peanut: "Peanut",
    millet: "Millet",
    onion: "Local Onion",
  },
  wo: {
    title: "AgriSen AI",
    subtitle: "Sa ñu tool bi CI agriculture",
    weather: "Waxtu ci Tool bi",
    temp: "32°C",
    humidity: "Ndox: 68%",
    wind: "Ngél: 8 km/h",
    rain: "Taw na ci 24h - 15mm ñu gis",
    alerts: "Yeneeni Yu Bari",
    cropHealth: "Jamonoy Mbay",
    healthy: "Baax na",
    attention: "Xoolal bu baax",
    recommendations: "Waxtaan Ci Tay",
    rec1: "💧 Ndoxal: 18h-20h (takusaan)",
    rec2: "🌱 Ji gerte: Gën na baax ci 48h",
    rec3: "⚠️ Ñool yi ci Nord - jëfandikoo neem",
    location: "Ndakaaru, Senegaal",
    season: "Nawet",
    marketPrices: "Njaayum Marisé",
    peanut: "Gerte",
    millet: "Dugub",
    onion: "Lëbë",
  },
  ff: {
    title: "AgriSen AI",
    subtitle: "Ballal maa e golle galle",
    weather: "Weeyo Gese",
    temp: "32°C",
    humidity: "Ndiyam: 68%",
    wind: "Hendu: 8 km/h",
    rain: "Ndiyam e 24h - 15mm njiɗɗaa",
    alerts: "Jeertine Dowɗe",
    cropHealth: "Nguurndam Golle",
    healthy: "Moƴƴii",
    attention: "Eɗ haalaa",
    recommendations: "Tintinol Hannde",
    rec1: "💧 Ndiyam: 18h-20h (kulol fuɗɗii)",
    rec2: "🌱 Aawdi tiggide: Moƴƴii e 48h",
    rec3: "⚠️ Ɓerɗe worgo - huutoro neem",
    location: "Ndakaaru, Senegaal",
    season: "Duumol ndiyam",
    marketPrices: "Coggu Luumo",
    peanut: "Tiggide",
    millet: "Gawri",
    onion: "Basalle",
  },
};

export function Dashboard({ language }: DashboardProps) {
  const t = translations[language as keyof typeof translations] || translations.fr;

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mt-4 mb-6">
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-senegal mb-1 animate-in slide-in-from-top duration-700">{t.title}</h1>
        <p className="text-sm font-medium text-muted-foreground animate-in slide-in-from-top duration-700 delay-100">{t.subtitle}</p>
        <div className="flex items-center justify-center gap-2 mt-3 animate-in slide-in-from-top duration-700 delay-200 bg-white/50 dark:bg-black/20 backdrop-blur-sm w-max mx-auto px-4 py-1.5 rounded-full shadow-sm">
          <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(22,101,52,0.6)]" />
          <p className="text-sm font-semibold text-foreground/80">{t.location} • <span className="text-primary">{t.season}</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weather Card */}
        <Card className="glass-card p-6 overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent z-0 transition-opacity duration-300 group-hover:opacity-100 opacity-50" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <CloudRain className="text-primary h-5 w-5" />
                {t.weather}
              </h2>
              <Sun className="h-10 w-10 text-secondary animate-[spin_10s_linear_infinite]" />
            </div>

            <div className="space-y-4">
              <p className="text-4xl font-black text-foreground drop-shadow-sm">{t.temp}</p>
              <div className="flex items-center gap-4 text-sm font-medium text-foreground/80 bg-white/40 dark:bg-black/20 rounded-xl p-3 backdrop-blur-sm">
                <span className="flex items-center gap-2">
                  <Cloud className="h-4 w-4 text-accent" />
                  {t.humidity}
                </span>
                <span className="flex items-center gap-2">
                  <Wind className="h-4 w-4 text-primary" />
                  {t.wind}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm font-semibold bg-primary/10 text-primary rounded-xl p-3 shadow-inner">
                <CloudRain className="h-5 w-5" />
                <span>{t.rain}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Market Prices (Bourse Agricole) */}
        <Card className="glass-card p-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-secondary/10 to-transparent z-0" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Coins className="text-secondary h-5 w-5" />
                {t.marketPrices}
              </h2>
              <Badge variant="outline" className="bg-white/50 dark:bg-black/50 backdrop-blur-sm">Dakar</Badge>
            </div>
            
            <div className="space-y-3">
              {[
                { name: t.peanut, price: "400 FCFA/kg", trend: "+5%", up: true },
                { name: t.millet, price: "350 FCFA/kg", trend: "-2%", up: false },
                { name: t.onion, price: "600 FCFA/kg", trend: "+10%", up: true },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white/40 dark:bg-black/20 rounded-xl backdrop-blur-sm border border-white/20 dark:border-white/5 hover:scale-[1.02] transition-transform cursor-default">
                  <span className="font-semibold">{item.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-foreground">{item.price}</span>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${item.up ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                      {item.trend}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Crop Health */}
        <Card className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sprout className="h-6 w-6 text-primary" />
            <h2 className="text-xl font-bold text-foreground">{t.cropHealth}</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white/50 dark:bg-black/20 rounded-2xl border border-primary/20 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full border-4 border-primary/20 flex items-center justify-center mb-2 relative">
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle cx="30" cy="30" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-primary/20" />
                  <circle cx="30" cy="30" r="28" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="175" strokeDashoffset="26" className="text-primary transition-all duration-1000" />
                </svg>
                <span className="text-xl font-black text-primary">85%</span>
              </div>
              <p className="text-sm font-semibold text-foreground">{t.healthy}</p>
            </div>
            <div className="p-4 bg-white/50 dark:bg-black/20 rounded-2xl border border-secondary/20 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full border-4 border-secondary/20 flex items-center justify-center mb-2 relative">
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle cx="30" cy="30" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-secondary/20" />
                  <circle cx="30" cy="30" r="28" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="175" strokeDashoffset="149" className="text-secondary transition-all duration-1000" />
                </svg>
                <span className="text-xl font-black text-secondary">15%</span>
              </div>
              <p className="text-sm font-semibold text-foreground">{t.attention}</p>
            </div>
          </div>
        </Card>

        {/* Alerts & Recommendations */}
        <div className="space-y-6">
          <Card className="glass-card p-4 border-l-4 border-l-accent">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent/10 rounded-full">
                <AlertTriangle className="h-6 w-6 text-accent animate-pulse" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-foreground">{t.alerts}</h2>
                <p className="text-sm font-medium text-muted-foreground mt-1">{t.rec3}</p>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-5">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              {t.recommendations}
            </h2>
            <div className="space-y-3">
              {[t.rec1, t.rec2].map((rec, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 bg-white/40 dark:bg-black/20 rounded-xl border border-white/30 dark:border-white/5 shadow-sm"
                >
                  <div className="w-2 h-2 rounded-full bg-primary mt-2 animate-pulse" />
                  <p className="text-sm font-medium text-foreground flex-1">{rec}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
