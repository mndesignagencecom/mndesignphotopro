
import React, { useState, useEffect, useMemo } from 'react';
import { authService, type User } from '../services/authService.ts';
import { ShieldAlert, UserPlus, Key, Loader2, ShieldCheck, WifiOff, MessageSquare } from 'lucide-react';

// Define the missing AuthSystemProps interface
interface AuthSystemProps {
  onSuccess: (user: User) => void;
}

// Composant pour le champ de particules (50 particules par système)
const ParticleField = ({ side }: { side: 'left' | 'right' }) => {
  const particles = useMemo(() => {
    return Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      x: (Math.random() * 800 + 100) * (side === 'left' ? -1 : 1),
      y: (Math.random() - 0.5) * 1000,
      size: Math.random() * 2.5 + 0.5,
      duration: Math.random() * 6 + 5,
      delay: Math.random() * 15,
      isLogo: Math.random() > 0.92
    }));
  }, [side]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible">
      {particles.map((p) => (
        p.isLogo ? (
          <img 
            key={`shard-${p.id}`}
            src="https://i.ibb.co/fY1ZZ9Lf/Logo-pour-mon-site.png"
            className="absolute top-1/2 left-1/2 w-5 opacity-0 animate-premium-scatter animate-premium-chroma grayscale"
            style={{
              '--tw-translate-x': `${p.x}px`,
              '--tw-translate-y': `${p.y}px`,
              '--scatter-duration': `${p.duration}s`,
              '--scatter-delay': `${p.delay}s`,
            } as React.CSSProperties}
            alt=""
          />
        ) : (
          <div 
            key={`dust-${p.id}`}
            className="absolute top-1/2 left-1/2 rounded-full bg-amber-500/20 blur-[1px] animate-premium-scatter animate-premium-chroma"
            style={{
              '--tw-translate-x': `${p.x}px`,
              '--tw-translate-y': `${p.y}px`,
              '--scatter-duration': `${p.duration}s`,
              '--scatter-delay': `${p.delay}s`,
              width: `${p.size}px`,
              height: `${p.size}px`,
            } as React.CSSProperties}
          />
        )
      ))}
    </div>
  );
};

// Sous-composant pour un système orbital complet
const OrbitalSystem = ({ side }: { side: 'left' | 'right' }) => (
  <div className={`hidden lg:flex absolute ${side === 'left' ? 'left-0' : 'right-0'} top-1/2 -translate-y-1/2 w-[35%] h-full items-center justify-center pointer-events-none select-none z-0 overflow-visible`}>
    <div className="relative w-full h-[600px] flex items-center justify-center">
      <ParticleField side={side} />
      <div className="absolute w-1 h-1 bg-amber-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className={`animate-premium-orbit flex items-center justify-center ${side === 'right' ? '[animation-direction:reverse]' : ''}`}>
          <div className="relative">
            <div className="absolute inset-0 bg-amber-500/5 blur-2xl scale-125 animate-pulse"></div>
            <img 
              src="https://i.ibb.co/fY1ZZ9Lf/Logo-pour-mon-site.png" 
              alt="MNDesign Star" 
              className="w-16 h-auto object-contain animate-premium-chroma opacity-20 relative z-10 filter drop-shadow-[0_0_10px_rgba(191,149,63,0.1)]"
              style={{ 
                maskImage: 'radial-gradient(circle, black 60%, transparent 95%)', 
                WebkitMaskImage: 'radial-gradient(circle, black 60%, transparent 95%)' 
              }}
            />
          </div>
        </div>
      </div>
      <div className="absolute w-[220px] h-[220px] border border-white/[0.02] rounded-full opacity-10"></div>
    </div>
  </div>
);

