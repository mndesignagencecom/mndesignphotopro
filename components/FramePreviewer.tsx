import React, { useState, useRef, useEffect } from 'react';
import { PrintFormat, PredefinedFormat, SkinTone, ProcessingOptions, GrayscalePremiumSkinType, FrameStyle } from '../types.ts';
import { COLOR_PALETTE, GRADIENT_PALETTE, TEXTURE_PALETTE, PREDEFINED_FORMATS } from '../constants.tsx';
import { generateMNDesignImage } from '../services/geminiService.ts';
import { authService } from '../services/authService.ts';
import { 
  Upload, Sparkles, Loader2, X, Download, Printer, CheckCircle, ZoomIn, ZoomOut,
  Sliders, Crown, Lock, Zap, History, Focus, Scissors, Moon, AlertCircle, FileDown, 
  Palette, Layout, RefreshCcw, CreditCard, Focus as FocusIcon, Camera, User, 
  Droplets, AlertTriangle, Eraser, MousePointer2, Sparkles as SparklesIcon, ToggleLeft, ToggleRight, Star, 
  UserCheck, UserCircle, Target, Type, Sun, Wand2, Scan, Layers, Sparkles as SparklesLogo,
  CheckCircle2,
  Trash2,
  Settings2,
  Cpu,
  Hand,
  Maximize2,
  Ruler,
  Frame,
  Eye,
  Wallpaper,
  Box,
  Image as ImageIcon,
  ChevronRight,
  Maximize
} from 'lucide-react';

