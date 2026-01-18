
import React, { useState, useEffect } from 'react';
import { FramePreviewer } from './components/FramePreviewer.tsx';
import { AuthSystem } from './components/AuthSystem.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { CONTACT_INFO, GALLERY_ITEMS } from './constants.tsx';
import { authService, User, QUOTAS } from './services/authService.ts';
import { 
  ArrowRight, Phone, Facebook, Globe, ChevronDown, CheckCircle2,
  UploadCloud, Sparkles, Layout, Truck, LogOut, ShieldAlert, X, Shield, FileText, Info, Key,
  Video, Quote, Star, Crown, Zap, Check, ShieldCheck, CreditCard, LayoutDashboard, ChevronRight, MessageCircle, CheckCircle
} from 'lucide-react';

const TESTIMONIALS = [
  {
    name: "Jean-Pierre E.",
    role: "Imprimeur Professionnel",
    content: "Grâce à MNDesign, je ne perds plus de temps dans le traitement de mes images. Les fichiers sont prêts à imprimer, propres, nets et parfaitement conformes.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&h=200&auto=format&fit=crop",
    rating: 5
  },
  {
    name: "Aboubacar S.",
    role: "Photographe Professionnel",
    content: "Le système mis en place par l’entreprise MNDesign est unique en son genre. C’est un véritable tout-en-un qui respecte la qualité et la peau.",
    avatar: "https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?q=80&w=200&h=200&auto=format&fit=crop",
    rating: 5
  },
  {
    name: "Cédric M.",
    role: "Designer Graphique",
    content: "MNPRO-Image (MNDesign), c’est une dinguerie. Merci à toute l’équipe, en particulier son Directeur Général, Monsieur Nixon-3D.",
    avatar: "https://images.unsplash.com/photo-1531384441138-2736e62e0919?q=80&w=200&h=200&auto=format&fit=crop",
    rating: 5
  }
];

