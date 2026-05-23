import { useState } from "react";
import { Send, Mic, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

interface AgriBotProps {
  language: string;
}

const translations = {
  fr: {
    title: "AgriBot",
    subtitle: "Votre assistant agricole intelligent",
    placeholder: "Posez votre question...",
    listening: "En écoute...",
    greeting: "Bonjour! Je suis AgriBot. Comment puis-je vous aider avec vos cultures aujourd'hui?",
  },
  en: {
    title: "AgriBot",
    subtitle: "Your smart farming assistant",
    placeholder: "Ask your question...",
    listening: "Listening...",
    greeting: "Hello! I'm AgriBot. How can I help you with your crops today?",
  },
  wo: {
    title: "AgriBot",
    subtitle: "Sa ñu tool CI agriculture",
    placeholder: "Laaj sa lakk...",
    listening: "Dafay deglu...",
    greeting: "Salaam! Man ngi AgriBot. Naka mënuma lay jàpp ci sa mbay bi tay?",
  },
  ff: {
    title: "AgriBot",
    subtitle: "Ballal maa e golle galle",
    placeholder: "Naamno ɗaɓɓere maa...",
    listening: "Nana heɗii...",
    greeting: "Jam! Mi AgriBot. Ko mi waawi wallude ma e golle maa hannde?",
  },
};

const mockResponses = {
  fr: [
    "🌾 Pour le mil et sorgho au Sahel: semis optimal entre juin-juillet avec première pluie utile (>20mm). Densité recommandée: 15 000 plants/ha.",
    "🥜 L'arachide préfère sols sablo-limoneux bien drainés. Semez après hivernage démarré, espacement 40x15cm. Variété Fleur 11 résiste mieux sécheresse.",
    "💧 Irrigation goutte-à-goutte économise 60% d'eau vs aspersion. Investissement rentable dès 0,5ha maraîchage. Kits disponibles SODAGRI.",
    "🌿 Rotation arachide-mil enrichit naturellement sol en azote. Évitez monoculture, elle épuise terre et favorise ravageurs.",
    "⚠️ Chenilles légionnaires: traiter bio avec Bt (Bacillus thuringiensis) ou neem. Application tôt matin ou soir pour efficacité.",
    "🌱 Compost maison: 1 part résidus verts + 2 parts paille/feuilles sèches. Retourner chaque semaine, prêt en 2-3 mois.",
    "📊 Analyse sol gratuite dans centres agricoles régionaux. Connaître pH et nutriments optimise fertilisation et rendements.",
    "🐛 Mouches blanches (vecteur virus manioc): pulvérisation savon noir 30g/L + huile neem. Traiter dessous feuilles 2x/semaine.",
  ],
  en: [
    "🌾 For Sahel millet and sorghum: optimal sowing June-July with first useful rain (>20mm). Recommended density: 15,000 plants/ha.",
    "🥜 Peanuts prefer well-drained sandy-loam soils. Sow after rainy season starts, spacing 40x15cm. Fleur 11 variety more drought-resistant.",
    "💧 Drip irrigation saves 60% water vs sprinkler. Profitable investment from 0.5ha market gardening. Kits available at SODAGRI.",
    "🌿 Peanut-millet rotation naturally enriches soil with nitrogen. Avoid monoculture - depletes soil and increases pests.",
    "⚠️ Fall armyworm: bio treatment with Bt (Bacillus thuringiensis) or neem. Apply early morning or evening for effectiveness.",
    "🌱 Homemade compost: 1 part green residues + 2 parts straw/dry leaves. Turn weekly, ready in 2-3 months.",
    "📊 Free soil analysis at regional agricultural centers. Knowing pH and nutrients optimizes fertilization and yields.",
    "🐛 Whiteflies (cassava virus vector): spray black soap 30g/L + neem oil. Treat leaf undersides 2x/week.",
  ],
  wo: [
    "🌾 Soow ak gerte ci Sahel: wutal bu baax ci juin-juillet ak taw bu njëkk (>20mm). Limu plants: 15,000/ha.",
    "🥜 Tigideg bu nekk bees dafa bëgg suuf bu melni te am ndox. Wutal ci jamano taw, seet 40x15cm. Fleer 11 gën a def.",
    "💧 Ndoxalin goutte-à-goutte gën na 60% ndox. Jëfandikoo bu baax tegu 0,5ha. Kit nekk ci SODAGRI.",
    "🌿 Wutal tigideg-soow mën na yóbbu suuf ak azote. Wutalal benn xët rekk mën na ragal suuf.",
    "⚠️ Ñool yi: jëfandikoo Bt walla neem. Jëfandikoo suba walla ngoon.",
    "🌱 Compost ci kër: 1 xët vert + 2 xët sëcc. Wañi ayu-juróom ñaar, mungi ànd.",
    "📊 Xët suuf bi amul fakk ci centre agricole. Xamal pH ak loxo mën na yobbu.",
    "🐛 Ñeneen kër: jëfandikoo savon noir 30g/L ak neem. Jëfandikoo ñaari yoon ci ayu-juróom.",
  ],
  ff: [
    "🌾 Gawri e mburu e Sahel: ɗooftaade moƴƴo juin-juillet e ndiyam gadano (>20mm). Limoore: 15,000 plants/ha.",
    "🥜 Tiggide ena welii leydi ɓaleendi e ndiyam moƴƴo. Ɗooftu kaalis duumol njippiima, seŋtude 40x15cm. Fleer 11 ɓuri daɗndude.",
    "💧 Ndiyam goutte-à-goutte reen 60% ndiyam. Wuurtooji moƴƴo tuggi 0,5ha. Kit heɓii e SODAGRI.",
    "🌿 Ɗooftaade tiggide-gawri ɓeyda leydi e azote. Golle keeriiɗo foti leydi.",
    "⚠️ Ɓerɗe: huutoro Bt walla neem. Huutoro subaka walla kiilal.",
    "🌱 Compost e galle: 1 ceŋe gure + 2 ceŋe feccere. Ruttude yontere kala, hiiri e lewru ɗiɗi-tati.",
    "📊 Yiytude leydi alaa saarɗe e kitaale golle. Anndude pH e toɓɓere waawi ɓeydude.",
    "🐛 Leɓɓi ɗiɗi: huutoro savon noir 30g/L e neem. Huutoro les feccere ɗiɗi yontere e yontere.",
  ],
};

export function AgriBot({ language }: AgriBotProps) {
  const t = translations[language as keyof typeof translations] || translations.fr;
  const [messages, setMessages] = useState<Array<{ text: string; isBot: boolean }>>([
    { text: t.greeting, isBot: true },
  ]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);

  const handleSend = () => {
    if (!input.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { text: input, isBot: false }]);
    setInput("");

    // Simulate bot response with language-specific advice
    setTimeout(() => {
      const responses = mockResponses[language as keyof typeof mockResponses] || mockResponses.fr;
      const response = responses[Math.floor(Math.random() * responses.length)];
      setMessages(prev => [...prev, { text: response, isBot: true }]);
    }, 1000);
  };

  const handleVoice = () => {
    setIsListening(true);
    toast.info(t.listening);
    
    setTimeout(() => {
      setIsListening(false);
      toast.success("Message enregistré!");
    }, 2000);
  };

  return (
    <div className="h-full flex flex-col p-4">
      {/* Header */}
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-xl ring-2 ring-primary/40 flex-shrink-0">
            <img src="/agrisen-logo.png" alt="AgriBot" className="w-full h-full object-cover" />
          </div>
          <div className="text-left">
            <h1 className="text-xl font-bold text-foreground">{t.title}</h1>
            <p className="text-xs text-muted-foreground">{t.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 mb-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.isBot ? 'justify-start' : 'justify-end'} animate-in slide-in-from-bottom-2`}
          >
            <Card
              className={`p-3 max-w-[80%] ${
                message.isBot
                  ? 'bg-primary/10 border-primary/20'
                  : 'bg-gradient-primary text-primary-foreground border-none'
              }`}
            >
              <p className="text-sm">{message.text}</p>
            </Card>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder={t.placeholder}
          className="flex-1"
        />
        <Button
          onClick={handleVoice}
          size="icon"
          variant={isListening ? "default" : "outline"}
          className={isListening ? "bg-secondary" : ""}
        >
          <Mic className={`h-4 w-4 ${isListening ? 'animate-pulse' : ''}`} />
        </Button>
        <Button onClick={handleSend} size="icon" className="bg-gradient-primary">
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
