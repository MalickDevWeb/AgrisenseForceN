import { useState, useRef } from "react";
import { Camera, Upload, Loader2, CheckCircle2, AlertCircle, X, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Camera as CameraPro } from "react-camera-pro";
import { useEffect } from "react"; // Added useEffect import
import type { MobileNet } from "@tensorflow-models/mobilenet";

interface PlantDiagnosticProps {
  language: string;
}

const translations = {
  fr: {
    title: "Diagnostic des Plantes",
    subtitle: "Prenez une photo ou sélectionnez une image",
    takePhoto: "Prendre une photo",
    uploadImage: "Choisir une image",
    analyzing: "Analyse en cours...",
    result: "Résultat de l'analyse",
    healthy: "Plante en bonne santé",
    disease: "Maladie détectée",
    recommendations: "Recommandations",
    confidence: "Confiance",
    agriRelated: "C'est lié à l'agriculture",
    notAgri: "Ce n'est pas lié à l'agriculture",
    topPredictions: "Prédictions principales",
  },
  en: {
    title: "Plant Diagnostic",
    subtitle: "Take a photo or select an image",
    takePhoto: "Take a photo",
    uploadImage: "Choose an image",
    analyzing: "Analyzing...",
    result: "Analysis Result",
    healthy: "Healthy plant",
    disease: "Disease detected",
    recommendations: "Recommendations",
    confidence: "Confidence",
    agriRelated: "This is agriculture-related",
    notAgri: "This is not agriculture-related",
    topPredictions: "Top predictions",
  },
  wo: {
    title: "Xët Gi Mbay Yi",
    subtitle: "Rëddal foto walla tànnal benn nataal",
    takePhoto: "Rëddal foto",
    uploadImage: "Tànnal nataal",
    analyzing: "Dafay xët...",
    result: "Li ñu gis",
    healthy: "Mbay bi baax na",
    disease: "Feebar bi am",
    recommendations: "Waxtaan",
    confidence: "Gëm",
    agriRelated: "Li dafay am rakaat ci agriculture",
    notAgri: "Li du am rakaat ci agriculture",
    topPredictions: "Li gën a ëpp ci predict",
  },
  ff: {
    title: "Yiytude Golle",
    subtitle: "Ƴam natal walla suɓo natal",
    takePhoto: "Ƴam natal",
    uploadImage: "Suɓo natal",
    analyzing: "Nana yiytoo...",
    result: "Wonde yiytude",
    healthy: "Golle moƴƴii",
    disease: "Golle aayii",
    recommendations: "Tintinol",
    confidence: "Goongɗinaade",
    agriRelated: "Ko e nguurndam golle",
    notAgri: "Kono ko wonaa e nguurndam golle",
    topPredictions: "Top prediksiyoonji",
  },
};

