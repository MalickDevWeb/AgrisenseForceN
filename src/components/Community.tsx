import { useState, useEffect, useRef } from "react";
import { Users, TrendingUp, Bell, MessageSquare, Heart } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface CommunityProps {
  language: string;
}

interface Post {
  author: string;
  location: string;
  content: string;
  time: string;
  likes: number;
  liked?: boolean;
  comments?: string[];
}

interface VoiceMessage {
  id: string;
  author: string;
  time: number;
  dataUrl: string; // base64 audio
}
const translations = {
  fr: {
    title: "Communauté",
    subtitle: "Connectez-vous avec d'autres agriculteurs",
    yield: "Rendement moyen",
    alerts: "Alertes de la région",
    recentPosts: "Publications récentes",
    members: "Membres actifs",
  },
  en: {
    title: "Community",
    subtitle: "Connect with other farmers",
    yield: "Average yield",
    alerts: "Regional alerts",
    recentPosts: "Recent posts",
    members: "Active members",
  },
  wo: {
    title: "Mbooloo",
    subtitle: "Jëf ci yeneen ñu njël bi",
    yield: "Dem bu njëk",
    alerts: "Yeneeni ci ndajem",
    recentPosts: "Dëkkuwaayu gjii",
    members: "Ñu tax mbooloo",
  },
  ff: {
    title: "Renndo",
    subtitle: "Jokko e goɗɓe golle woɓɓe",
    yield: "Mbaɗol teeŋtunde",
    alerts: "Jeertine leydi",
    recentPosts: "Postiiɓe kesi",
    members: "Keftingolɓe",
  },
};