const App: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(authService.getCurrentSession());
  const [showAdmin, setShowAdmin] = useState(false);
  const [showSecurityCharter, setShowSecurityCharter] = useState(false);
  const [adminClickCount, setAdminClickCount] = useState(0);
  const [isAdminAuth, setIsAdminAuth] = useState(authService.isAdminAuthenticated());
  const [globalTrialActive, setGlobalTrialActive] = useState(authService.getGlobalTrialMode());

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' });
  };

  const handleLogoTrigger = () => {
    setAdminClickCount(prev => {
      const next = prev + 1;
      if (next >= 5) { setShowAdmin(true); return 0; }
      return next;
    });
  };

  const hasAccess = isAdminAuth || 
                   (currentUser?.status === 'ACTIVE') || 
                   (currentUser?.packageId === 'MN-PER-PHOTO-2K') ||
                   (globalTrialActive && currentUser?.status === 'PENDING' && currentUser.trialCredits > 0);

  const isMonthlyUser = !!currentUser?.packageId?.startsWith('MN-MONTHLY');
  const usedDownloads = currentUser?.downloadsThisCycle || 0;
  const totalQuota = (isMonthlyUser && currentUser?.packageId) ? (QUOTAS[currentUser.packageId] || 0) : 0;
  const isQuotaReached = isMonthlyUser && usedDownloads >= totalQuota;

  return (
    <div className="bg-[#050505] text-white selection:bg-amber-500/30 font-sans select-none" onContextMenu={(e) => e.preventDefault()}>
      {showAdmin && <AdminDashboard onClose={() => { setShowAdmin(false); setIsAdminAuth(authService.isAdminAuthenticated()); setGlobalTrialActive(authService.getGlobalTrialMode()); setCurrentUser(authService.getCurrentSession()); }} />}

      {/* NAVIGATION */}
      <nav className={`fixed top-0 left-0 w-full z-[100] transition-all duration-500 ${isScrolled ? 'py-4' : 'py-8'}`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className={`px-4 md:px-8 py-3.5 flex items-center justify-between rounded-full border border-white/10 ${isScrolled ? 'glass shadow-2xl' : 'bg-black/20'}`}>
            <div className="flex items-center cursor-pointer group" onClick={handleLogoTrigger}>
              <img src="https://i.ibb.co/fY1ZZ9Lf/Logo-pour-mon-site.png" alt="MNDesign Photo Logo" className="h-10 md:h-16 w-auto object-contain animate-premium-breathe" />
            </div>
            
            <div className="flex items-center gap-3 md:gap-10">
              <div className="hidden lg:flex gap-6 items-center">
                <button onClick={() => scrollToSection('gallery')} className="text-[9px] uppercase tracking-[0.2em] font-black text-neutral-400 hover:text-white transition-all">Galerie Master</button>
                <button onClick={() => scrollToSection('plans')} className="text-[9px] uppercase tracking-[0.2em] font-black text-neutral-400 hover:text-white transition-all">Forfaits</button>
                <button onClick={() => scrollToSection('testimonials')} className="text-[9px] uppercase tracking-[0.2em] font-black text-neutral-400 hover:text-white transition-all">Témoignages</button>
                <button onClick={() => scrollToSection('contact')} className="text-[9px] uppercase tracking-[0.2em] font-black text-neutral-400 hover:text-white transition-all">Contact</button>
              </div>
              
              <div className="flex items-center gap-2 md:gap-4 md:pl-4 md:border-l border-white/10">
                <button onClick={() => setShowAdmin(true)} className="p-2 md:p-2.5 bg-white/5 hover:bg-amber-500/10 text-neutral-600 hover:text-amber-500 rounded-xl transition-all">
                  <LayoutDashboard className="w-3.5 h-3.5 md:w-4 h-4" />
                </button>
                
                {currentUser ? (
                   <div className="text-right flex flex-col justify-center">
                    <p className={`text-[7px] md:text-[8px] uppercase font-black tracking-widest ${isQuotaReached ? 'text-red-500' : 'text-amber-500'}`}>{currentUser.name.split(' ')[0]}</p>
                    <p className="hidden md:block text-[7px] uppercase font-black text-neutral-600 tracking-widest">
                      {currentUser.packageId === 'MN-PER-PHOTO-2K' ? 'À l\'Acte' : `${usedDownloads}/${totalQuota}`}
                    </p>
                  </div>
                ) : (
                  <button onClick={() => scrollToSection('plans')} className="bg-gold text-black text-[8px] md:text-[9px] font-black uppercase tracking-[0.2em] px-4 md:px-7 py-2 md:py-2.5 rounded-full shadow-lg">S'inscrire</button>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO / À PROPOS */}
      <header id="about" className="min-h-screen flex items-center relative overflow-hidden pt-32">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-20 items-center relative z-10">
          <div className="space-y-8 animate-fade-up">
            <h1 className="text-4xl md:text-6xl font-serif gold-text leading-[1.15] font-bold">MNDesign — La signature professionnelle</h1>
            <p className="text-lg text-neutral-400 font-light max-w-lg leading-relaxed">Rendu Alpha Pro (Détourage sans fond), Restauration haute fidélité et tirages d'exception Ultra HD+.</p>
            <button onClick={() => scrollToSection('plans')} className="px-10 py-5 bg-gold text-black font-black uppercase tracking-[0.2em] text-[10px] flex items-center gap-4 shadow-3xl">Lancer le Moteur MNDesign <ArrowRight className="w-4 h-4" /></button>
          </div>
          <div className="aspect-[4/5] glass rounded-[3rem] overflow-hidden border border-white/10 shadow-3xl p-4 transform transition-all group-hover:scale-[1.01] duration-1000">
            <img src="https://i.ibb.co/WWt50B7Q/efdc3671143243fba300e9d9191bc177.jpg" className="w-full h-full object-cover rounded-[2rem]" alt="MNDesign Example" />
          </div>
        </div>
      </header>

      {/* GALERIE */}
      <section id="gallery" className="py-24 bg-[#050505] relative border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16 text-center space-y-4">
            <h2 className="text-4xl font-serif italic gold-text flex items-center justify-center gap-4"><ShieldCheck className="w-8 h-8 text-amber-500/50" /> Galerie Master</h2>
            <p className="text-[10px] uppercase font-black tracking-[0.6em] text-neutral-600">Protection Nixon-3D Active</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {GALLERY_ITEMS.map((item, idx) => (
              <div key={idx} className="group relative aspect-[4/5] rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl transition-all duration-700">
                <img src={item.img} alt={item.title} className="w-full h-full object-cover pointer-events-none select-none" />
                <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center opacity-40"><img src="https://i.ibb.co/MD2KKfQr/Logo-pour-mon-site.png" className="w-32 h-auto grayscale brightness-200" alt="Signature" /></div>
                <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black p-10 translate-y-6 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                  <h3 className="text-2xl font-serif italic text-white mb-2">{item.title}</h3>
                  <span className="text-[9px] uppercase font-black text-neutral-500 tracking-widest">Protocole Alpha Pro 32-bit</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TARIFS MASTER EDITION */}
      <section id="plans" className="py-24 bg-[#0A0A0A] relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-20 text-center space-y-4">
            <h2 className="text-5xl font-serif italic gold-text">Tarifs Master Edition</h2>
            <p className="text-[10px] uppercase font-black tracking-[0.5em] text-neutral-600">Choisissez votre niveau d'excellence</p>
          </div>
          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-start">
            
            {/* Forfait À l’Acte */}
            <div className="glass p-10 rounded-[3.5rem] border border-white/5 space-y-8 flex flex-col hover:border-white/20 transition-all group">
              <div className="space-y-2">
                <h3 className="text-2xl font-serif italic text-white group-hover:text-amber-500 transition-colors">À l’Acte</h3>
                <p className="text-[9px] uppercase font-black text-neutral-600 tracking-widest">Usage Ponctuel</p>
              </div>
              <p className="text-4xl font-black text-white">2 000 <span className="text-sm font-serif text-amber-500">FCFA</span> <span className="text-[10px] text-neutral-700 font-black uppercase">/ Photo</span></p>
              
              <ul className="space-y-4 pt-4">
                 <li className="flex items-center gap-3 text-xs text-neutral-400"><CheckCircle className="w-4 h-4 text-neutral-700" /> 1 Photo HD+</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-400"><CheckCircle className="w-4 h-4 text-neutral-700" /> Rendu Eden Skin Basic</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-400"><CheckCircle className="w-4 h-4 text-neutral-700" /> Détourage IA Standard</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-400"><CheckCircle className="w-4 h-4 text-neutral-700" /> Format au choix</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-400"><CheckCircle className="w-4 h-4 text-neutral-700" /> Support Standard</li>
              </ul>

              <button onClick={() => scrollToSection('console')} className="w-full py-5 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">Accéder à l'Atelier</button>
            </div>

            {/* Mensuel Basic */}
            <div className="glass p-10 rounded-[3.5rem] border border-amber-500/20 space-y-8 flex flex-col bg-amber-500/[0.02] relative transform lg:-translate-y-4 shadow-2xl scale-105 z-10">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-amber-500 text-black px-6 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-xl">Recommandé</div>
              <div className="space-y-2 text-center">
                <h3 className="text-2xl font-serif italic text-white">Mensuel Basic</h3>
                <p className="text-[9px] uppercase font-black text-amber-500 tracking-widest">Performance Master</p>
              </div>
              <p className="text-5xl font-black text-white text-center">10 000 <span className="text-sm font-serif text-amber-500">FCFA</span> <span className="text-[10px] text-neutral-600 font-black uppercase">/ Mois</span></p>
              
              <ul className="space-y-4 pt-4 border-t border-amber-500/10">
                 <li className="flex items-center gap-3 text-xs text-neutral-300 font-bold"><CheckCircle className="w-4 h-4 text-amber-500" /> 20 Photos / Mois</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-300"><CheckCircle className="w-4 h-4 text-amber-500" /> Rendu Eden Skin PRO</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-300"><CheckCircle className="w-4 h-4 text-amber-500" /> Upscale 4K Inclus</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-300"><CheckCircle className="w-4 h-4 text-amber-500" /> Détourage Haute Fidélité</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-300"><CheckCircle className="w-4 h-4 text-amber-500" /> Support Prioritaire</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-300"><CheckCircle className="w-4 h-4 text-amber-500" /> Accès Atelier 24/7</li>
              </ul>

              <button onClick={() => scrollToSection('console')} className="w-full py-5 bg-amber-500 text-black rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-amber-500/20 hover:scale-[1.02] transition-all">S'abonner Maintenant</button>
            </div>

            {/* Mensuel Premium */}
            <div className="glass p-10 rounded-[3.5rem] border border-amber-500/40 space-y-8 flex flex-col bg-amber-500/[0.04] relative group hover:border-amber-500/60 transition-all">
              <div className="space-y-2">
                <h3 className="text-2xl font-serif italic gold-text flex items-center gap-2">Mensuel Premium <Crown className="w-5 h-5" /></h3>
                <p className="text-[9px] uppercase font-black text-neutral-500 tracking-widest">Élite Signature</p>
              </div>
              <p className="text-4xl font-black text-white">20 000 <span className="text-sm font-serif text-amber-500">FCFA</span> <span className="text-[10px] text-neutral-700 font-black uppercase">/ Mois</span></p>
              
              <ul className="space-y-4 pt-4">
                 <li className="flex items-center gap-3 text-xs text-neutral-400 font-bold"><CheckCircle className="w-4 h-4 text-amber-500" /> 40 Photos / Mois</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-400 font-bold"><CheckCircle className="w-4 h-4 text-amber-500" /> Signature Master Portrait</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-400 font-bold"><CheckCircle className="w-4 h-4 text-amber-500" /> Upscale 8K Ultra HD+</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-400"><CheckCircle className="w-4 h-4 text-amber-500" /> Protocole Alpha Pro Matting</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-400"><CheckCircle className="w-4 h-4 text-amber-500" /> Support VIP Dédié</li>
                 <li className="flex items-center gap-3 text-xs text-neutral-400"><CheckCircle className="w-4 h-4 text-amber-500" /> Accès Anticipé Features</li>
              </ul>

              <button onClick={() => scrollToSection('console')} className="w-full py-6 bg-gold text-black rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-2xl hover:brightness-110 transition-all">Prendre le Pack Élite</button>
            </div>

          </div>
        </div>
      </section>

      {/* CONSOLE / ATELIER */}
      <section id="console" className="py-24 bg-black relative">
        <div className="max-w-7xl mx-auto px-6 text-center mb-12">
          <h2 className="text-4xl font-serif italic gold-text">Atelier Signature Alpha Pro</h2>
          <p className="text-[10px] uppercase font-black tracking-[0.6em] text-neutral-600 mt-4">Laboratoire de Rendu IA MNPRO</p>
        </div>
        <div className="max-w-7xl mx-auto px-6">
          {hasAccess ? <FramePreviewer /> : <AuthSystem onSuccess={(user) => { setCurrentUser(user); }} />}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-24 border-t border-white/5 bg-[#050505]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-12">
            {TESTIMONIALS.map((t, idx) => (
              <div key={idx} className="glass p-10 rounded-[2.5rem] border border-white/5 space-y-6">
                <div className="flex items-center gap-4">
                  <img src={t.avatar} className="w-12 h-12 rounded-full object-cover border border-amber-500/20" alt={t.name} />
                  <div>
                    <h4 className="text-sm font-bold text-white">{t.name}</h4>
                    <p className="text-[9px] uppercase text-amber-500 font-black tracking-widest">{t.role}</p>
                  </div>
                </div>
                <p className="text-sm text-neutral-400 font-light leading-relaxed italic">"{t.content}"</p>
                <div className="flex gap-1 text-amber-500">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-current" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER - CONTACT */}
      <footer id="contact" className="py-24 bg-[#050505] border-t border-white/5 relative">
        <div id="legal" className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid md:grid-cols-4 gap-12 text-center md:text-left mb-20">
            <div className="space-y-6">
               <img src="https://i.ibb.co/fY1ZZ9Lf/Logo-pour-mon-site.png" className="h-16 w-auto mx-auto md:mx-0" alt="Logo" />
               <p className="text-xs font-light text-neutral-500">L'excellence du rendu photo au Gabon. IA Signature Master par Nixon-3D.</p>
            </div>
            
            <div className="space-y-6">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500">Contact</h4>
               <div className="space-y-6">
                 {/* Premier Numéro */}
                 <div className="space-y-2">
                   <a href={`tel:+241${CONTACT_INFO.phone1.replace(/\s/g, '')}`} className="text-sm font-bold text-white hover:text-amber-500 transition-colors flex items-center justify-center md:justify-start gap-2">
                     <Phone className="w-3.5 h-3.5 text-amber-500" /> {CONTACT_INFO.phone1}
                   </a>
                   <a href={CONTACT_INFO.waLink1} target="_blank" className="inline-flex items-center gap-2 px-4 py-2 bg-[#25D366]/10 text-[#25D366] rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-[#25D366]/20 transition-all">
                     <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Support 1
                   </a>
                 </div>
                 {/* Second Numéro */}
                 <div className="space-y-2 pt-4 border-t border-white/5">
                   <a href={`tel:+241${CONTACT_INFO.phone2.replace(/\s/g, '')}`} className="text-sm font-bold text-white hover:text-amber-500 transition-colors flex items-center justify-center md:justify-start gap-2">
                     <Phone className="w-3.5 h-3.5 text-amber-500" /> {CONTACT_INFO.phone2}
                   </a>
                   <a href={CONTACT_INFO.waLink2} target="_blank" className="inline-flex items-center gap-2 px-4 py-2 bg-[#25D366]/10 text-[#25D366] rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-[#25D366]/20 transition-all">
                     <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Support 2
                   </a>
                 </div>
               </div>
            </div>

            <div className="space-y-6">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500">Expertise</h4>
               <ul className="text-sm font-light text-neutral-400 space-y-3">
                 <li>Rendu Alpha Pro</li>
                 <li>Eden Skin V7.8</li>
                 <li>Impression Fine Art</li>
                 <li>Restauration HD+</li>
               </ul>
            </div>

            <div className="space-y-6">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500">Réseaux & Web</h4>
               <div className="flex justify-center md:justify-start gap-4">
                  <a href="https://www.tiktok.com/@mndesign.com?_r=1&_t=ZS-935p4swvbmx" target="_blank" rel="noopener noreferrer" className="p-3 bg-white/5 hover:bg-amber-500/10 rounded-full border border-white/5 text-neutral-500 hover:text-amber-500 transition-all" title="TikTok">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                    </svg>
                  </a>
                  <a href="https://www.facebook.com/profile.php?id=61555044626138" target="_blank" rel="noopener noreferrer" className="p-3 bg-white/5 hover:bg-amber-500/10 rounded-full border border-white/5 text-neutral-500 hover:text-amber-500 transition-all" title="Facebook"><Facebook className="w-4 h-4" /></a>
                  <a href="https://mndesignagencecom.netlify.app/#/" target="_blank" rel="noopener noreferrer" className="p-3 bg-white/5 hover:bg-amber-500/10 rounded-full border border-white/5 text-neutral-500 hover:text-amber-500 transition-all" title="Site Officiel"><Globe className="w-4 h-4" /></a>
               </div>
               <div className="pt-4">
                  <p className="text-[9px] uppercase font-black text-neutral-600 tracking-widest">Email Pro</p>
                  <p className="text-xs text-white mt-1">{CONTACT_INFO.email}</p>
               </div>
            </div>
          </div>
          <div className="pt-12 border-t border-white/5 text-center">
             <p className="text-[8px] uppercase font-black tracking-[0.8em] text-neutral-700">&copy; 2025 MNDesign Photo (By Nixon-3D)</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
