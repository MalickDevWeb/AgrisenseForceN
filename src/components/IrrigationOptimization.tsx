import { useState, useEffect } from "react";
import { Droplets, Calendar, TrendingDown, TrendingUp, Bell, Clock, RefreshCw, Sun } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import MapEmbed from '@/components/MapEmbed';

interface IrrigationOptimizationProps {
  language: string;
}

const translations = {
  fr: {
    title: "Optimisation de l'Irrigation",
    subtitle: "Recommandations basées sur vos cultures",
    today: "Aujourd'hui",
    tomorrow: "Demain",
    nextDays: "Prochains jours",
    waterNow: "Arroser maintenant",
    noWater: "Pas d'arrosage",
    lightWater: "Arrosage léger",
    normalWater: "Arrosage normal",
    heavyWater: "Arrosage important",
    wateringSaved: "Eau économisée",
    schedule: "Programmer l'arrosage",
    scheduled: "Arrosage programmé!",
  },
  en: {
    title: "Irrigation Optimization",
    subtitle: "Recommendations based on your crops",
    today: "Today",
    tomorrow: "Tomorrow",
    nextDays: "Next days",
    waterNow: "Water now",
    noWater: "No watering",
    lightWater: "Light watering",
    normalWater: "Normal watering",
    heavyWater: "Heavy watering",
    wateringSaved: "Water saved",
    schedule: "Schedule watering",
    scheduled: "Watering scheduled!",
  },
  wo: {
    title: "Yobbu Ndoxalin",
    subtitle: "Waxtaan ci sa mbay",
    today: "Tay",
    tomorrow: "Suba",
    nextDays: "Ayub yeneen",
    waterNow: "Ndoxal leegi",
    noWater: "Ndoxalul",
    lightWater: "Ndox tuuti",
    normalWater: "Ndox normal",
    heavyWater: "Ndox bari",
    wateringSaved: "Ndox mu gëna",
    schedule: "Jaar ndoxalin",
    scheduled: "Ndoxalin jaaram!",
  },
  ff: {
    title: "Ɓoggol Ndiyam",
    subtitle: "Tintinol e golle maa",
    today: "Hannde",
    tomorrow: "Njaarata",
    nextDays: "Ñalnde garooji",
    waterNow: "Ndiyam jooni",
    noWater: "Alaa ndiyam",
    lightWater: "Ndiyam famɗi",
    normalWater: "Ndiyam teeŋtunde",
    heavyWater: "Ndiyam buri",
    wateringSaved: "Ndiyam reesaama",
    schedule: "Suɓtoro ndiyam",
    scheduled: "Ndiyam suɓtiraama!",
  },
};

