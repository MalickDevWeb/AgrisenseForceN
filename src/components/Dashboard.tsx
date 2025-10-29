import { Cloud, CloudRain, Sun, Wind, TrendingUp, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NotificationsPanel } from '@/components/NotificationsPanel';

interface DashboardProps {
  language: string;
}

const translations = {
  fr: {
    title: "AgriSense AI",
    subtitle: "Votre assistant agricole intelligent",
    weather: "Météo",
    temp: "32°C",
    humidity: "Humidité: 68%",
    wind: "Vent: 8 km/h",
    rain: "Pluie attendue dans 24h - 15mm prévus",
    alerts: "Alertes Importantes",
    cropHealth: "État des Cultures",
    healthy: "Sain",
    attention: "Attention requise",
    recommendations: "Recommandations du Jour",
    rec1: "💧 Arrosage optimal: 18h-20h (température baisse)",
    rec2: "🌱 Fertilisation mil/maïs recommandée sous 48h",
    rec3: "⚠️ Chenilles détectées région Nord - traiter au neem",
    location: "Dakar, Sénégal",
    season: "Saison des pluies",
  },
  en: {
    title: "AgriSense AI",
    subtitle: "Your smart farming assistant",
    weather: "Weather",
    temp: "32°C",
    humidity: "Humidity: 68%",
    wind: "Wind: 8 km/h",
    rain: "Rain expected in 24h - 15mm forecast",
    alerts: "Important Alerts",
    cropHealth: "Crop Health",
    healthy: "Healthy",
    attention: "Needs attention",
    recommendations: "Today's Recommendations",
    rec1: "💧 Optimal watering: 6pm-8pm (temperature drops)",
    rec2: "🌱 Millet/maize fertilization recommended within 48h",
    rec3: "⚠️ Caterpillars detected North region - treat with neem",
    location: "Dakar, Senegal",
    season: "Rainy season",
  },
  wo: {
    title: "AgriSense AI",
    subtitle: "Sa ñu tool bi CI agriculture",
    weather: "Waxtu",
    temp: "32°C",
    humidity: "Ndox: 68%",
    wind: "Ñaw: 8 km/h",
    rain: "Taw na ci 24h - 15mm ñu gis",
    alerts: "Yeneeni Yu Bari",
    cropHealth: "Jamonoy Mbay",
    healthy: "Baax na",
    attention: "Dafa soxla xaalis",
    recommendations: "Waxtaan Ci Tay",
    rec1: "💧 Ndoxal bu baax: 18h-20h (takusaan mu niaan)",
    rec2: "🌱 Loxo soow/mburu waxtaan ci 48h",
    rec3: "⚠️ Ñool yi gëna ca kaw Nord - jëfandikoo neem",
    location: "Ndakaaru, Senegaal",
    season: "Jamono taw",
  },
  ff: {
    title: "AgriSense AI",
    subtitle: "Ballal maa e golle galle",
    weather: "Nafoore",
    temp: "32°C",
    humidity: "Ndiyam: 68%",
    wind: "Hendu: 8 km/h",
    rain: "Ndiyam e 24h - 15mm njiɗɗaa",
    alerts: "Jeertine Dowɗe",
    cropHealth: "Nguurndam Golle",
    healthy: "Moƴƴii",
    attention: "Eɗ haalaa",
    recommendations: "Tintinol Hannde",
    rec1: "💧 Ndiyam moƴƴo: 18h-20h (kulol fuɗɗii)",
    rec2: "🌱 Toɓɓere gawri/mburu tintinaa e 48h",
    rec3: "⚠️ Ɓerɗe heɓɓe worgo Rewo - huutoro neem",
    location: "Ndakaaru, Senegaal",
    season: "Duumol ndiyam",
  },
};