export const AuthSystem: React.FC<AuthSystemProps> = ({ onSuccess }) => {
  const [view, setView] = useState<'register' | 'waiting' | 'activate'>('register');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOnline) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center space-y-6 bg-black/40 backdrop-blur-3xl rounded-[3rem] border border-white/5 mx-auto max-w-md">
        <WifiOff className="w-16 h-16 text-red-500 animate-pulse" />
        <h2 className="text-2xl font-serif italic gold-text">Connexion Interrompue</h2>
        <p className="text-neutral-500 text-sm leading-relaxed max-w-xs">
          Le moteur MNDesign nécessite une connexion active pour garantir la sécurité des traitements photo.
        </p>
      </div>
    );
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setTimeout(() => {
      try {
        const user = authService.register(name, phone);
        setCurrentUser(user);
        setView('waiting');
      } catch (err) {
        setError("Erreur lors de l'enregistrement.");
      } finally {
        setLoading(false);
      }
    }, 1500);
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setLoading(true);
    setError('');
    setTimeout(() => {
      const success = authService.activateUser(currentUser.id, code);
      if (success) {
        const updatedUser = { ...currentUser, status: 'ACTIVE' as const };
        authService.setSession(updatedUser);
        onSuccess(updatedUser);
      } else {
        setError("Code d'activation invalide ou expiré.");
      }
      setLoading(false);
    }, 1500);
  };

  const notifyAdmin = () => {
    if (currentUser) {
      window.open(authService.getAdminWhatsAppLink(currentUser.id, currentUser.name), '_blank');
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-[850px] w-full max-w-7xl mx-auto overflow-visible px-4">
      
      <OrbitalSystem side="left" />
      <OrbitalSystem side="right" />

      <div className="w-full max-w-md glass p-10 lg:p-12 rounded-[3.5rem] border border-white/5 shadow-[0_0_80px_rgba(0,0,0,0.6)] animate-fade-up animate-luxury-shimmer relative overflow-hidden z-10">
        
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-amber-500/[0.03] rounded-full blur-[100px] pointer-events-none z-0"></div>

        <div className="absolute top-0 right-0 p-6 opacity-5">
          <ShieldAlert className="w-24 h-24" />
        </div>

        {view === 'register' && (
          <form onSubmit={handleRegister} className="space-y-10 relative z-10">
            <div className="text-center space-y-3">
              <h2 className="text-4xl font-serif italic gold-text">Accès Master</h2>
              <p className="text-[10px] uppercase font-black tracking-[0.5em] text-neutral-500">Authentification Prioritaire</p>
            </div>
            
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[9px] uppercase font-black text-neutral-600 tracking-widest px-2">Identité Complète</label>
                <input 
                  required
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Votre Nom"
                  className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-sm outline-none focus:border-amber-500 transition-all text-white placeholder:text-neutral-800"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] uppercase font-black text-neutral-600 tracking-widest px-2">Numéro WhatsApp</label>
                <input 
                  required
                  type="tel" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex: 241076504446"
                  className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-sm outline-none focus:border-amber-500 transition-all text-white placeholder:text-neutral-800"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-6 bg-gold text-black font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-4 rounded-2xl shadow-3xl hover:scale-[1.03] active:scale-95 disabled:opacity-50 transition-all group overflow-hidden relative"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
              <span className="relative z-10 flex items-center gap-3">
                {loading ? <Loader2 className="animate-spin" /> : <UserPlus className="w-4 h-4" />} Générer mon ID
              </span>
            </button>
            
            <p className="text-[10px] text-center text-neutral-400 leading-relaxed italic px-4">
              L'ID Master est unique et requis pour que l'Administrateur valide votre accès prioritaire au moteur de rendu. Votre ID servira à l'administrateur pour générer votre code d'accès unique.
            </p>
          </form>
        )}

        {view === 'waiting' && currentUser && (
          <div className="space-y-10 text-center animate-fade-in relative z-10 py-4">
            <div className="w-20 h-20 bg-amber-500/10 rounded-[2.2rem] flex items-center justify-center mx-auto border border-amber-500/20 animate-subtle-float">
              <ShieldCheck className="w-10 h-10 text-amber-500" />
            </div>
            <div className="space-y-3">
              <h3 className="text-3xl font-serif italic text-white">ID Généré</h3>
              <p className="text-xs text-neutral-400 leading-relaxed px-6">
                Veuillez transmettre cet identifiant à l'Administrateur pour recevoir votre code d'activation sur WhatsApp. Votre accès sera activé dès validation.
              </p>
            </div>
            <div className="p-8 bg-black/60 border border-white/10 rounded-3xl group cursor-pointer hover:border-amber-500/40 transition-all relative overflow-hidden" onClick={() => {navigator.clipboard.writeText(currentUser.id); alert('Identifiant copié.')}}>
              <div className="absolute inset-0 bg-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <p className="text-[9px] uppercase font-black text-neutral-600 tracking-widest mb-3 relative z-10">Cliquer pour copier l'identifiant</p>
              <p className="text-3xl font-mono text-amber-500 font-bold tracking-tighter relative z-10">{currentUser.id}</p>
            </div>
            
            <div className="space-y-4">
              <button 
                onClick={notifyAdmin}
                className="w-full py-6 bg-[#25D366] text-white font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-4 rounded-2xl shadow-xl hover:scale-[1.03] transition-all"
              >
                <MessageSquare className="w-5 h-5" /> Contacter l'Administrateur
              </button>
              <button 
                onClick={() => setView('activate')}
                className="w-full py-6 border border-white/10 text-neutral-400 font-black uppercase tracking-widest text-[11px] rounded-2xl hover:text-white hover:bg-white/5 transition-all"
              >
                J'ai reçu mon Code Gold
              </button>
            </div>
          </div>
        )}

        {view === 'activate' && (
          <form onSubmit={handleActivate} className="space-y-10 relative z-10">
            <div className="text-center space-y-3">
              <h2 className="text-4xl font-serif italic gold-text">Activation</h2>
              <p className="text-[10px] uppercase font-black tracking-[0.4em] text-neutral-500">Finalisation de l'accès</p>
            </div>

            <div className="space-y-6">
               <div className="space-y-2">
                  <label className="text-[9px] uppercase font-black text-neutral-600 tracking-widest px-2">Clé d'activation unique</label>
                  <input 
                    required
                    type="text" 
                    value={code} 
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="MN-GOLD-XXXX"
                    className="w-full bg-black/60 border border-white/10 rounded-2xl p-6 text-center text-2xl font-mono tracking-[0.3em] outline-none focus:border-amber-500 transition-all uppercase text-amber-500 shadow-inner"
                  />
               </div>
               {error && <p className="text-red-500 text-[10px] font-bold text-center uppercase tracking-widest animate-pulse">{error}</p>}
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-6 bg-gold text-black font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-4 rounded-2xl shadow-3xl hover:scale-[1.03] active:scale-95 disabled:opacity-50 transition-all"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Key className="w-5 h-5" />} Débloquer l'Atelier
            </button>
            
            <button onClick={() => setView('waiting')} className="w-full text-[10px] uppercase font-black text-neutral-600 hover:text-white transition-all tracking-[0.3em]">
              Revenir à mon ID Master
            </button>
          </form>
        )}

        {/* FOOTER SOFT & ÉPURÉ */}
        <div className="mt-10 pt-8 border-t border-white/5 text-center relative z-10">
          <p className="text-[7px] uppercase font-black tracking-[0.6em] text-neutral-700">
            Powered by <span className="text-amber-500/40">MNDesign</span> (Nixon-3D)
          </p>
        </div>
      </div>
    </div>
  );
};
