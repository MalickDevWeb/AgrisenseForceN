import { Leaf, Sprout, TreePine } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface FertilizerRecommendationsProps {
  language: string;
}

const translations = {
  fr: {
    title: "Recommandations d'Engrais",
    subtitle: "Adaptées à vos cultures et votre sol",
    soilType: "Type de sol",
    sandy: "Sableux",
    growthStage: "Stade de croissance",
    flowering: "Floraison",
    recommendations: "Engrais recommandés",
    organic: "Organique",
    quantity: "Quantité",
    apply: "Appliquer",
    applied: "Engrais appliqué!",
    npk: "NPK 15-15-15",
    compost: "Compost organique",
    urea: "Urée",
  },
  en: {
    title: "Fertilizer Recommendations",
    subtitle: "Adapted to your crops and soil",
    soilType: "Soil type",
    sandy: "Sandy",
    growthStage: "Growth stage",
    flowering: "Flowering",
    recommendations: "Recommended fertilizers",
    organic: "Organic",
    quantity: "Quantity",
    apply: "Apply",
    applied: "Fertilizer applied!",
    npk: "NPK 15-15-15",
    compost: "Organic compost",
    urea: "Urea",
  },
  wo: {
    title: "Waxtaan Ci Loxo",
    subtitle: "Ñu jëfandikoo ci sa mbay ak sa suuf",
    soilType: "Suuf",
    sandy: "Sable",
    growthStage: "Yoon bu njëk",
    flowering: "Dañu dara",
    recommendations: "Loxo yi ñu wax",
    organic: "Organique",
    quantity: "Ñaari",
    apply: "Jëfandikoo",
    applied: "Loxo bi jëfandikoo!",
    npk: "NPK 15-15-15",
    compost: "Compost organique",
    urea: "Urée",
  },
  ff: {
    title: "Tintinol Toɓɓere",
    subtitle: "Huutortee e golle maa e leydi",
    soilType: "Leydi",
    sandy: "Njaaɓle",
    growthStage: "Daarol",
    flowering: "Ɓoggol",
    recommendations: "Toɓɓere tintinaa",
    organic: "Organique",
    quantity: "Limoore",
    apply: "Huutoro",
    applied: "Toɓɓere huutoraama!",
    npk: "NPK 15-15-15",
    compost: "Compost organique",
    urea: "Urée",
  },
};

export function FertilizerRecommendations({ language }: FertilizerRecommendationsProps) {
  const t = translations[language as keyof typeof translations] || translations.fr;

  const fertilizers = [
    {
      name: "NPK 15-15-15",
      icon: TreePine,
      quantity: "200 kg/ha",
      type: "Fond + couverture",
      timing: "Semis + 30 jours",
      color: "bg-primary",
      textColor: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      name: "Compost enrichi",
      icon: Leaf,
      quantity: "3-5 tonnes/ha",
      type: "Organique maturation",
      timing: "15j avant semis",
      color: "bg-green-600",
      textColor: "text-green-600",
      bgColor: "bg-green-600/10",
    },
    {
      name: "Urée (46% N)",
      icon: Sprout,
      quantity: "100 kg/ha",
      type: "Couverture azotée",
      timing: "40-50j après semis",
      color: "bg-accent",
      textColor: "text-accent",
      bgColor: "bg-accent/10",
    },
  ];

  const handleApply = (name: string) => {
    toast.success(`${name} - ${t.applied}`);
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-foreground mb-1">{t.title}</h1>
        <p className="text-sm text-muted-foreground">{t.subtitle}</p>
      </div>

      {/* Soil Info */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">{t.soilType}</p>
          <p className="text-lg font-semibold text-foreground">{t.sandy}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">{t.growthStage}</p>
          <p className="text-lg font-semibold text-foreground">{t.flowering}</p>
        </Card>
      </div>

      {/* Recommendations */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-3">{t.recommendations}</h2>
        <div className="space-y-3">
          {fertilizers.map((fertilizer, index) => {
            const Icon = fertilizer.icon;
            return (
              <Card 
                key={index} 
                className={`p-4 ${fertilizer.bgColor} border-none shadow-soft hover:shadow-medium transition-shadow`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-xl ${fertilizer.color} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className={`font-semibold ${fertilizer.textColor} mb-1`}>{fertilizer.name}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {fertilizer.type}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2 mt-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{t.quantity}</p>
                      <p className="text-lg font-bold text-foreground">{fertilizer.quantity}</p>
                    </div>
                    <Button
                      onClick={() => handleApply(fertilizer.name)}
                      size="sm"
                      className={fertilizer.color}
                    >
                      {t.apply}
                    </Button>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    ⏰ {fertilizer.timing}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Tips */}
      <Card className="p-4 bg-secondary/10 border-secondary/20">
        <h3 className="font-semibold text-foreground mb-2 text-sm">💡 Conseils d'application</h3>
        <div className="space-y-2">
          <div className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 flex-shrink-0" />
            <p className="text-xs text-foreground">
              Appliquer tôt le matin (6h-9h) ou fin après-midi (17h-19h) pour absorption optimale
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 flex-shrink-0" />
            <p className="text-xs text-foreground">
              Enfouir légèrement engrais minéraux (5cm prof.) puis arroser ou attendre pluie
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 flex-shrink-0" />
            <p className="text-xs text-foreground">
              Fractionner urée en 2 apports (50% à 30j, 50% à 50j) pour limiter pertes volatilisation
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