export function Dashboard({ language }: DashboardProps) {
  const t = translations[language as keyof typeof translations] || translations.fr;

  return (
    <div className="p-4 space-y-4 animate-in fade-in duration-500">
      {/* Header */}
      {/* Décalage vertical léger pour centrer un peu plus bas le titre et les sous-textes */}
      <div className="text-center mt-4 mb-4">
        <h1 className="text-2xl font-bold text-foreground mb-1 animate-in slide-in-from-top duration-700">{t.title}</h1>
        <p className="text-xs text-muted-foreground animate-in slide-in-from-top duration-700 delay-100">{t.subtitle}</p>
        <div className="flex items-center justify-center gap-2 mt-2 animate-in slide-in-from-top duration-700 delay-200">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <p className="text-xs text-muted-foreground">{t.location} • {t.season}</p>
        </div>
      </div>

  {/* Weather Card */}
      <Card className="p-4 bg-gradient-to-br from-accent/20 to-accent/30 border-none shadow-soft animate-in slide-in-from-left duration-700 delay-300 relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{backgroundImage: 'url(/african-farm-1.jpg)'}} />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-accent-foreground">{t.weather}</h2>
            <Sun className="h-8 w-8 text-secondary animate-pulse" />
          </div>

          {/* Notifications quick panel */}
          <div className="max-w-md mx-auto">
            <NotificationsPanel />
          </div>
          <div className="space-y-2">
            <p className="text-2xl font-bold text-accent-foreground">{t.temp}</p>
            <div className="flex items-center gap-4 text-sm text-accent-foreground/90">
              <span className="flex items-center gap-1">
                <Cloud className="h-4 w-4" />
                {t.humidity}
              </span>
              <span className="flex items-center gap-1">
                <Wind className="h-4 w-4" />
                {t.wind}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-3 text-sm bg-accent-foreground/10 rounded-lg p-2 hover:bg-accent-foreground/20 transition-colors">
              <CloudRain className="h-4 w-4" />
              <span>{t.rain}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Alerts */}
      <Card className="p-4 bg-gradient-to-br from-secondary/20 to-secondary/30 border-secondary/50 shadow-soft animate-in slide-in-from-right duration-700 delay-400 relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{backgroundImage: 'url(/african-farm-2.jpg)'}} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-5 w-5 text-secondary animate-bounce" />
            <h2 className="text-lg font-semibold text-foreground">{t.alerts}</h2>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-background rounded-lg hover:bg-secondary/10 transition-colors">
              <span className="text-sm">{t.rain}</span>
              <Badge variant="secondary" className="text-xs">24h</Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Crop Health */}
      <Card className="p-4 shadow-soft animate-in slide-in-from-bottom duration-700 delay-500 relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{backgroundImage: 'url(/african-farm-3.jpg)'}} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="h-5 w-5 text-primary animate-pulse" />
            <h2 className="text-lg font-semibold text-foreground">{t.cropHealth}</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gradient-to-br from-primary/20 to-primary/30 rounded-lg border border-primary/50 hover:shadow-md transition-shadow">
              <div className="w-full h-2 bg-primary/30 rounded-full mb-2">
                <div className="w-[85%] h-full bg-primary rounded-full animate-pulse" />
              </div>
              <p className="text-xs text-muted-foreground">{t.healthy}</p>
              <p className="text-lg font-bold text-primary">85%</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-secondary/20 to-secondary/30 rounded-lg border border-secondary/50 hover:shadow-md transition-shadow">
              <div className="w-full h-2 bg-secondary/30 rounded-full mb-2">
                <div className="w-[15%] h-full bg-secondary rounded-full" />
              </div>
              <p className="text-xs text-muted-foreground">{t.attention}</p>
              <p className="text-lg font-bold text-secondary">15%</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Recommendations */}
      <Card className="p-4 shadow-soft animate-in slide-in-from-bottom duration-700 delay-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{backgroundImage: 'url(/african-farm-4.jpg)'}} />
        <div className="relative z-10">
          <h2 className="text-lg font-semibold text-foreground mb-3">{t.recommendations}</h2>
          <div className="space-y-2">
            {[t.rec1, t.rec2, t.rec3].map((rec, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 bg-gradient-to-r from-accent/20 to-accent/30 rounded-lg hover:from-accent/30 hover:to-accent/40 transition-all duration-300 hover:shadow-md"
              >
                <div className="w-2 h-2 rounded-full bg-accent mt-1.5 animate-pulse" />
                <p className="text-sm text-foreground flex-1">{rec}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