export function Community({ language }: CommunityProps) {
  const t = translations[language as keyof typeof translations] || translations.fr;

  const initialPosts: Post[] = [
    {
      author: "Mamadou D.",
      location: "Thiès",
      content:
        "🎉 Récolte oignons: 32 tonnes/ha cette année avec goutte-à-goutte! Variété Violet de Galmi. Partage expérience si intéressé.",
      time: "il y a 2h",
      likes: 24,
      liked: false,
      comments: [],
    },
    {
      author: "Fatou S.",
      location: "Kaolack",
      content:
        "⚠️ Alerte chenilles légionnaires sur maïs secteur sud. Coopérative distribue Bt bio gratuit demain 8h. Venez nombreux!",
      time: "il y a 5h",
      likes: 18,
      liked: false,
      comments: [],
    },
    {
      author: "Ibrahim K.",
      location: "Saint-Louis",
      content:
        "💡 Formation irrigation solaire samedi prochain au centre agricole. 50 places, inscription gratuite. Qui vient?",
      time: "il y a 1j",
      likes: 31,
      liked: false,
      comments: [],
    },
    {
      author: "Awa B.",
      location: "Ziguinchor",
      content:
        "🌾 Prix riz paddy en hausse: 185 FCFA/kg cette semaine. Bon moment pour vendre stocks si séchage optimal fait.",
      time: "il y a 2j",
      likes: 15,
      liked: false,
      comments: [],
    },
  ];

  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [commentInputs, setCommentInputs] = useState<string[]>(() => initialPosts.map(() => ""));
  const [recording, setRecording] = useState(false);
  const [voiceMessages, setVoiceMessages] = useState<VoiceMessage[]>(() => {
    try {
      const raw = localStorage.getItem('agri:voiceMessages');
      return raw ? (JSON.parse(raw) as VoiceMessage[]) : [];
    } catch {
      return [];
    }
  });
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const audioRefs = useRef<Record<string, HTMLAudioElement | null>>({});

  useEffect(() => {
    localStorage.setItem('agri:voiceMessages', JSON.stringify(voiceMessages));
  }, [voiceMessages]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result as string;
          const msg: VoiceMessage = {
            id: Math.random().toString(36).slice(2, 9),
            author: 'Vous',
            time: Date.now(),
            dataUrl,
          };
          setVoiceMessages((prev) => [msg, ...prev]);
          // stop all tracks
        };
        reader.readAsDataURL(blob);
        try { stream.getTracks().forEach((t) => t.stop()); } catch {}
      };
      mr.start();
      setRecording(true);
    } catch (err) {
      console.error('Recording failed', err);
      alert('Impossible d\'accéder au micro: ' + String(err));
    }
  };

  const stopRecording = () => {
    const mr = mediaRecorderRef.current;
    if (mr && mr.state !== 'inactive') mr.stop();
    setRecording(false);
  };

  const playMessage = (id: string) => {
    const audio = audioRefs.current[id];
    if (!audio) return;
    // pause others
    Object.values(audioRefs.current).forEach((a) => {
      if (a && a !== audio) {
        a.pause();
        a.currentTime = 0;
      }
    });
    audio.play();
  };

  const deleteMessage = (id: string) => {
    setVoiceMessages((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-foreground mb-1">{t.title}</h1>
        <p className="text-sm text-muted-foreground">{t.subtitle}</p>
      </div>

      {/* Voice messages recorder */}
      <Card className="p-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <p className="font-medium">Messages vocaux de la communauté</p>
            <p className="text-xs text-muted-foreground">Enregistrez et partagez des messages vocaux rapidement</p>
          </div>
          {!recording ? (
            <button className="px-4 py-2 bg-primary text-white rounded" onClick={startRecording}>
              🎤 Enregistrer
            </button>
          ) : (
            <button className="px-4 py-2 bg-red-500 text-white rounded" onClick={stopRecording}>
              ⏹️ Arrêter
            </button>
          )}
        </div>

        {voiceMessages.length > 0 && (
          <div className="mt-4 space-y-2">
            {voiceMessages.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 bg-muted/20 p-2 rounded">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white">{m.author.charAt(0)}</div>
                  <div>
                    <div className="font-medium">{m.author}</div>
                    <div className="text-xs text-muted-foreground">{new Date(m.time).toLocaleString()}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <audio ref={(el) => (audioRefs.current[m.id] = el)} src={m.dataUrl} preload="auto" />
                  <button className="px-3 py-1 bg-green-500 text-white rounded" onClick={() => playMessage(m.id)}>▶️ Écouter</button>
                  <button className="px-3 py-1 bg-gray-200 rounded" onClick={() => deleteMessage(m.id)}>Suppr</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4 bg-primary/10 border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <p className="text-xs text-muted-foreground">{t.yield}</p>
          </div>
          <p className="text-2xl font-bold text-primary">2.8T/ha</p>
        </Card>

        <Card className="p-4 bg-secondary/10 border-secondary/20">
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-4 w-4 text-secondary" />
            <p className="text-xs text-muted-foreground">{t.members}</p>
          </div>
          <p className="text-2xl font-bold text-secondary">284</p>
        </Card>
      </div>

      {/* Regional Alerts */}
      <Card className="p-4 bg-accent/10 border-accent/20">
        <div className="flex items-center gap-2 mb-3">
          <Bell className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-semibold text-foreground">{t.alerts}</h2>
        </div>
        <div className="space-y-2">
          <div className="flex items-start gap-3 p-2 bg-background rounded-lg">
            <div className="w-2 h-2 rounded-full bg-accent mt-1.5 flex-shrink-0" />
            <p className="text-sm text-foreground">Pluies attendues dans 48h - Préparez vos cultures</p>
          </div>
        </div>
      </Card>

      {/* Recent Posts */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground mb-3">{t.recentPosts}</h2>
          <div className="flex items-center gap-2">
            <button
              className="text-sm px-3 py-1 rounded-md bg-primary/10 hover:bg-primary/20 transition-colors"
              onClick={() => {
                // Simuler aimer tous
                setPosts((prev) => prev.map((p) => ({ ...p, likes: p.likes + 1, liked: true })));
              }}
            >
              Simuler aimer tous
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {posts.map((post, index) => (
            <Card key={index} className="p-4 hover:shadow-soft transition-shadow">
              <div className="flex items-start gap-3 mb-3">
                <Avatar className="h-10 w-10 bg-gradient-primary">
                  <AvatarFallback className="text-primary-foreground font-semibold">
                    {post.author.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div>
                      <p className="font-semibold text-foreground">{post.author}</p>
                      <p className="text-xs text-muted-foreground">{post.location}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {post.time}
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground mt-2">{post.content}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-4 ml-13 text-muted-foreground mb-3">
                <button
                  className={`flex items-center gap-2 transition-colors ${post.liked ? "text-red-600" : "hover:text-primary"}`}
                  onClick={() => {
                    setPosts((prev) => {
                      const copy = [...prev];
                      const p = copy[index];
                      if (!p) return prev;
                      p.liked = !p.liked;
                      p.likes = p.liked ? p.likes + 1 : Math.max(0, p.likes - 1);
                      return copy;
                    });
                  }}
                >
                  <Heart className="h-4 w-4" />
                  <span className="text-xs">{post.likes}</span>
                </button>

                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  <span className="text-xs">{post.comments?.length || 0} commentaires</span>
                </div>
              </div>

              {/* Comments list */}
              <div className="space-y-2 ml-13">
                {post.comments && post.comments.length > 0 && (
                  <div className="space-y-1">
                    {post.comments.map((c, ci) => (
                      <div key={ci} className="text-sm text-foreground/90 p-2 bg-muted rounded-md">
                        {c}
                      </div>
                    ))}
                  </div>
                )}

                {/* Add comment input */}
                <div className="flex items-center gap-2">
                  <input
                    value={commentInputs[index]}
                    onChange={(e) =>
                      setCommentInputs((prev) => {
                        const copy = [...prev];
                        copy[index] = e.target.value;
                        return copy;
                      })
                    }
                    className="flex-1 px-3 py-2 border rounded-md text-sm"
                    placeholder="Ajouter un commentaire..."
                  />
                  <button
                    className="px-3 py-2 bg-primary text-white rounded-md text-sm"
                    onClick={() => {
                      const text = commentInputs[index]?.trim();
                      if (!text) return;
                      setPosts((prev) => {
                        const copy = [...prev];
                        copy[index] = { ...copy[index], comments: [...(copy[index].comments || []), text] };
                        return copy;
                      });
                      setCommentInputs((prev) => {
                        const copy = [...prev];
                        copy[index] = "";
                        return copy;
                      });
                    }}
                  >
                    Envoyer
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
