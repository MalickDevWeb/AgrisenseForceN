import { useState, useRef } from "react";
import { Camera, Upload, Loader2, CheckCircle2, AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-accent/10 to-secondary/10 p-4 space-y-6">
      {/* Header */}
      <div className="text-center mb-8 pt-4">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-full mb-4 shadow-lg">
          <Camera className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">{t.title}</h1>
        <p className="text-base text-muted-foreground max-w-md mx-auto">{t.subtitle}</p>
      </div>

      {/* Camera Interface */}
      {cameraOpen && (
        <Card className="p-6 mb-6 shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
          <div className="relative rounded-xl overflow-hidden shadow-2xl">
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
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm font-medium">
                📷 Caméra active
              </div>
            </div>
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-4">
              <Button
                onClick={takePhoto}
                className="bg-white text-black hover:bg-gray-100 shadow-lg hover:shadow-xl transition-all duration-200 rounded-full px-6 py-3"
                size="lg"
              >
                <Camera className="h-6 w-6 mr-2" />
                📸 Capturer
              </Button>
              <Button
                onClick={stopCamera}
                variant="outline"
                className="bg-red-500/90 text-white border-red-400 hover:bg-red-600 shadow-lg hover:shadow-xl transition-all duration-200 rounded-full px-6 py-3"
                size="lg"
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
        <Card className="p-6 mb-6 shadow-xl border-0 bg-white/95 backdrop-blur-sm max-w-lg mx-auto">
          <div className="text-center space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-2">Photo capturée</h3>
              <p className="text-muted-foreground">Vérifiez l'image avant l'analyse</p>
            </div>
            <div className="relative">
              <img
                src={capturedImage}
                alt="Image capturée"
                className="w-full rounded-xl shadow-2xl border-4 border-white"
              />
              <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-2 shadow-lg">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
            <div className="flex gap-4 justify-center">
              <Button
                onClick={() => {
                  // Convert base64 to blob for analysis
                  fetch(capturedImage)
                    .then(res => res.blob())
                    .then(blob => handleAnalysis('camera', blob))
                    .catch(error => {
                      console.error('Error converting photo to blob:', error);
                      toast.error("Erreur lors de l'analyse de l'image");
                    });
                }}
                className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white shadow-lg hover:shadow-xl transition-all duration-200 px-8 py-3 rounded-full"
              >
                <CheckCircle2 className="h-5 w-5 mr-2" />
                Analyser l'image
              </Button>
              <Button
                onClick={() => setCapturedImage(null)}
                variant="outline"
                className="border-2 border-gray-300 hover:border-gray-400 shadow-lg hover:shadow-xl transition-all duration-200 px-8 py-3 rounded-full"
              >
                <X className="h-5 w-5 mr-2" />
                Reprendre
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Action Buttons */}
      {!analyzing && !result && !cameraOpen && !capturedImage && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <Card className="p-6 hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:border-green-300 group" onClick={startCamera}>
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-primary to-accent rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Camera className="h-10 w-10 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-1">{t.takePhoto}</h3>
                <p className="text-sm text-muted-foreground">Utilisez votre caméra pour capturer une photo en direct</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:border-blue-300 group" onClick={() => fileInputRef.current?.click()}>
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-accent to-secondary rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Upload className="h-10 w-10 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-1">{t.uploadImage}</h3>
                <p className="text-sm text-muted-foreground">Sélectionnez une image depuis votre galerie</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* hidden file input for uploads */}
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileSelected} />

      {/* Analyzing State */}
      {analyzing && (
        <Card className="p-10 shadow-2xl border-0 bg-white/95 backdrop-blur-sm max-w-md mx-auto">
          <div className="flex flex-col items-center justify-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center shadow-lg">
                <Loader2 className="h-12 w-12 text-white animate-spin" />
              </div>
              <div className="absolute -top-1 -right-1 bg-yellow-400 rounded-full p-1">
                <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="text-xl font-bold text-foreground">{t.analyzing}</p>
              <p className="text-sm text-muted-foreground">Analyse IA en cours...</p>
            </div>
            <div className="w-full space-y-2">
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden shadow-inner">
                <div className="h-full bg-gradient-to-r from-primary to-accent animate-pulse rounded-full" style={{ width: '70%' }} />
              </div>
              <p className="text-xs text-center text-muted-foreground">Étape 2/3 : Analyse des caractéristiques</p>
            </div>
          </div>
        </Card>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6 animate-in fade-in duration-700 max-w-2xl mx-auto">
          {/* If not agriculture: show a short message and don't proceed to detailed analysis */}
          {!result.agriculture ? (
            <Card className="p-6 shadow-xl border-0 bg-gradient-to-br from-destructive/20 to-destructive/30 border-destructive/50">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-destructive rounded-full flex items-center justify-center shadow-lg">
                  <AlertCircle className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">{t.notAgri}</h2>
                  <p className="text-sm text-muted-foreground mb-2">L'image ne semble pas être liée à l'agriculture. Exemple de prédiction principale :</p>
                  <p className="text-sm font-medium">{result.topLabels?.[0]?.className ?? '—'} — {(result.topLabels?.[0]?.probability * 100 || 0).toFixed(1)}%</p>
                </div>
              </div>
            </Card>
          ) : (
            /* Agriculture-related: show full info */
            <Card className="p-6 shadow-xl border-0 bg-gradient-to-br from-primary/20 to-primary/30 border-primary/50">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg">
                  <CheckCircle2 className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">{t.agriRelated}</h2>
                  <p className="text-sm text-muted-foreground">Confiance: {result.confidence}%</p>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-inner">
                <p className="font-medium mb-2">{t.topPredictions}:</p>
                <ul className="list-disc pl-5 space-y-1">
                  {result.topLabels?.map((p: any, i: number) => (
                    <li key={i}>{p.className} — {(p.probability * 100).toFixed(1)}%</li>
                  ))}
                </ul>
              </div>
            </Card>
          )}

          <div className="flex gap-4 justify-center">
            <Button
              onClick={() => {
                setResult(null);
                setCapturedImage(null);
              }}
              className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white shadow-lg hover:shadow-xl transition-all duration-200 px-8 py-3 rounded-full"
              variant="outline"
            >
              <X className="h-5 w-5 mr-2" />
              Nouvelle analyse
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