export function PlantDiagnostic({ language }: PlantDiagnosticProps) {
  const t = translations[language as keyof typeof translations] || translations.fr;
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const cameraRef = useRef<any>(null);
  const modelRef = useRef<MobileNet | null>(null);
  const [modelLoading, setModelLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);


  const startCamera = () => {
    setCameraOpen(true);
  };

  const stopCamera = () => {
    setCameraOpen(false);
  };

  const takePhoto = () => {
    if (cameraRef.current) {
      const photo = cameraRef.current.takePhoto();
      console.log('Photo taken:', photo);
      setCapturedImage(photo);
      stopCamera();
    }
  };
  // Map MobileNet labels / keywords to agriculture-related
  const agriKeywords = [
    'plant', 'leaf', 'tree', 'vegetable', 'fruit', 'tomato', 'potato', 'maize', 'corn', 'wheat', 'rice',
    'crop', 'farm', 'tractor', 'plow', 'soil', 'garden', 'greenhouse', 'seedling', 'sapling', 'vine', 'orchard', 'hay', 'barn'
  ];

  const loadModelIfNeeded = async () => {
    if (modelRef.current) return modelRef.current;
    try {
      setModelLoading(true);
      // dynamic import so build doesn't fail if package not installed yet
      const mobilenetModule = await import('@tensorflow-models/mobilenet');
      const tf = await import('@tensorflow/tfjs');
      // Try to register / enable WebGL or WASM backends for better performance.
      // Importing backend packages is optional (may not be present), so we try gracefully.
      try {
        // try webgl backend first
        try {
          // Try to set WebGL backend if available. Avoid dynamic imports to prevent Vite resolution
          if ((tf as any).setBackend) {
            await (tf as any).setBackend('webgl');
          }
        } catch (we) {
          console.warn('Failed to set webgl backend, falling back to cpu', we);
          try {
            if ((tf as any).setBackend) await (tf as any).setBackend('cpu');
          } catch (ce) {
            console.warn('setting cpu backend failed', ce);
          }
        }
      } catch (be) {
        console.warn('Backend selection warning', be);
      }
      // ensure tf ready
      await tf.ready();
  // load a smaller MobileNet (alpha 0.50) for faster inference while staying
  // within supported multipliers for MobileNet v2 (0.50, 0.75, 1.00)
  const model = await mobilenetModule.load({ version: 2, alpha: 0.5 });
      modelRef.current = model as MobileNet;
      return modelRef.current;
    } catch (err: any) {
      console.error('Error loading model', err);
      const msg = err?.message ? String(err.message) : String(err);
      toast.error(`Erreur chargement du modèle IA: ${msg}`);
      return null;
    } finally {
      setModelLoading(false);
    }
  };

  // Preload model on mount to avoid first-run delay and warm up kernels
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const m = await loadModelIfNeeded();
        if (m && mounted) {
          // warm-up inference on a small canvas
          const warmup = document.createElement('canvas');
          warmup.width = 224;
          warmup.height = 224;
          const ctx = warmup.getContext('2d');
          if (ctx) ctx.fillRect(0, 0, 224, 224);
          try {
            await m.classify(warmup, 1);
          } catch (e) {
            // ignore warmup errors
          }
        }
      } catch (e) {
        // ignore
      }
    })();
    return () => { mounted = false; };
  }, []);

  const classifyImageElement = async (imgEl: HTMLImageElement) => {
    const model = await loadModelIfNeeded();
    if (!model) throw new Error('Model not available');
    // Draw the image to a small canvas to reduce data size and speed up inference
    const canvas = document.createElement('canvas');
    const SIZE = 224;
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context not available');
    try {
      ctx.drawImage(imgEl, 0, 0, SIZE, SIZE);
    } catch (e) {
      console.warn('drawImage failed, falling back to original element', e);
      const fallback = await model.classify(imgEl, 3);
      return fallback;
    }
    // classify from canvas with fewer top results for speed
    const predictions = await model.classify(canvas, 3);
    return predictions;
  };

  const isAgriculturePrediction = (predictions: Array<any>) => {
    // check className strings for keywords
    for (const p of predictions) {
      const label = (p.className || '').toLowerCase();
      for (const kw of agriKeywords) {
        if (label.includes(kw)) return true;
      }
    }
    return false;
  };

  const handleAnalysis = async (type: 'camera' | 'upload', imageBlob?: Blob) => {
    setAnalyzing(true);
    setResult(null);

    try {
      // prepare an image element from blob or capturedImage
      let dataUrl: string | null = null;
      if (imageBlob) {
        dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(imageBlob);
        });
        setCapturedImage(dataUrl);
      } else if (capturedImage) {
        dataUrl = capturedImage;
      } else {
        toast.error('Aucune image fournie pour l\'analyse');
        setAnalyzing(false);
        return;
      }

      // create image element and wait load
      const img = new Image();
      img.src = dataUrl;
      await new Promise((res, rej) => {
        img.onload = () => res(true);
        img.onerror = (e) => rej(e);
      });

      let predictions: Array<any> | null = null;
      try {
        predictions = await classifyImageElement(img);
      } catch (classErr) {
        console.error('Model classify failed, falling back to lightweight heuristic', classErr);
        // Fallback heuristic: check amount of green in the image
        const greenScore = await (async function computeGreenScore(imageEl: HTMLImageElement) {
          const c = document.createElement('canvas');
          const SIZE = 128;
          c.width = SIZE;
          c.height = SIZE;
          const ctx = c.getContext('2d');
          if (!ctx) return 0;
          ctx.drawImage(imageEl, 0, 0, SIZE, SIZE);
          const data = ctx.getImageData(0, 0, SIZE, SIZE).data;
          let greenPixels = 0;
          const total = SIZE * SIZE;
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            // simple green detection: green significantly higher than red and blue
            if (g > 80 && g > r + 20 && g > b + 20) greenPixels++;
          }
          return (greenPixels / total) * 100; // percent
        })(img);

        const agriFallback = greenScore > 3; // if >3% green pixels, consider agriculture-related
        setResult({
          agriculture: agriFallback,
          topLabels: [{ className: `heuristic: green ${greenScore.toFixed(1)}%`, probability: greenScore / 100 }],
          confidence: Math.round(Math.min(99, greenScore)),
        });
        toast.success('Analyse terminée (fallback heuristique)');
        setAnalyzing(false);
        return;
      }

      const agri = isAgriculturePrediction(predictions || []);

      const top = (predictions && predictions[0]) || null;
      setResult({
        agriculture: agri,
        topLabels: predictions,
        confidence: Math.round((top?.probability || 0) * 100),
      });

      toast.success('Analyse terminée (locale)');
    } catch (err) {
      console.error('Analyse error', err);
      toast.error('Erreur durant l\'analyse IA');
    } finally {
      setAnalyzing(false);
    }
  };

  const onFileSelected = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target?.files?.[0];
    if (!file) return;
    handleAnalysis('upload', file);
  };

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mt-4 mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-senegal rounded-full mb-4 shadow-[0_0_20px_rgba(22,101,52,0.4)] relative">
          <div className="absolute inset-1 bg-[#fdfbf7] dark:bg-[#0a1a12] rounded-full flex items-center justify-center">
            <Camera className="h-8 w-8 text-primary" />
          </div>
        </div>
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-senegal mb-2">{t.title}</h1>
        <p className="text-sm font-medium text-muted-foreground">{t.subtitle}</p>
      </div>

      {/* Camera Interface */}
      {cameraOpen && (
        <Card className="glass-card p-6 mb-6">
          <div className="relative rounded-2xl overflow-hidden shadow-2xl ring-4 ring-primary/20">
            <CameraPro
              ref={cameraRef}
              aspectRatio={16 / 9}
              facingMode="environment"
              errorMessages={{
                noCameraAccessible: "Aucune caméra accessible",
                permissionDenied: "Permission refusée",
                switchCamera: "Impossible de changer de caméra",
                canvas: "Erreur canvas"
              }}
            />
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/60 via-transparent to-black/20" />
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 border border-white/10">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Caméra active
            </div>
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-4 w-full px-6 justify-center">
              <Button
                onClick={takePhoto}
                className="bg-primary hover:bg-primary-light text-white shadow-[0_0_20px_rgba(22,101,52,0.5)] transition-all duration-300 rounded-full px-8 py-6 text-lg font-bold flex-1 max-w-[200px]"
              >
                <Camera className="h-6 w-6 mr-2" />
                Capturer
              </Button>
              <Button
                onClick={stopCamera}
                variant="outline"
                className="bg-black/50 backdrop-blur-md text-white border-white/20 hover:bg-black/70 hover:text-white shadow-lg transition-all duration-300 rounded-full px-8 py-6 text-lg font-bold flex-1 max-w-[200px]"
              >
                <X className="h-6 w-6 mr-2" />
                Annuler
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Captured Image Preview */}
      {capturedImage && !analyzing && !result && (
        <Card className="glass-card p-6 mb-6 mx-auto">
          <div className="text-center space-y-6">
            <div>
              <h3 className="text-2xl font-black text-foreground mb-1">Image prête !</h3>
              <p className="text-sm font-medium text-muted-foreground">Notre IA va analyser cette culture</p>
            </div>
            <div className="relative max-w-sm mx-auto">
              <img
                src={capturedImage}
                alt="Image capturée"
                className="w-full rounded-2xl shadow-xl ring-4 ring-primary/20 object-cover aspect-[4/3]"
              />
              <div className="absolute -top-3 -right-3 bg-secondary text-secondary-foreground rounded-full p-2 shadow-lg animate-bounce">
                <CheckCircle2 className="h-6 w-6" />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
              <Button
                onClick={() => {
                  fetch(capturedImage)
                    .then(res => res.blob())
                    .then(blob => handleAnalysis('camera', blob))
                    .catch(error => {
                      toast.error("Erreur d'analyse");
                    });
                }}
                className="bg-gradient-senegal text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 px-8 py-6 rounded-full font-bold text-lg"
              >
                <CheckCircle2 className="h-6 w-6 mr-2" />
                Lancer l'analyse IA
              </Button>
              <Button
                onClick={() => setCapturedImage(null)}
                variant="outline"
                className="bg-white/50 dark:bg-black/50 backdrop-blur-md border-2 border-foreground/10 hover:bg-foreground/5 shadow-sm transition-all duration-300 px-8 py-6 rounded-full font-bold text-lg"
              >
                <X className="h-6 w-6 mr-2" />
                Recommencer
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Action Buttons */}
      {!analyzing && !result && !cameraOpen && !capturedImage && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <Card className="glass-card p-8 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(22,101,52,0.2)] transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-primary/50 group" onClick={startCamera}>
            <div className="text-center space-y-6">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-primary to-primary-light rounded-[2rem] shadow-[0_10px_20px_rgba(22,101,52,0.3)] group-hover:-translate-y-2 transition-transform duration-300 rotate-3 group-hover:rotate-0">
                <Camera className="h-12 w-12 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-foreground mb-2">{t.takePhoto}</h3>
                <p className="text-sm font-medium text-muted-foreground">Scannez directement votre plante sur le champ avec votre caméra</p>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-8 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(245,158,11,0.2)] transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-secondary/50 group" onClick={() => fileInputRef.current?.click()}>
            <div className="text-center space-y-6">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-secondary to-yellow-600 rounded-[2rem] shadow-[0_10px_20px_rgba(245,158,11,0.3)] group-hover:-translate-y-2 transition-transform duration-300 -rotate-3 group-hover:rotate-0">
                <Upload className="h-12 w-12 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-foreground mb-2">{t.uploadImage}</h3>
                <p className="text-sm font-medium text-muted-foreground">Importez une photo déjà prise depuis la galerie de votre téléphone</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* hidden file input for uploads */}
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileSelected} />

      {/* Analyzing State */}
      {analyzing && (
        <Card className="glass-card p-10 max-w-md mx-auto">
          <div className="flex flex-col items-center justify-center gap-8">
            <div className="relative">
              <div className="w-32 h-32 bg-gradient-senegal rounded-[2.5rem] flex items-center justify-center shadow-[0_0_40px_rgba(22,101,52,0.4)] rotate-45 animate-pulse">
                <div className="w-28 h-28 bg-[#fdfbf7] dark:bg-[#0a1a12] rounded-[2rem] flex items-center justify-center">
                  <Loader2 className="h-12 w-12 text-primary animate-spin -rotate-45" />
                </div>
              </div>
            </div>
            <div className="text-center space-y-3">
              <p className="text-2xl font-black text-foreground">{t.analyzing}</p>
              <p className="text-sm font-medium text-muted-foreground">Le cerveau AgriSen examine votre culture...</p>
            </div>
            <div className="w-full space-y-2">
              <div className="w-full h-4 bg-muted rounded-full overflow-hidden shadow-inner border border-white/20">
                <div className="h-full bg-gradient-senegal animate-[pulse_1s_ease-in-out_infinite] rounded-full transition-all duration-1000" style={{ width: '75%' }} />
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6 animate-in fade-in duration-700 max-w-2xl mx-auto">
          {/* If not agriculture: show a short message and don't proceed to detailed analysis */}
          {!result.agriculture ? (
            <Card className="glass-card p-8 border-t-4 border-t-destructive">
              <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                <div className="w-20 h-20 bg-destructive/10 rounded-[2rem] flex items-center justify-center shadow-inner flex-shrink-0 rotate-12">
                  <AlertCircle className="h-10 w-10 text-destructive" />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-foreground mb-3">{t.notAgri}</h2>
                  <p className="text-sm font-medium text-muted-foreground mb-2">L'image ne semble pas être liée à l'agriculture. Exemple de prédiction principale :</p>
                  <p className="text-base font-bold bg-destructive/10 text-destructive px-4 py-2 rounded-xl inline-block">
                    {result.topLabels?.[0]?.className ?? '—'} — {(result.topLabels?.[0]?.probability * 100 || 0).toFixed(1)}%
                  </p>
                </div>
              </div>
            </Card>
          ) : (
            /* Agriculture-related: show full info */
            <Card className="glass-card p-8 border-t-4 border-t-primary relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
                <CheckCircle2 className="w-48 h-48 text-primary" />
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left mb-8 relative z-10">
                <div className="w-20 h-20 bg-gradient-senegal rounded-[2rem] flex items-center justify-center shadow-[0_0_20px_rgba(22,101,52,0.4)] flex-shrink-0 -rotate-12">
                  <CheckCircle2 className="h-10 w-10 text-white" />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-foreground mb-2">{t.agriRelated}</h2>
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <span className="text-sm font-bold text-muted-foreground">Confiance IA :</span>
                    <Badge className="bg-primary/20 text-primary hover:bg-primary/30 text-sm px-3 py-1">
                      {result.confidence}%
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="bg-white/40 dark:bg-black/20 backdrop-blur-md p-6 rounded-2xl shadow-inner border border-white/20 relative z-10">
                <p className="font-bold text-lg mb-4 flex items-center gap-2 text-foreground">
                  <ScanLine className="w-5 h-5 text-secondary" />
                  {t.topPredictions}:
                </p>
                <div className="space-y-3">
                  {result.topLabels?.map((p: any, i: number) => (
                    <div key={i} className="flex items-center justify-between bg-white/50 dark:bg-black/40 p-3 rounded-xl border border-white/10">
                      <span className="font-semibold text-foreground capitalize">{p.className}</span>
                      <span className="font-bold text-primary">{(p.probability * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}

          <div className="flex justify-center mt-8">
            <Button
              onClick={() => {
                setResult(null);
                setCapturedImage(null);
              }}
              className="bg-foreground text-background hover:bg-foreground/80 hover:scale-105 transition-all duration-300 px-8 py-6 rounded-full font-bold text-lg shadow-xl"
            >
              <X className="h-6 w-6 mr-2" />
              Nouvelle analyse
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