export function IrrigationOptimization({ language }: IrrigationOptimizationProps) {
  const t = translations[language as keyof typeof translations] || translations.fr;
  const [scheduledWatering, setScheduledWatering] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [weather, setWeather] = useState<any | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [fetchingWeather, setFetchingWeather] = useState(false);
  const [metWeather, setMetWeather] = useState<any | null>(null);
  const [localTime, setLocalTime] = useState<string>(new Date().toLocaleTimeString());
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  // Simulate email notifications
  useEffect(() => {
    const checkNotifications = () => {
      const now = new Date();
      const today = now.toDateString();

      // Check for scheduled watering today
      scheduledWatering.forEach(watering => {
        if (watering.date.toDateString() === today && watering.notified === false) {
          // Simulate email notification
          const notification = {
            id: Date.now(),
            type: 'email',
            title: 'Rappel d\'arrosage',
            message: `Arrosage programmé pour aujourd'hui: ${watering.amount}L pour ${watering.crop}`,
            time: new Date(),
            read: false
          };

          setNotifications(prev => [notification, ...prev]);

          // Mark as notified
          setScheduledWatering(prev =>
            prev.map(w =>
              w.id === watering.id ? { ...w, notified: true } : w
            )
          );

          // Show toast notification
          toast.success(`📧 Email envoyé: ${notification.message}`);
        }
      });
    };

    // Check every minute
    const interval = setInterval(checkNotifications, 60000);
    checkNotifications(); // Check immediately

    return () => clearInterval(interval);
  }, [scheduledWatering]);

  // Helper: fetch weather from Open-Meteo
  const fetchWeather = async (lat?: number, lon?: number) => {
    setFetchingWeather(true);
    try {
      // Use provided coords or try browser geolocation, fallback to Thiès, Senegal
      const fallback = { latitude: 14.8, longitude: -16.95 };
  const coords = { latitude: lat ?? fallback.latitude, longitude: lon ?? fallback.longitude };

      // If no lat/lon passed, try navigator geolocation
      if (!lat || !lon) {
        if (navigator.geolocation) {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
          }).catch(() => null as any);
          if (pos) {
            coords.latitude = pos.coords.latitude;
            coords.longitude = pos.coords.longitude;
          }
        }
      }

      // save coords for map
      setCoords({ latitude: coords.latitude, longitude: coords.longitude });

      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.searchParams.set('latitude', String(coords.latitude));
      url.searchParams.set('longitude', String(coords.longitude));
      url.searchParams.set('current_weather', 'true');
      url.searchParams.set('hourly', 'temperature_2m,precipitation');
      url.searchParams.set('timezone', 'auto');

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error(`Open-Meteo error ${res.status}`);
      const data = await res.json();
  setWeather({ ...data });
      setLastUpdated(new Date().toLocaleString());
    } catch (err: any) {
      console.error('Weather fetch failed', err);
      toast && toast.error?.(`Météo introuvable: ${err.message ?? err}`);
    } finally {
      setFetchingWeather(false);
    }
  };

  // Fetch on mount
  useEffect(() => {
    fetchWeather();
    // Refresh periodically (every 15 minutes)
    const id = setInterval(() => fetchWeather(), 15 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  // Fetch MET Norway via our server proxy (adds User-Agent header)
  const fetchMet = async (lat?: number, lon?: number) => {
    try {
      const fallback = { latitude: 14.8, longitude: -16.95 };
  const coords = { latitude: lat ?? fallback.latitude, longitude: lon ?? fallback.longitude };
      // try geolocation if not provided
      if (!lat || !lon) {
        if (navigator.geolocation) {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
          }).catch(() => null as any);
          if (pos) {
            coords.latitude = pos.coords.latitude;
            coords.longitude = pos.coords.longitude;
          }
        }
      }

      // store coords for map if not set
      setCoords((c) => c ?? ({ latitude: coords.latitude, longitude: coords.longitude }));

      const resp = await fetch(`/api/weather/met?lat=${coords.latitude}&lon=${coords.longitude}`);
      if (!resp.ok) throw new Error(`MET proxy error ${resp.status}`);
      const data = await resp.json();
      setMetWeather(data);
    } catch (e) {
      console.error('MET fetch failed', e);
    }
  };

  // start MET fetching on mount and refresh every 15 min as well
  useEffect(() => {
    fetchMet();
    const id2 = setInterval(() => fetchMet(), 15 * 60 * 1000);
    return () => clearInterval(id2);
  }, []);

  // Update local time every second
  useEffect(() => {
    const tid = setInterval(() => setLocalTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(tid);
  }, []);

  // Utility: simple irrigation recommendation based on weather
  const irrigationRecommendation = (w: any) => {
    if (!w) return { text: t.noWater, reason: 'Pas de données météo' };
    const cw = w.current_weather;
    // estimate precipitation next 24h from hourly: sum precipitation for next 24 entries if present
    let precipNext24 = 0;
    try {
      if (w.hourly && w.hourly.precipitation && Array.isArray(w.hourly.precipitation)) {
        precipNext24 = w.hourly.precipitation.slice(0, 24).reduce((a: number, b: number) => a + (b || 0), 0);
      }
    } catch (e) {
      precipNext24 = 0;
    }

    // Simple rules:
    // - If precipNext24 >= 2mm => no water
    // - else if temp > 30 and precip < 2 => heavy
    // - else if temp between 25-30 => normal
    // - else light
    const temp = cw?.temperature ?? null;
    if (precipNext24 >= 2) return { text: t.noWater, reason: `Pluie prévue ${precipNext24.toFixed(1)}mm` };
    if (temp !== null) {
      if (temp > 32) return { text: t.heavyWater, reason: `Chaud ${temp}°C` };
      if (temp >= 25) return { text: t.normalWater, reason: `Temp ${temp}°C` };
      return { text: t.lightWater, reason: `Temp ${temp}°C` };
    }
    return { text: t.normalWater, reason: 'Conditions normales' };
  };

  const schedule = [
    { day: t.today, amount: 'heavy', liters: 45, icon: TrendingUp, color: 'text-accent', reason: 'Forte chaleur 35°C', date: new Date() },
    { day: t.tomorrow, amount: 'none', liters: 0, icon: TrendingDown, color: 'text-muted-foreground', reason: 'Pluie prévue 15mm', date: new Date(Date.now() + 24 * 60 * 60 * 1000) },
    { day: '2-3 jours', amount: 'light', liters: 20, icon: Droplets, color: 'text-primary', reason: 'Humidité résiduelle', date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
    { day: '4-5 jours', amount: 'normal', liters: 35, icon: Droplets, color: 'text-primary', reason: 'Reprise croissance', date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000) },
  ];

  const handleSchedule = (wateringItem?: any) => {
    const wateringDate = wateringItem ? wateringItem.date : new Date();
    const newWatering = {
      id: Date.now(),
      date: wateringDate,
      amount: wateringItem ? wateringItem.liters : 45,
      crop: 'Tomates', // Default crop
      notified: false
    };

    setScheduledWatering(prev => [...prev, newWatering]);
    toast.success(`${t.scheduled} pour ${wateringDate.toLocaleDateString()}`);
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-foreground mb-1">{t.title}</h1>
        <p className="text-sm text-muted-foreground">{t.subtitle}</p>
      </div>

      {/* Current Status */}
      <Card className="p-4 bg-gradient-sky border-none shadow-soft">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-accent-foreground">{t.today}</h2>
            <p className="text-3xl font-bold text-accent-foreground mt-1">45L</p>
            <p className="text-sm text-accent-foreground/90 mt-1">Heure locale: {localTime}</p>
          </div>
          <div className="flex items-center gap-4">
            <Droplets className="h-12 w-12 text-accent-foreground/80" />
            <button
              onClick={() => { fetchWeather(); fetchMet(); }}
              className="p-2 rounded-md bg-white/10 hover:bg-white/20"
              title="Rafraîchir la météo"
            >
              <RefreshCw className="h-5 w-5 text-accent-foreground" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <Button 
            onClick={handleSchedule}
            className="col-span-2 w-full bg-accent-foreground text-accent hover:bg-accent-foreground/90"
          >
            {t.waterNow}
          </Button>
          <div className="p-3 bg-white/10 rounded-md flex flex-col justify-center">
            <div className="text-sm">Météo (Open-Meteo)</div>
            <div className="text-xs text-muted-foreground">
              {fetchingWeather ? 'chargement...' : weather?.current_weather?.temperature ? `${weather.current_weather.temperature}°C` : '—'}
            </div>
            <div className="text-xs text-muted-foreground mt-1">Dernière MAJ: {lastUpdated ?? '—'}</div>
          </div>
        </div>

        {/* MET Norway quick info if available */}
        {metWeather && (
          <div className="p-3 bg-white/5 rounded-md">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">MET Norway (prévision)</div>
                <div className="text-xs text-muted-foreground">
                  {/* show temperature from nearest timeseries if present */}
                  {metWeather.properties?.timeseries?.[0]?.data?.instant?.details?.air_temperature
                    ? `Temp: ${metWeather.properties.timeseries[0].data.instant.details.air_temperature}°C`
                    : 'Temp: —'}
                </div>
              </div>
              <div className="text-xs text-muted-foreground">Source: api.met.no</div>
            </div>
          </div>
        )}

        {/* Map (OpenStreetMap iframe) */}
        {coords && (
          <div className="mt-3">
            <MapEmbed lat={coords.latitude} lon={coords.longitude} height="240px" />
          </div>
        )}
      </Card>

      {/* Water Saved */}
      <Card className="p-4 bg-primary/10 border-primary/20 shadow-soft">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t.wateringSaved}</p>
            <p className="text-2xl font-bold text-primary">280L</p>
            <p className="text-xs text-muted-foreground mt-1">Cette semaine</p>
          </div>
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
            <TrendingDown className="h-10 w-10 text-primary" />
          </div>
        </div>
      </Card>

      {/* Notifications */}
      {notifications.length > 0 && (
        <Card className="p-4 bg-accent/20 border-accent/50 shadow-soft">
          <div className="flex items-center gap-2 mb-3">
            <Bell className="h-5 w-5 text-accent" />
            <h3 className="font-semibold text-accent-foreground">Notifications</h3>
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 3).map((notif) => (
              <div key={notif.id} className="p-3 bg-background rounded-lg border border-accent/20">
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-accent-foreground text-sm">{notif.title}</p>
                    <p className="text-accent-foreground/80 text-xs">{notif.message}</p>
                    <p className="text-accent/70 text-xs mt-1">
                      {notif.time.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Schedule */}
      <Card className="p-4 shadow-soft">
        <h2 className="text-lg font-semibold text-foreground mb-4">{t.nextDays}</h2>
        <div className="space-y-3">
          {schedule.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-muted/70 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1">
                  <Icon className={`h-5 w-5 ${item.color} flex-shrink-0`} />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{item.day}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.liters > 0 ? `${item.liters}L/plant` : t.noWater}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {item.reason}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={item.amount === 'none' ? 'secondary' : 'default'}
                    className={
                      item.amount === 'heavy'
                        ? 'bg-accent text-accent-foreground'
                        : item.amount === 'none'
                        ? ''
                        : 'bg-primary text-primary-foreground'
                    }
                  >
                    {item.amount === 'heavy' && t.heavyWater}
                    {item.amount === 'normal' && t.normalWater}
                    {item.amount === 'light' && t.lightWater}
                    {item.amount === 'none' && t.noWater}
                  </Badge>
                  {item.liters > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSchedule(item)}
                      className="text-xs"
                    >
                      <Calendar className="h-3 w-3 mr-1" />
                      Planifier
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Scheduled Watering */}
      {scheduledWatering.length > 0 && (
        <Card className="p-4 bg-primary/20 border-primary/50 shadow-soft">
          <h3 className="font-semibold text-primary-foreground mb-3 flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Arrosages programmés
          </h3>
          <div className="space-y-2">
            {scheduledWatering.map((watering) => (
              <div key={watering.id} className="p-3 bg-background rounded-lg border border-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-primary-foreground">
                      {watering.date.toLocaleDateString()} - {watering.amount}L
                    </p>
                    <p className="text-primary-foreground/80 text-sm">Culture: {watering.crop}</p>
                  </div>
                  <Badge variant="outline" className="text-primary-foreground border-primary/50">
                    {watering.notified ? 'Notifié' : 'En attente'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Button
        onClick={() => handleSchedule()}
        variant="outline"
        className="w-full"
      >
        <Calendar className="h-4 w-4 mr-2" />
        {t.schedule}
      </Button>
    </div>
  );
}
