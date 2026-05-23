import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, Globe, ShieldCheck } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setIsLoading(true);

    try {
      await loginWithGoogle();
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-muted via-background to-primary/5 flex items-center justify-center p-6">
      <div className="w-full max-w-6xl bg-white/60 backdrop-blur rounded-xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left: Logo / Hero */}
        <div className="hidden md:flex flex-col items-center justify-center p-10 bg-gradient-to-br from-green-900 via-green-700 to-emerald-500 text-white relative overflow-hidden">
          {/* Background glow effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-green-900/80 via-transparent to-emerald-400/20" />
          {/* Real AgriSen project image */}
          <div className="relative z-10 max-w-xs text-center">
            <div className="w-40 h-40 rounded-2xl overflow-hidden mx-auto mb-6 shadow-2xl ring-4 ring-green-400/40">
              <img
                src="/agrisen-logo.png"
                alt="AgriSen AI - Drone agriculture IA"
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="text-3xl font-bold mb-2 drop-shadow-lg">AgriSen AI</h1>
            <p className="text-sm opacity-90 mb-6">Intelligence agricole au service des agriculteurs africains.</p>
            <div className="mt-2 text-left space-y-3">
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
                <span className="text-green-300 text-lg">🌾</span>
                <span className="text-sm">Diagnostic IA des cultures</span>
              </div>
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
                <span className="text-blue-300 text-lg">💧</span>
                <span className="text-sm">Optimisation de l'irrigation</span>
              </div>
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
                <span className="text-yellow-300 text-lg">🤖</span>
                <span className="text-sm">Assistant AgriBot multilingue</span>
              </div>
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
                <span className="text-emerald-300 text-lg">🥜</span>
                <span className="text-sm">Recommandations d'engrais</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Form */}
        <div className="flex items-center justify-center p-8">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold">Connexion</CardTitle>
              <CardDescription>
                Connectez-vous à votre compte AgriSen
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Social buttons */}
                <div className="flex flex-col gap-3">
                  <Button
                    variant="outline"
                    className="w-full flex items-center justify-center gap-2"
                    onClick={handleGoogleLogin}
                    disabled={isLoading}
                  >
                    <Globe className="h-4 w-4" /> Continuer avec Google
                  </Button>
                  <Button variant="ghost" className="w-full flex items-center justify-center gap-2" disabled>
                    <ShieldCheck className="h-4 w-4" /> Continuer avec Facebook (Bientôt disponible)
                  </Button>
                </div>

                <div className="my-3">
                  <div className="flex items-center gap-3">
                    <Separator />
                    <span className="text-xs text-muted-foreground">ou</span>
                    <Separator />
                  </div>
                </div>
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2 relative">
                  <Label htmlFor="password">Mot de passe</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Votre mot de passe"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox />
                    <span className="text-sm">Se souvenir de moi</span>
                  </label>
                  <Link to="/forgot" className="text-sm text-primary hover:underline">
                    Mot de passe oublié ?
                  </Link>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Connexion...' : 'Se connecter'}
                </Button>
              </form>

              <div className="mt-6 text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  Pas encore de compte ?{' '}
                  <Link to="/register" className="text-primary hover:underline">
                    S'inscrire
                  </Link>
                </p>
    
                <div className="border-t pt-4">
                  <p className="text-xs text-muted-foreground mb-2">Utilisateur de test :</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEmail('test@example.com');
                      setPassword('test123');
                    }}
                    className="text-xs"
                  >
                    Remplir les champs de test
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}