export const FramePreviewer: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(authService.getCurrentSession());
  const isAdmin = authService.isAdminAuthenticated();
  const activeUserId = currentUser?.id || (isAdmin ? 'ADMIN-MASTER' : null);
  
  const isExpired = !isAdmin && currentUser?.status === 'EXPIRED';
  const userPlan = currentUser?.packageId || 'MN-PER-PHOTO-2K';
  const isMonthlyPlan = !isAdmin && userPlan?.startsWith('MN-MONTHLY');

  const [image, setImage] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [currentTreatmentId, setCurrentTreatmentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingPro, setLoadingPro] = useState<'psd' | 'tif' | 'frame' | null>(null);
  
  // Staging / Visualization State
  const [isVisualizerOpen, setIsVisualizerOpen] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState<FrameStyle>(FrameStyle.LUXURY_GOLD);
  const [selectedEnv, setSelectedEnv] = useState<'wall' | 'salon' | 'luxury_room' | 'dark' | 'exhibition'>('wall');

  // Navigation / Pan-Zoom State
  const [viewScale, setViewScale] = useState(1);
  const [viewPos, setViewPos] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [isSpacePressed, setIsSpacePressed] = useState(false);

  const [bgTab, setBgTab] = useState<'solid' | 'gradient' | 'texture' | 'transparent'>('solid');
  const [selectedBg, setSelectedBg] = useState<any>(COLOR_PALETTE[0]);
  const [showPaymentActeModal, setShowPaymentActeModal] = useState(false);
  const [showQuotaExceededModal, setShowQuotaExceededModal] = useState(false);
  
  const [procOptions, setProcOptions] = useState<ProcessingOptions>({
    enhancer: true,
    restore: false,
    unblur: true,
    unblurPremium: false,
    bgRemove: false,
    upscale: true,
    upscale8k: false,
    removeBg: false,
    grayscale: false,
    grayscaleStandard: false,
    grayscalePremium: false,
    grayscalePremiumSkinType: GrayscalePremiumSkinType.METISSEE,
    grayscalePremiumIntensity: 100,
    masterPortrait: true,
    skinTone: SkinTone.AUTO,
    chocolateGlowIntensity: 70,
    magicEraser: false,
    removalPoint: null,
    removalDescription: '',
    mnproEssentiel: isMonthlyPlan || isAdmin,
    neuralTextureReconstruction: true,
    universalPremiumSkin: true,
    brightness: 60,
    dodgeBurnIntensity: 45,
    smartAlphaPro: true,
    applySignature: authService.getSignatureMode()
  });

  const [dimMode, setDimMode] = useState<'predefined' | 'custom'>('predefined');
  const [selectedPredefined, setSelectedPredefined] = useState<PredefinedFormat>(PREDEFINED_FORMATS[2]); 
  const [customW, setCustomW] = useState<string>('210');
  const [customH, setCustomH] = useState<string>('297');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sourceImageRef = useRef<HTMLImageElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const OFFICIAL_LOGO = "https://i.ibb.co/MD2KKfQr/Logo-pour-mon-site.png";

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        setIsSpacePressed(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    if (bgTab === 'solid') {
      const currentSolid = COLOR_PALETTE.find(c => c.id === selectedBg?.id);
      if (!currentSolid) setSelectedBg(COLOR_PALETTE.find(c => c.id === 'noir-absolu') || COLOR_PALETTE[0]);
    }
    if (bgTab === 'gradient') {
      const currentGrad = GRADIENT_PALETTE.find(g => g.id === selectedBg?.id);
      if (!currentGrad) setSelectedBg(GRADIENT_PALETTE[0]);
    }
    if (bgTab === 'texture') {
      const currentTex = TEXTURE_PALETTE.find(t => t.id === selectedBg?.id);
      if (!currentTex) setSelectedBg(TEXTURE_PALETTE[0]);
    }
    if (bgTab === 'transparent') {
      setSelectedBg({ id: 'alpha', value: 'TRANSPARENT', name: 'Alpha Pro' });
    }
  }, [bgTab]);

  const toggleProcOption = (key: keyof ProcessingOptions) => {
    const premiumKeys = ['unblurPremium', 'grayscalePremium', 'upscale8k', 'masterPortrait', 'magicEraser', 'neuralTextureReconstruction', 'restore', 'universalPremiumSkin', 'smartAlphaPro'];
    if (premiumKeys.includes(key) && !isMonthlyPlan && !isAdmin && userPlan !== 'MN-MONTHLY-20K') return;

    setProcOptions(prev => {
      let updates: any = { [key]: !prev[key] };
      if (key === 'grayscaleStandard' && !prev[key]) { updates.grayscalePremium = false; }
      if (key === 'grayscalePremium' && !prev[key]) { updates.grayscaleStandard = false; }
      
      if (key === 'smartAlphaPro' && !prev[key]) updates.bgRemove = false;
      if (key === 'bgRemove' && !prev[key]) updates.smartAlphaPro = false;
      return { ...prev, ...updates };
    });
  };

  const handleSourceClick = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!procOptions.magicEraser || !sourceImageRef.current) return;
    const rect = sourceImageRef.current.getBoundingClientRect();
    
    let clientX: number;
    let clientY: number;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const x = ((clientX - rect.left) / rect.width) * 1000;
    const y = ((clientY - rect.top) / rect.height) * 1000;
    setProcOptions(prev => ({ ...prev, removalPoint: { x, y } }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setImage(reader.result as string); setPreview(null); setViewPos({x:0,y:0}); setViewScale(1); };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!image || !activeUserId || isExpired) return;

    setLoading(true);
    const dims = getEffectiveDimensions();
    try {
      const isAlpha = bgTab === 'transparent' || procOptions.bgRemove || procOptions.smartAlphaPro;
      const bgValue = bgTab === 'transparent' ? 'TRANSPARENT' : (selectedBg?.gradient || selectedBg?.value || selectedBg?.name);
      
      const bgConfig = { 
        removeBg: isAlpha || bgTab !== 'solid' || (selectedBg.id !== 'noir-absolu'), 
        value: bgValue,
        isTransparent: bgTab === 'transparent',
        width_mm: dims.w,
        height_mm: dims.h
      };

      let result = await generateMNDesignImage(image, dims.ratio, bgConfig, procOptions.skinTone || SkinTone.AUTO, procOptions);
      setPreview(result);
      
      const tId = authService.addTreatmentRecord(activeUserId, procOptions, dims.ratio, `${dims.w}x${dims.h}mm`, 'SUCCESS');
      setCurrentTreatmentId(tId);

      if (currentUser?.status === 'PENDING') {
        authService.consumeTrial(currentUser.id);
        setCurrentUser(authService.getCurrentSession());
      }
    } catch (error: any) { 
      console.error(error);
      alert("Erreur de rendu IA. Veuillez vérifier votre connexion ou réessayer.");
    } finally { setLoading(false); }
  };

  const handleDownload = async (format: 'png' | 'psd' | 'tif') => {
    if (!preview || !currentTreatmentId) return;
    if (!checkDownloadAuthorization()) return;
    setLoadingPro(format === 'png' ? null : format);
    await new Promise(resolve => setTimeout(resolve, format === 'png' ? 0 : 2000));
    try {
      const response = await fetch(preview);
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `MNPRO_MASTER_600DPI_${format.toUpperCase()}_${Date.now()}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (activeUserId && format === 'png') {
        authService.trackDownload(activeUserId, currentTreatmentId);
        setCurrentUser(authService.getCurrentSession());
      }
    } catch (err) { console.error(err); } finally { setLoadingPro(null); }
  };

  const handleDownloadFramed = async () => {
    if (!preview) return;
    setLoadingPro('frame');
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = preview;
      
      await new Promise((resolve, reject) => { 
        img.onload = resolve; 
        img.onerror = reject;
      });

      const frameThickness = 80;
      canvas.width = img.width + (frameThickness * 2);
      canvas.height = img.height + (frameThickness * 2);

      const style = getFrameStyleRaw();
      ctx.fillStyle = style.backgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (selectedFrame === FrameStyle.LUXURY_GOLD) {
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#BF953F');
        gradient.addColorStop(0.2, '#FCF6BA');
        gradient.addColorStop(0.5, '#AA771C');
        gradient.addColorStop(0.8, '#FCF6BA');
        gradient.addColorStop(1, '#BF953F');
        ctx.strokeStyle = gradient;
        ctx.lineWidth = frameThickness;
        ctx.strokeRect(frameThickness/2, frameThickness/2, canvas.width - frameThickness, canvas.height - frameThickness);
      }

      ctx.shadowBlur = 40;
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.drawImage(img, frameThickness, frameThickness);
      
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.font = "bold 20px Inter";
      ctx.fillText("MNDesign Master Edition", frameThickness, canvas.height - (frameThickness / 2));

      const link = document.createElement('a');
      link.download = `MNPRO_FRAMED_${selectedFrame.toUpperCase()}_${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (e) {
      console.error("Erreur de capture cadre:", e);
      alert("Erreur lors de la génération du fichier encadré.");
    } finally {
      setLoadingPro(null);
    }
  };

  const checkDownloadAuthorization = () => {
    if (isAdmin || currentUser?.status === 'PENDING') return true;
    if (isMonthlyPlan) {
      const remaining = authService.getRemainingQuota(currentUser);
      if (remaining <= 0) { setShowQuotaExceededModal(true); return false; }
      return true;
    }
    if (currentTreatmentId && authService.isImagePaid(activeUserId, currentTreatmentId)) return true;
    setShowPaymentActeModal(true);
    return false;
  };

  const getEffectiveDimensions = () => {
    if (dimMode === 'predefined') return { w: selectedPredefined.width, h: selectedPredefined.height, ratio: selectedPredefined.ratio };
    return { w: parseFloat(customW) || 210, h: parseFloat(customH) || 297, ratio: PrintFormat.PORTRAIT };
  };

  const getFrameStyleRaw = () => {
    switch (selectedFrame) {
      case FrameStyle.LUXURY_GOLD: return { backgroundColor: '#AA771C' };
      case FrameStyle.WOOD: return { backgroundColor: '#3e2723' };
      case FrameStyle.PVC: return { backgroundColor: '#1a1a1a' };
      case FrameStyle.CLASSIC: return { backgroundColor: '#2d1b0f' };
      default: return { backgroundColor: '#FFFFFF' };
    }
  };

  const getFrameStyle = () => {
    switch (selectedFrame) {
      case FrameStyle.LUXURY_GOLD:
        return { 
          border: '32px solid transparent', 
          borderImage: 'linear-gradient(135deg, #BF953F, #FCF6BA, #AA771C, #FCF6BA, #BF953F) 32', 
          boxShadow: '0 60px 120px -20px rgba(0,0,0,0.95), inset 0 0 30px rgba(0,0,0,0.6), 0 0 2px 1px rgba(255,255,255,0.2)',
          padding: '6px',
          background: '#8A6E2F'
        };
      case FrameStyle.WOOD:
        return { 
          border: '28px solid #3e2723', 
          boxShadow: '0 40px 90px rgba(0,0,0,0.85), inset 0 0 25px rgba(0,0,0,0.6)',
          backgroundImage: 'url("https://www.transparenttextures.com/patterns/wood-pattern.png")',
          backgroundColor: '#4e342e',
          borderRadius: '4px'
        };
      case FrameStyle.PVC:
        return { 
          border: '22px solid #0a0a0a', 
          boxShadow: '0 35px 80px rgba(0,0,0,0.8)',
          backgroundColor: '#111',
          borderRadius: '4px',
          borderImage: 'linear-gradient(to bottom, #222, #000, #222) 22'
        };
      case FrameStyle.CLASSIC:
        return { 
          border: '24px solid #2d1b0f', 
          boxShadow: '0 30px 60px rgba(0,0,0,0.7), inset 0 0 20px rgba(0,0,0,0.9)',
          borderRadius: '6px'
        };
      case FrameStyle.MODERN:
        return { 
          border: '14px solid #1A1A1A', 
          boxShadow: '0 15px 40px rgba(0,0,0,0.4)',
          borderRadius: '2px'
        };
      case FrameStyle.PANEL_3D:
        return { 
          border: 'none',
          padding: '0',
          boxShadow: '0 100px 180px -30px rgba(0,0,0,1), 0 15px 30px rgba(0,0,0,0.6)',
          transform: 'perspective(1200px) rotateY(-3deg) scale(1.02)',
          borderRadius: '8px',
          overflow: 'hidden'
        };
      case FrameStyle.MINIMALIST:
        return { 
          border: '4px solid #ffffff', 
          boxShadow: '0 8px 25px rgba(0,0,0,0.25)',
          borderRadius: '2px'
        };
      default:
        return {};
    }
  };

  const getEnvBg = () => {
    switch(selectedEnv) {
      case 'wall': return 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?q=80&w=2000';
      case 'salon': return 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2000';
      case 'luxury_room': return 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=2000';
      case 'exhibition': return 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?q=80&w=2000';
      case 'dark': return '';
      default: return '';
    }
  };

  // Improved Pan & Zoom Handlers
  const handleWheel = (e: React.WheelEvent) => {
    if (!preview) return;
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setViewScale(s => Math.min(8, Math.max(0.1, s + delta)));
  };

  const startPan = (e: React.MouseEvent | React.TouchEvent) => { 
    if (!preview) return; 
    setIsPanning(true); 
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setPanStart({ x: clientX - viewPos.x, y: clientY - viewPos.y }); 
  };

  const onPan = (e: React.MouseEvent | React.TouchEvent) => { 
    if (!isPanning) return; 
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setViewPos({ x: clientX - panStart.x, y: clientY - panStart.y }); 
  };

  const endPan = () => setIsPanning(false);

  return (
    <div className="grid lg:grid-cols-12 gap-8 bg-[#0A0A0A] p-4 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden atelier-section">
      
      {/* VISUALIZER OVERLAY - FULLY ENHANCED */}
      {isVisualizerOpen && preview && (
        <div className="fixed inset-0 z-[5000] bg-black/95 backdrop-blur-3xl flex flex-col animate-fade-in overflow-hidden">
          <header className="p-6 border-b border-white/5 flex items-center justify-between bg-black/50 backdrop-blur-md relative z-50">
            <div className="flex items-center gap-4">
               <div className="p-2 bg-amber-500/10 rounded-lg">
                 <Frame className="w-6 h-6 text-amber-500" />
               </div>
               <div>
                 <h2 className="text-xl font-serif italic text-white leading-none">Mise en Situation Master Edition</h2>
                 <p className="text-[8px] uppercase font-black text-neutral-500 tracking-[0.3em] mt-1.5">Rendu Photoréaliste 3D Nixon-3D</p>
               </div>
            </div>
            <div className="flex items-center gap-4">
               <button 
                 onClick={handleDownloadFramed}
                 disabled={loadingPro === 'frame'}
                 className="group relative flex items-center gap-3 px-8 py-3 bg-amber-500 text-black font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-2xl hover:brightness-110 active:scale-95 transition-all overflow-hidden"
               >
                 <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>
                 <span className="relative z-10 flex items-center gap-2">
                   {loadingPro === 'frame' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Télécharger l'Aperçu Haute Définition
                 </span>
               </button>
               <button onClick={() => setIsVisualizerOpen(false)} className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-all text-neutral-400 hover:text-white border border-white/5">
                  <X className="w-5 h-5" />
               </button>
            </div>
          </header>
          
          <div 
            className={`flex-grow flex items-center justify-center relative p-8 lg:p-20 overflow-hidden ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
            onWheel={handleWheel}
            onMouseDown={startPan}
            onMouseMove={onPan}
            onMouseUp={endPan}
            onMouseLeave={endPan}
            onTouchStart={startPan}
            onTouchMove={onPan}
            onTouchEnd={endPan}
          >
            {/* Background Environments */}
            <div 
              className={`absolute inset-0 transition-all duration-1000 ease-in-out bg-center bg-cover ${selectedEnv === 'dark' ? 'bg-neutral-900' : 'opacity-40'}`} 
              style={{ backgroundImage: selectedEnv !== 'dark' ? `url("${getEnvBg()}")` : 'none' }}
            >
              {selectedEnv !== 'dark' && <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>}
            </div>
            
            {/* The Real 3D Framed Preview - Interactive with Pan & Zoom */}
            <div 
              className="relative z-10 transition-transform duration-150 ease-out will-change-transform" 
              style={{ 
                ...getFrameStyle(),
                transform: `translate(${viewPos.x}px, ${viewPos.y}px) scale(${viewScale}) ${selectedFrame === FrameStyle.PANEL_3D ? 'perspective(1200px) rotateY(-3deg)' : ''}`
              }}
            >
               <div className="relative group">
                 <img src={preview} className="max-h-[60vh] lg:max-h-[70vh] w-auto shadow-inner select-none pointer-events-none" alt="Preview Framed" draggable={false} />
                 {/* Glass Reflection Effect */}
                 <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 pointer-events-none group-hover:via-white/10 transition-all duration-1000"></div>
                 {/* Signature over frame (subtle) */}
                 {selectedFrame !== FrameStyle.PANEL_3D && (
                    <div className="absolute bottom-1 right-1 px-2 py-0.5 opacity-20 text-[6px] font-black text-white uppercase tracking-widest border border-white/10 rounded bg-black/20">MNPRO EDITION</div>
                 )}
               </div>
            </div>

            {/* Scale indicator for big format */}
            {selectedEnv === 'exhibition' && !isPanning && (
              <div className="absolute bottom-32 left-1/2 -translate-x-1/2 flex items-center gap-6 opacity-30 pointer-events-none animate-fade-in">
                 <div className="h-px w-24 bg-white/50"></div>
                 <span className="text-[10px] uppercase font-black text-white tracking-widest">Échelle Exposition Grands Formats</span>
                 <div className="h-px w-24 bg-white/50"></div>
              </div>
            )}

            {/* In-visualizer Controls */}
            <div className="absolute bottom-8 right-8 flex flex-col gap-2 z-[60]">
               <div className="bg-black/60 backdrop-blur-3xl p-2 rounded-2xl border border-white/5 shadow-2xl flex flex-col gap-1">
                  <button onClick={() => setViewScale(s => Math.min(8, s + 0.5))} className="p-3 hover:bg-amber-500 hover:text-black text-neutral-500 rounded-xl transition-all"><ZoomIn className="w-5 h-5" /></button>
                  <button onClick={() => setViewScale(s => Math.max(0.1, s - 0.5))} className="p-3 hover:bg-amber-500 hover:text-black text-neutral-500 rounded-xl transition-all"><ZoomOut className="w-5 h-5" /></button>
                  <button onClick={() => { setViewScale(1); setViewPos({x:0, y:0}); }} className="p-3 hover:bg-amber-500 hover:text-black text-neutral-500 rounded-xl transition-all"><RefreshCcw className="w-5 h-5" /></button>
               </div>
            </div>
          </div>

          <footer className="p-8 border-t border-white/5 bg-black/50 backdrop-blur-xl flex flex-col xl:flex-row items-center justify-center gap-12 lg:gap-24 relative z-50">
             <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-500/20 to-transparent"></div>
             
             {/* Frame Styles Selector */}
             <div className="space-y-4 text-center">
                <p className="text-[10px] font-black uppercase text-neutral-500 tracking-[0.3em] flex items-center justify-center gap-2"><Crown className="w-3 h-3" /> Sélection du Cadre Premium</p>
                <div className="flex flex-wrap justify-center gap-3">
                   {[
                     { id: FrameStyle.LUXURY_GOLD, label: 'Or Master', icon: Crown },
                     { id: FrameStyle.WOOD, label: 'Bois Noble', icon: Wallpaper },
                     { id: FrameStyle.PVC, label: 'PVC Matte', icon: Layout },
                     { id: FrameStyle.PANEL_3D, label: 'Panneau 3D', icon: Maximize },
                     { id: FrameStyle.CLASSIC, label: 'Classique', icon: Box },
                     { id: FrameStyle.MODERN, label: 'Moderne', icon: Settings2 },
                     { id: FrameStyle.MINIMALIST, label: 'Bordure Fine', icon: Scissors }
                   ].map(f => (
                     <button 
                        key={f.id} 
                        onClick={() => setSelectedFrame(f.id)} 
                        className={`group px-6 py-3.5 rounded-2xl border text-[9px] font-black uppercase tracking-widest flex items-center gap-3 transition-all ${selectedFrame === f.id ? 'bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/30 scale-105' : 'bg-white/5 border-white/5 text-neutral-500 hover:text-white hover:bg-white/10 hover:border-white/10'}`}
                     >
                        <f.icon className={`w-3.5 h-3.5 ${selectedFrame === f.id ? 'animate-pulse' : 'group-hover:scale-110 transition-transform'}`} /> 
                        {f.label}
                     </button>
                   ))}
                </div>
             </div>

             {/* Environment Selector */}
             <div className="space-y-4 text-center">
                <p className="text-[10px] font-black uppercase text-neutral-500 tracking-[0.3em] flex items-center justify-center gap-2"><Target className="w-3 h-3" /> Ambiance & Situation</p>
                <div className="flex flex-wrap justify-center gap-3">
                   {[
                     { id: 'wall', label: 'Mur Galerie', icon: Layout },
                     { id: 'salon', label: 'Salon Master', icon: UserCircle },
                     { id: 'luxury_room', label: 'Suite Royale', icon: Crown },
                     { id: 'exhibition', label: 'Exposition', icon: Maximize2 },
                     { id: 'dark', label: 'Mode Studio', icon: Moon }
                   ].map(e => (
                     <button 
                        key={e.id} 
                        onClick={() => setSelectedEnv(e.id as any)} 
                        className={`group px-6 py-3.5 rounded-2xl border text-[9px] font-black uppercase tracking-widest flex items-center gap-3 transition-all ${selectedEnv === e.id ? 'bg-white border-white text-black shadow-lg scale-105' : 'bg-white/5 border-white/5 text-neutral-500 hover:text-white hover:bg-white/10 hover:border-white/10'}`}
                     >
                        <e.icon className={`w-3.5 h-3.5 ${selectedEnv === e.id ? 'animate-pulse' : 'group-hover:scale-110 transition-transform'}`} /> 
                        {e.label}
                     </button>
                   ))}
                </div>
             </div>
          </footer>
        </div>
      )}

      {/* GAUCHE : CONTRÔLES MASTER EDITION */}
      <div className="lg:col-span-4 p-5 space-y-6 border-b lg:border-r lg:border-b-0 border-white/5 h-auto lg:h-[85vh] overflow-y-auto custom-scrollbar pt-8">
        
        {/* SECTION SOURCE & GOMME */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-black uppercase text-neutral-500 tracking-[0.3em] flex items-center gap-2"><Upload className="w-3" /> Source Studio</label>
            <button 
              onClick={() => toggleProcOption('magicEraser')}
              className={`flex items-center gap-2.5 px-4 py-2 rounded-full border transition-all shadow-md transform active:scale-95 ${procOptions.magicEraser ? 'bg-red-600 border-red-500 text-white animate-pulse' : 'bg-white/5 border-white/10 text-neutral-500 hover:text-white hover:bg-white/10'}`}
            >
              <Eraser className={`w-3 h-3 ${procOptions.magicEraser ? 'animate-bounce' : ''}`} />
              <span className="text-[8px] font-black uppercase tracking-[0.1em]">Gomme MNDesign</span>
            </button>
          </div>

          <div 
            onClick={() => !procOptions.magicEraser && fileInputRef.current?.click()} 
            className={`aspect-square max-w-[400px] mx-auto bg-white/[0.01] border-2 border-dashed border-white/5 rounded-3xl flex items-center justify-center cursor-pointer hover:border-amber-500/30 transition-all overflow-hidden relative ${procOptions.magicEraser ? 'cursor-crosshair ring-2 ring-red-600/10' : ''}`}
            onMouseDown={handleSourceClick}
            onTouchStart={handleSourceClick}
          >
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
            {!image ? (
              <div className="flex flex-col items-center gap-2 text-neutral-800 relative z-10">
                 <Upload className="w-6 h-6 opacity-20" />
                 <span className="text-[8px] font-black uppercase tracking-widest opacity-50">Importer Source</span>
              </div>
            ) : (
              <img src={image} ref={sourceImageRef} className={`w-full h-full object-cover transition-all duration-500 ${procOptions.magicEraser ? 'opacity-70 grayscale-[0.3]' : 'opacity-60'}`} alt="Source" />
            )}
          </div>
        </div>

        {/* RESTAURATION INTÉGRALE : EXPERTISE TEINT & LUMIÈRE */}
        <div className="p-5 bg-white/[0.02] border border-white/5 rounded-[2rem] space-y-6 shadow-xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12">
              <Sun className="w-20 h-20 text-amber-500" />
           </div>
           
           <div className="flex items-center gap-2 relative z-10">
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <p className="text-[9px] font-black uppercase text-neutral-500 tracking-widest">Expertise Teint & Lumière</p>
           </div>

           {/* Skin Tone Selector (Carnation) */}
           <div className="space-y-3 relative z-10">
              <p className="text-[8px] font-black uppercase text-neutral-600 tracking-widest px-1">Carnation de Peau</p>
              <div className="grid grid-cols-5 gap-1.5">
                 {[
                   { id: SkinTone.AUTO, label: 'Auto' },
                   { id: SkinTone.CLAIRE, label: 'Claire' },
                   { id: SkinTone.METISSEE, label: 'Métis' },
                   { id: SkinTone.CHOCOLAT, label: 'Choco' },
                   { id: SkinTone.FONCEE, label: 'Noir' }
                 ].map(tone => (
                   <button 
                     key={tone.id} 
                     onClick={() => setProcOptions(prev => ({ ...prev, skinTone: tone.id }))}
                     className={`py-2 rounded-xl border text-[7px] font-black uppercase tracking-tighter transition-all ${procOptions.skinTone === tone.id ? 'bg-amber-500 border-amber-500 text-black shadow-lg scale-105' : 'bg-white/5 border-white/5 text-neutral-600 hover:text-white'}`}
                   >
                     {tone.label}
                   </button>
                 ))}
              </div>
           </div>

           {/* Eden Skin / Teint Chocolat Intensity */}
           <div className="space-y-3 relative z-10 p-3 bg-amber-500/[0.03] rounded-2xl border border-amber-500/10">
              <div className="flex justify-between items-center px-1">
                 <div className="flex items-center gap-2">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <p className="text-[8px] font-black uppercase text-amber-500 tracking-widest">Teint Chocolat / Eden Skin</p>
                 </div>
                 <span className="text-[9px] font-mono text-amber-500 font-bold">{procOptions.chocolateGlowIntensity}%</span>
              </div>
              <input 
                type="range" min="0" max="100" step="1"
                value={procOptions.chocolateGlowIntensity}
                onChange={(e) => setProcOptions(prev => ({ ...prev, chocolateGlowIntensity: parseInt(e.target.value) }))}
                className="w-full h-1 bg-amber-500/10 rounded-full appearance-none accent-amber-500 cursor-pointer hover:bg-amber-500/20 transition-all"
              />
           </div>

           {/* Skin Shine (Brightness) */}
           <div className="space-y-3 relative z-10">
              <div className="flex justify-between items-center px-1">
                 <p className="text-[8px] font-black uppercase text-neutral-600 tracking-widest">Skin Shine (Éclat)</p>
                 <span className="text-[9px] font-mono text-amber-500 font-bold">{procOptions.brightness}%</span>
              </div>
              <input 
                type="range" min="0" max="100" step="5"
                value={procOptions.brightness}
                onChange={(e) => setProcOptions(prev => ({ ...prev, brightness: parseInt(e.target.value) }))}
                className="w-full h-1 bg-white/10 rounded-full appearance-none accent-amber-500 cursor-pointer hover:bg-white/20 transition-all"
              />
           </div>

           {/* Dodge & Burn Intensity */}
           <div className="space-y-3 relative z-10">
              <div className="flex justify-between items-center px-1">
                 <p className="text-[8px] font-black uppercase text-neutral-600 tracking-widest">Sculpting Pro (Dodge & Burn)</p>
                 <span className="text-[9px] font-mono text-amber-500 font-bold">{procOptions.dodgeBurnIntensity}%</span>
              </div>
              <input 
                type="range" min="0" max="100" step="5"
                value={procOptions.dodgeBurnIntensity}
                onChange={(e) => setProcOptions(prev => ({ ...prev, dodgeBurnIntensity: parseInt(e.target.value) }))}
                className="w-full h-1 bg-white/10 rounded-full appearance-none accent-amber-500 cursor-pointer hover:bg-white/20 transition-all"
              />
           </div>
        </div>

        {/* ARRIÈRE-PLAN STUDIO MASTER */}
        <div className="space-y-5 pb-4">
           <label className="text-[10px] font-black uppercase text-neutral-500 tracking-[0.3em] flex items-center gap-2"><Palette className="w-3" /> Studio Arrière-plan</label>
           
           <div className="grid grid-cols-4 gap-1 p-1 bg-black/60 border border-white/5 rounded-xl">
            {[
              { id: 'solid', label: 'Couleurs', icon: Moon },
              { id: 'gradient', label: 'Luxe', icon: Layers },
              { id: 'texture', label: 'Textures', icon: Wallpaper },
              { id: 'transparent', label: 'Alpha', icon: Scissors }
            ].map(tab => (
              <button 
                key={tab.id} 
                onClick={() => setBgTab(tab.id as any)} 
                className={`py-2 rounded-lg text-[7px] font-black uppercase tracking-tighter flex flex-col items-center justify-center gap-1 transition-all ${bgTab === tab.id ? 'bg-amber-500 text-black shadow-md' : 'text-neutral-600 hover:text-neutral-400'}`}
              >
                <tab.icon className="w-3" /> {tab.label}
              </button>
            ))}
          </div>
          
          {bgTab !== 'transparent' && (
            <div className="p-3 bg-black/20 border border-white/[0.02] rounded-2xl shadow-inner">
              <div className="grid grid-cols-6 gap-2.5 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar p-2">
                {(bgTab === 'solid' ? COLOR_PALETTE : bgTab === 'gradient' ? GRADIENT_PALETTE : TEXTURE_PALETTE).map((item: any) => (
                  <button 
                    key={item.id} 
                    onClick={() => setSelectedBg(item)} 
                    title={item.name}
                    className={`aspect-square rounded-lg border-2 transition-all duration-300 relative overflow-hidden flex items-center justify-center ${selectedBg?.id === item.id ? 'border-amber-500 scale-105 z-10 shadow-lg ring-2 ring-amber-500/10' : 'border-white/5 opacity-40 hover:opacity-80'}`} 
                    style={{ background: item.gradient || item.value || '#333' }}
                  >
                    {selectedBg?.id === item.id && <CheckCircle2 className="w-3 h-3 text-white drop-shadow-md" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* LABO SIGNATURE */}
        <div className="space-y-5">
           <label className="text-[10px] font-black uppercase text-neutral-500 tracking-[0.3em] flex items-center gap-2"><Sliders className="w-3" /> Signature MNPRO Premium</label>
           
           <div className="grid grid-cols-2 gap-2.5">
            {[
              { key: 'universalPremiumSkin', label: 'Skin Eden Pro', icon: UserCheck },
              { key: 'masterPortrait', label: 'Master Edition', icon: Camera },
              { key: 'unblurPremium', label: 'Unblur HD+ (Pro)', icon: FocusIcon },
              { key: 'neuralTextureReconstruction', label: 'Neutral Texture', icon: SparklesIcon },
              { key: 'upscale8k', label: 'Upscale 8K Ultra', icon: Zap },
              { key: 'smartAlphaPro', label: 'Détourage IA+', icon: Scan },
              { key: 'restore', label: 'Restauration HD', icon: History },
              { key: 'applySignature', label: 'Signature Master', icon: Crown },
            ].map(opt => {
              const isActive = procOptions[opt.key as keyof ProcessingOptions];
              return (
                <button 
                  key={opt.key} 
                  onClick={() => toggleProcOption(opt.key as keyof ProcessingOptions)} 
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border text-[8px] font-black uppercase tracking-widest transition-all ${isActive ? 'bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/10 scale-[1.02]' : 'bg-white/[0.03] border-white/5 text-neutral-500 hover:bg-white/[0.05] hover:border-white/10'}`}
                >
                  <opt.icon className={`w-4 h-4 ${isActive ? 'animate-pulse' : ''}`} /> 
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Noir & Blanc Studio Restauration */}
          <div className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl space-y-3">
             <div className="flex items-center gap-2 px-1">
                <Moon className="w-3 h-3 text-neutral-600" />
                <p className="text-[8px] font-black uppercase text-neutral-600 tracking-widest">Noir & Blanc Studio</p>
             </div>
             <div className="grid grid-cols-2 gap-2">
                <button onClick={() => toggleProcOption('grayscaleStandard')} className={`py-2.5 rounded-xl border text-[8px] font-black uppercase tracking-widest transition-all ${procOptions.grayscaleStandard ? 'bg-white text-black border-white shadow-md' : 'bg-transparent border-white/5 text-neutral-600 hover:text-white'}`}>Standard</button>
                <button onClick={() => toggleProcOption('grayscalePremium')} className={`py-2.5 rounded-xl border text-[8px] font-black uppercase tracking-widest transition-all ${procOptions.grayscalePremium ? 'bg-amber-500 text-black border-amber-500 shadow-lg' : 'bg-transparent border-white/5 text-neutral-600 hover:text-white'}`}>Premium</button>
             </div>
           </div>
        </div>

        {/* DIMENSIONS */}
        <div className="p-5 bg-white/[0.02] border border-white/5 rounded-[2.5rem] space-y-5">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <Maximize2 className="w-3.5 h-3.5 text-amber-500" />
                 <p className="text-[9px] font-black uppercase text-neutral-500 tracking-widest">Format Impression</p>
              </div>
              <div className="flex bg-black/40 p-0.5 rounded-lg border border-white/5">
                 <button onClick={() => setDimMode('predefined')} className={`px-3 py-1 text-[7px] font-black uppercase rounded-md transition-all ${dimMode === 'predefined' ? 'bg-amber-500 text-black' : 'text-neutral-600 hover:text-white'}`}>Standards</button>
                 <button onClick={() => setDimMode('custom')} className={`px-3 py-1 text-[7px] font-black uppercase rounded-md transition-all ${dimMode === 'custom' ? 'bg-amber-500 text-black' : 'text-neutral-600 hover:text-white'}`}>Saisie</button>
              </div>
           </div>

           {dimMode === 'predefined' ? (
             <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-2 custom-scrollbar">
               {PREDEFINED_FORMATS.map(f => (
                 <button key={f.id} onClick={() => setSelectedPredefined(f)} className={`px-3 py-3 rounded-xl border text-[8px] font-black uppercase text-left transition-all ${selectedPredefined.id === f.id ? 'bg-white text-black border-white shadow-md' : 'bg-white/[0.03] border-white/5 text-neutral-500 hover:border-white/10'}`}>
                   {f.name}
                 </button>
               ))}
             </div>
           ) : (
             <div className="grid grid-cols-2 gap-4">
                <input type="number" value={customW} onChange={(e) => setCustomW(e.target.value)} placeholder="Largeur" className="bg-black border border-white/5 rounded-xl p-3 text-xs text-amber-500" />
                <input type="number" value={customH} onChange={(e) => setCustomH(e.target.value)} placeholder="Hauteur" className="bg-black border border-white/5 rounded-xl p-3 text-xs text-amber-500" />
             </div>
           )}
        </div>

        <button 
          onClick={handleGenerate} 
          disabled={!image || loading || isExpired} 
          className="w-full py-6 bg-gold text-black font-black uppercase tracking-[0.4em] text-[11px] flex items-center justify-center gap-5 rounded-[1.5rem] shadow-2xl hover:brightness-110 active:scale-[0.98] transition-all transform-gpu border-t border-white/20"
        >
          {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <SparklesLogo className="w-5 h-5" />} Rendu MNDesign 600 DPI
        </button>
      </div>

      {/* DROITE : ZONE DE RENDU HAUTE FIDÉLITÉ */}
      <div className="lg:col-span-8 p-5 flex flex-col relative min-h-[400px] lg:min-h-[600px]">
        <div 
          className={`flex-grow rounded-[3.5rem] border border-white/5 flex items-center justify-center relative overflow-hidden bg-[#010101] shadow-[inset_0_0_120px_rgba(0,0,0,1)] ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
          onWheel={handleWheel}
          onMouseDown={startPan}
          onMouseMove={onPan}
          onMouseUp={endPan}
          onMouseLeave={endPan}
          onTouchStart={startPan}
          onTouchMove={onPan}
          onTouchEnd={endPan}
        >
          {loading ? (
            <div className="text-center space-y-10">
               <div className="relative w-40 h-40 lg:w-56 lg:h-56 mx-auto flex items-center justify-center">
                 <div className="absolute inset-0 border-[2px] border-amber-500/10 border-t-amber-500 rounded-full animate-[spin_1.5s_linear_infinite]"></div>
                 <img src={OFFICIAL_LOGO} className="w-20 lg:w-28 h-auto relative z-10 brightness-125 drop-shadow-[0_0_40px_rgba(191,149,63,0.4)] animate-premium-zoom" alt="MNDesign" />
               </div>
               <p className="text-[12px] font-black uppercase tracking-[1em] text-amber-500/80 animate-pulse">Master Laboratory...</p>
            </div>
          ) : preview ? (
            <div className={`w-full h-full flex flex-col items-center justify-center p-8 lg:p-12 relative`}>
              <div className="transition-transform duration-150 ease-out will-change-transform" style={{ transform: `translate(${viewPos.x}px, ${viewPos.y}px) scale(${viewScale})` }}>
                 <img src={preview} className="max-w-none max-h-[65vh] lg:max-h-[75vh] object-contain drop-shadow-[0_80px_160px_rgba(0,0,0,1)] select-none" alt="Master Nixon-3D" draggable={false} />
              </div>

              {/* BOUTON PRÉVISUALISATION CADRE - TOUJOURS ACCESSIBLE */}
              <div className="absolute top-6 right-6 lg:top-12 lg:right-12 z-40">
                 <button onClick={() => setIsVisualizerOpen(true)} className="flex items-center gap-4 px-8 py-4 bg-amber-500 text-black font-black uppercase tracking-[0.2em] text-[10px] rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all group">
                   <Eye className="w-5 h-5" /> Aperçu Encadrement
                 </button>
              </div>
              
              <div className="absolute bottom-6 right-6 lg:bottom-12 lg:right-12 flex flex-col gap-2 z-40">
                <div className="bg-black/80 backdrop-blur-3xl p-1.5 rounded-2xl border border-white/5 shadow-2xl flex flex-col gap-1">
                  <button onClick={() => setViewScale(s => Math.min(8, s + 0.5))} className="p-3 hover:bg-amber-500 hover:text-black text-neutral-500 rounded-xl transition-all group"><ZoomIn className="w-4 h-4" /></button>
                  <button onClick={() => setViewScale(s => Math.max(0.1, s - 0.5))} className="p-3 hover:bg-amber-500 hover:text-black text-neutral-500 rounded-xl transition-all group"><ZoomOut className="w-4 h-4" /></button>
                  <button onClick={() => { setViewScale(1); setViewPos({x:0, y:0}); }} className="p-3 hover:bg-amber-500 hover:text-black text-neutral-500 rounded-xl transition-all group"><RefreshCcw className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center opacity-5 space-y-12 lg:space-y-16 group p-8">
              <img src={OFFICIAL_LOGO} className="w-[200px] lg:w-[380px] h-auto mx-auto grayscale" alt="Logo" />
              <p className="text-[10px] lg:text-[14px] font-black uppercase tracking-[1em] lg:tracking-[3em] text-white animate-pulse">Master Nixon-3D Laboratory</p>
            </div>
          )}
        </div>

        {/* EXPORTS MAÎTRE 600 DPI */}
        {preview && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 animate-fade-up">
            <button onClick={() => handleDownload('png')} className="px-5 py-5 lg:px-8 lg:py-6 bg-white/[0.02] border border-white/5 flex items-center justify-between rounded-[2rem] hover:bg-white/[0.05] transition-all group shadow-xl">
              <div className="text-left"><h4 className="text-sm font-serif italic text-amber-500">Master PNG Pro</h4><p className="text-[8px] text-neutral-600 uppercase font-black tracking-widest mt-1">Alpha / 600 DPI</p></div>
              <Download className="w-5 h-5 text-amber-500/80 group-hover:translate-y-1.5 transition-transform" />
            </button>
            <button onClick={() => handleDownload('tif')} className="px-5 py-5 lg:px-8 lg:py-6 bg-white/[0.02] border border-white/5 flex items-center justify-between rounded-[2rem] hover:bg-white/[0.05] transition-all group shadow-xl">
              <div className="text-left"><h4 className="text-sm font-serif italic text-white">Archive Master TIF</h4><p className="text-[8px] text-neutral-600 uppercase font-black tracking-widest mt-1">Archive / 600 DPI</p></div>
              {loadingPro === 'tif' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Printer className="w-5 h-5 text-neutral-600" />}
            </button>
            <button onClick={() => handleDownload('psd')} className="px-5 py-5 lg:px-8 lg:py-6 bg-white/[0.02] border border-white/5 flex items-center justify-between rounded-[2rem] hover:bg-white/[0.05] transition-all group shadow-xl">
              <div className="text-left"><h4 className="text-sm font-serif italic text-blue-400">Master Layers PSD</h4><p className="text-[8px] text-neutral-600 uppercase font-black tracking-widest mt-1">Source / 600 DPI</p></div>
              {loadingPro === 'psd' ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileDown className="w-5 h-5 text-blue-400/80" />}
            </button>
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(191, 149, 63, 0.4); border-radius: 40px; }
        .atelier-section { background: radial-gradient(circle at 50% -30%, rgba(191, 149, 63, 0.1) 0%, transparent 85%), #0A0A0A; }
        input[type='range'] { -webkit-appearance: none; background: rgba(255, 255, 255, 0.05); }
        input[type='range']::-webkit-slider-thumb { -webkit-appearance: none; height: 16px; width: 16px; border-radius: 50%; background: #BF953F; cursor: pointer; border: 2px solid white; box-shadow: 0 0 15px rgba(0,0,0,0.6); }
        @keyframes premium-zoom { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.08); } }
        .animate-premium-zoom { animation: premium-zoom 3s ease-in-out infinite; }
        @keyframes subtle-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        .animate-subtle-float { animation: subtle-float 6s ease-in-out infinite; }
        .will-change-transform { will-change: transform; }
      `}</style>
    </div>
  );
};