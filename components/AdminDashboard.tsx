import React, { useState, useEffect } from 'react';
import { authService, QUOTAS, type User } from '../services/authService.ts';
import { FramePreviewer } from './FramePreviewer.tsx';
import { type ActivityLog, type TreatmentRecord } from '../types.ts';
import { 
  Users, ShieldCheck, X, Search, RefreshCw, Trash2, Key,
  CheckCircle, Ban, ArrowLeft, Lock, Activity, ShieldAlert,
  Terminal, Database, AlertTriangle, MessageCircle, Zap, Shield, FileText, Sparkles, Clock, History, FileDown, Eye, Calendar, Award, ToggleLeft, ToggleRight, Crown, Star, BarChart3, TrendingUp, PieChart, Layers, MousePointer2,
  AlertCircle, Scissors, Wallet, Server, ShieldPlus, Fingerprint, Image as ImageIcon
} from 'lucide-react';

interface AdminDashboardProps {
  onClose: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const [password, setPassword] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(authService.isAdminAuthenticated());
  const [users, setUsers] = useState<User[]>(authService.getUsers());
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'atelier' | 'security' | 'logs' | 'analytics'>('users');
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [trialMode, setTrialMode] = useState(authService.getGlobalTrialMode());
  const [signatureMode, setSignatureMode] = useState(authService.getSignatureMode());
  const [analytics, setAnalytics] = useState(authService.getGlobalAnalytics());

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (authService.validateAdmin(password)) {
      setIsAuthorized(true);
    } else {
      alert("ACCÈS RÉFUSÉ : Violation de protocole détectée.");
    }
  };

  const toggleTrialMode = () => {
    const newState = !trialMode;
    authService.setGlobalTrialMode(newState);
    setTrialMode(newState);
    authService.logActivity('ADMIN-MASTER', 'SECURITY_VIEW', `Mode Essai Global : ${newState ? 'ACTIVÉ' : 'DÉSACTIVÉ'}`);
    
    // Si le mode essai est activé, la signature est forcée (Règle Spéciale)
    if (newState) {
      setSignatureMode(true);
      authService.setSignatureMode(true);
    }
  };

  const toggleSignatureMode = () => {
    // Si le mode essai est actif, on ne peut pas désactiver la signature
    if (trialMode) {
      alert("ACTION BLOQUÉE : La signature MNDesign est obligatoire lorsque le mode essai est actif.");
      return;
    }
    const newState = !signatureMode;
    authService.setSignatureMode(newState);
    setSignatureMode(newState);
    authService.logActivity('ADMIN-MASTER', 'SECURITY_VIEW', `Signature MNDesign sur photos : ${newState ? 'ACTIVÉE' : 'DÉSACTIVÉE'}`);
  };

  const refreshData = () => {
    setLoading(true);
    setTimeout(() => {
      setUsers(authService.getUsers());
      setAnalytics(authService.getGlobalAnalytics());
      setLoading(false);
    }, 800);
  };

  const handleGenerateCode = (userId: string) => {
    authService.generateActivationCode(userId);
    refreshData();
  };

  const handleForceActivate = (userId: string, packageId: string) => {
    if(confirm(`DÉCISION ADMIN : Activer ce compte en mode ${packageId} ?`)) {
      authService.updateUserStatus(userId, 'ACTIVE', packageId);
      refreshData();
    }
  };

  const sendCodeToUser = (user: User) => {
    if (user.activationCode) {
      window.open(authService.getUserWhatsAppLink(user.phone, user.activationCode), '_blank');
    }
  };

  const handleStatusUpdate = (userId: string, status: any) => {
    authService.updateUserStatus(userId, status);
    refreshData();
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.phone.includes(searchTerm)
  );

  if (!isAuthorized) {
    return (
      <div className="fixed inset-0 z-[3000] bg-black/98 flex items-center justify-center p-6 backdrop-blur-3xl">
        <div className="max-w-md w-full glass p-12 rounded-[3.5rem] border border-white/10 shadow-3xl space-y-10 relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-red-600/10 rounded-full blur-[100px]"></div>
          <div className="text-center space-y-4 relative">
            <ShieldAlert className="w-16 h-16 text-red-600 mx-auto animate-pulse" />
            <h2 className="text-3xl font-serif italic gold-text">Gouvernance MNPRO</h2>
            <p className="text-[10px] uppercase font-black tracking-[0.4em] text-neutral-600">Entrez votre Master Password</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6 relative">
            <input 
              autoFocus
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••••••"
              className="w-full bg-black border border-white/10 rounded-2xl p-5 text-center text-lg font-mono outline-none focus:border-amber-500 transition-all text-amber-500"
            />
            <button type="submit" className="w-full py-5 bg-gold text-black font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-2xl hover:scale-105 transition-all">Authentifier l'Autorité</button>
            <button onClick={onClose} type="button" className="w-full text-[9px] uppercase font-black text-neutral-600 tracking-widest">Quitter</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[3000] bg-[#020202] overflow-hidden flex flex-col animate-fade-in">
      <header className="h-24 border-b border-white/5 bg-black/50 backdrop-blur-xl px-10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-8">
           <button onClick={onClose} className="p-3 hover:bg-white/5 rounded-xl transition-all text-neutral-500 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
           </button>
           <div className="flex items-center gap-4">
              <ShieldCheck className="w-8 h-8 text-amber-500" />
              <div>
                <h1 className="text-xl font-serif italic text-white leading-none">Gouvernance MNDesign</h1>
                <p className="text-[9px] uppercase font-black text-amber-500 tracking-[0.4em] mt-1.5">Master Console v7.0 (Strict Alerts)</p>
              </div>
           </div>
        </div>

        <div className="flex gap-4">
          <nav className="flex bg-white/5 p-1 rounded-2xl border border-white/5">
            {[
              { id: 'users', label: 'Comptes', icon: Users },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'atelier', label: 'Atelier', icon: Sparkles },
              { id: 'security', label: 'Sécurité', icon: Shield },
              { id: 'logs', label: 'Logs', icon: Terminal }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)} 
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-neutral-500 hover:text-white'}`}
              >
                <tab.icon className="w-3.5 h-3.5" /> {tab.label}
              </button>
            ))}
          </nav>
          <button onClick={refreshData} className="p-3 bg-white/5 rounded-xl text-neutral-500 hover:text-white transition-all"><RefreshCw className={loading ? 'animate-spin' : ''} /></button>
        </div>
      </header>

      <main className="flex-grow overflow-y-auto p-6 lg:p-12 custom-scrollbar bg-black/40 relative">
        {selectedUser && (
          <UserDetailsPanel 
            user={selectedUser} 
            onClose={() => setSelectedUser(null)} 
          />
        )}

        {activeTab === 'users' && (
          <div className="space-y-12 animate-fade-up max-w-7xl mx-auto">
            {/* MASTER SWITCH SECTION */}
            <div className="glass p-8 rounded-[2.5rem] border border-amber-500/20 bg-amber-500/[0.02] flex items-center justify-between shadow-2xl animate-fade-in">
              <div className="flex items-center gap-6">
                 <div className={`p-4 rounded-2xl ${trialMode ? 'bg-amber-500 text-black shadow-[0_0_20px_rgba(191,149,63,0.4)]' : 'bg-white/5 text-neutral-600'}`}>
                    <Zap className="w-6 h-6" />
                 </div>
                 <div>
                    <h3 className="text-xl font-serif italic text-white">Interrupteur Global d'Essai</h3>
                    <p className="text-[10px] uppercase font-black text-neutral-500 tracking-widest mt-1">
                       {trialMode ? 'ACCÈS DÉBLOQUÉ : 3 ESSAIS OFFERTS' : 'ACCÈS VERROUILLÉ : ACTIVATION MANUELLE'}
                    </p>
                 </div>
              </div>
              <button onClick={toggleTrialMode} className="p-2 transition-all hover:scale-110 active:scale-95">
                 {trialMode ? <ToggleRight className="w-16 h-16 text-amber-500" /> : <ToggleLeft className="w-16 h-16 text-neutral-800" />}
              </button>
            </div>

            <div className="glass rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl">
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <h3 className="text-lg font-serif italic text-white">Supervision des Accès Privés</h3>
                <div className="relative w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-600" />
                  <input 
                    type="text" 
                    placeholder="RECHERCHE MASTER..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-xl p-3.5 pl-12 text-[10px] font-black tracking-widest uppercase outline-none focus:border-amber-500 transition-all"
                  />
                </div>
              </div>
              
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-white/[0.01] border-b border-white/5">
                    <th className="p-6 text-[9px] uppercase font-black text-neutral-600 tracking-widest">Client / Essais</th>
                    <th className="p-6 text-[9px] uppercase font-black text-neutral-600 tracking-widest">Forfait / Quota</th>
                    <th className="p-6 text-[9px] uppercase font-black text-neutral-600 tracking-widest">Alertes WhatsApp</th>
                    <th className="p-6 text-[9px] uppercase font-black text-neutral-600 tracking-widest text-right">Contrôle Master</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.map(user => {
                    const isExpired = user.status === 'EXPIRED' || (user.expiresAt && Date.now() > user.expiresAt);
                    const isMonthly = user.packageId?.startsWith('MN-MONTHLY');
                    const quotaLimit = isMonthly ? QUOTAS[user.packageId!] : 0;
                    const usedQuota = user.downloadsThisCycle || 0;
                    const quotaPct = isMonthly ? (usedQuota / quotaLimit) * 100 : 0;
                    const is80 = quotaPct >= 80 && quotaPct < 100;
                    const is100 = quotaPct >= 100;
                    const daysLeft = user.expiresAt ? Math.ceil((user.expiresAt - Date.now()) / (1000 * 60 * 60 * 24)) : Infinity;
                    const isExpSoon = daysLeft <= 3 && daysLeft > 0;

                    return (
                      <tr key={user.id} className="hover:bg-white/[0.01] transition-all group">
                        <td className="p-6">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-white">{user.name}</span>
                            <span className="text-[10px] text-neutral-500">ID: {user.id} • {user.trialCredits} essais</span>
                          </div>
                        </td>
                        <td className="p-6">
                           <div className="flex flex-col gap-1">
                              <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full inline-block w-fit ${user.status === 'ACTIVE' ? 'bg-green-500/10 text-green-500' : user.status === 'EXPIRED' ? 'bg-red-500/10 text-red-500' : 'bg-white/5 text-neutral-500'}`}>
                                {user.status}
                              </span>
                              {isMonthly ? (
                                <div className="space-y-1">
                                  <span className={`text-[8px] font-bold uppercase ${is100 ? 'text-red-500' : is80 ? 'text-amber-500' : 'text-neutral-400'}`}>
                                    {user.packageId === 'MN-MONTHLY-20K' ? '20K' : '10K'} • {usedQuota}/{quotaLimit}
                                  </span>
                                  <div className="w-20 h-0.5 bg-white/5 rounded-full overflow-hidden">
                                     <div className={`h-full ${is100 ? 'bg-red-500' : is80 ? 'bg-amber-500' : 'bg-green-500'}`} style={{ width: `${Math.min(100, quotaPct)}%` }}></div>
                                  </div>
                                </div>
                              ) : (
                                <span className="text-[8px] font-bold uppercase text-neutral-600">À L'ACTE (2K)</span>
                              )}
                           </div>
                        </td>
                        <td className="p-6">
                           <div className="flex items-center gap-2">
                             {is80 && (
                               <a href={authService.getWhatsAppAlertLink(user, '80_PERCENT')} target="_blank" className="p-2 bg-amber-500/10 text-amber-500 rounded-lg hover:bg-amber-500 hover:text-black transition-all" title="Alerte 80%">
                                 <AlertCircle className="w-3.5 h-3.5" />
                               </a>
                             )}
                             {is100 && (
                               <a href={authService.getWhatsAppAlertLink(user, '100_PERCENT')} target="_blank" className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all" title="Alerte 100%">
                                 <AlertTriangle className="w-3.5 h-3.5" />
                               </a>
                             )}
                             {isExpSoon && (
                               <a href={authService.getWhatsAppAlertLink(user, 'EXPIRY_SOON')} target="_blank" className="p-2 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all" title="Alerte Fin Forfait">
                                 <Clock className="w-3.5 h-3.5" />
                               </a>
                             )}
                             {(isExpired || is100) && (
                               <a href={authService.getWhatsAppAlertLink(user, 'BLOCKED')} target="_blank" className="p-2 bg-red-900/10 text-red-900 rounded-lg hover:bg-red-900 hover:text-white transition-all" title="Alerte Blocage">
                                 <Lock className="w-3.5 h-3.5" />
                               </a>
                             )}
                             {!is80 && !is100 && !isExpSoon && !isExpired && (
                               <span className="text-[8px] uppercase font-black text-neutral-800 tracking-widest italic">Aucune Alerte</span>
                             )}
                           </div>
                        </td>
                        <td className="p-6 text-right">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => setSelectedUser(user)} className="p-3 bg-white/5 hover:bg-amber-500/20 text-neutral-500 hover:text-amber-500 rounded-xl transition-all">
                              <History className="w-4 h-4" />
                            </button>
                            {(user.status === 'PENDING' || user.status === 'EXPIRED') && (
                              <div className="flex gap-2">
                                <button onClick={() => handleGenerateCode(user.id)} className="p-3 bg-white/5 hover:bg-amber-500 hover:text-black rounded-xl transition-all">
                                  <Key className="w-4 h-4" />
                                </button>
                                <div className="flex gap-1">
                                  <button onClick={() => handleForceActivate(user.id, 'MN-MONTHLY-10K')} className="p-3 bg-amber-500/10 hover:bg-amber-500 hover:text-black rounded-xl transition-all text-amber-500" title="Activer 10K">
                                    <Star className="w-4 h-4" />
                                  </button>
                                  <button onClick={() => handleForceActivate(user.id, 'MN-MONTHLY-20K')} className="p-3 bg-amber-500/10 hover:bg-amber-500 hover:text-black rounded-xl transition-all text-amber-500" title="Activer 20K">
                                    <Crown className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            )}
                            <button onClick={() => handleStatusUpdate(user.id, user.status === 'BANNED' ? 'PENDING' : 'BANNED')} className={`p-3 bg-white/5 rounded-xl transition-all ${user.status === 'BANNED' ? <RefreshCw className="w-4 h-4" /> : <Ban className="w-4 h-4" />}`}>
                              {user.status === 'BANNED' ? <RefreshCw className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                            </button>
                            <button onClick={() => { if(confirm("Supprimer ?")) { const u = users.filter(x => x.id !== user.id); authService.saveUsers(u); refreshData(); } }} className="p-3 bg-white/5 hover:bg-red-900 rounded-xl transition-all"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-12 animate-fade-up max-w-7xl mx-auto pb-20">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <StatCard label="Clients Totaux" value={analytics.totalUsers} icon={Users} color="text-white" />
              <StatCard label="Générations IA" value={analytics.totalGenerations} icon={Zap} color="text-amber-500" />
              <StatCard label="Téléchargements" value={analytics.totalDownloads} icon={FileDown} color="text-blue-500" />
              <StatCard label="Mensuels Actifs" value={analytics.activeMonthly} icon={Crown} color="text-green-500" />
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Distribution des Forfaits */}
              <div className="glass p-10 rounded-[3rem] border border-white/5 space-y-8 col-span-1">
                 <div className="flex items-center gap-4">
                   <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500"><PieChart className="w-5 h-5" /></div>
                   <h3 className="text-xl font-serif italic text-white">Répartition Forfaits</h3>
                 </div>
                 <div className="space-y-6">
                    {[
                      { label: 'À l\'Acte', count: analytics.packageDistribution['2K'], pct: (analytics.packageDistribution['2K'] / analytics.totalUsers) * 100, color: 'bg-neutral-600' },
                      { label: 'Mensuel Basic', count: analytics.packageDistribution['10K'], pct: (analytics.packageDistribution['10K'] / analytics.totalUsers) * 100, color: 'bg-amber-500' },
                      { label: 'Mensuel Premium', count: analytics.packageDistribution['20K'], pct: (analytics.packageDistribution['20K'] / analytics.totalUsers) * 100, color: 'bg-white' }
                    ].map((p, i) => (
                      <div key={i} className="space-y-2">
                         <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-neutral-400">
                           <span>{p.label}</span>
                           <span className="text-white">{p.count} clients</span>
                         </div>
                         <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <div className={`h-full ${p.color}`} style={{ width: `${p.pct}%` }}></div>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>

              {/* Utilisation des Options Premium */}
              <div className="glass p-10 rounded-[3rem] border border-white/5 space-y-8 col-span-1">
                 <div className="flex items-center gap-4">
                   <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500"><Layers className="w-5 h-5" /></div>
                   <h3 className="text-xl font-serif italic text-white">Adoption Features</h3>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Eden Skin', value: analytics.premiumFeaturesCount.masterPortrait, icon: Sparkles },
                      { label: '8K Upscale', value: analytics.premiumFeaturesCount.upscale8k, icon: Zap },
                      { label: 'Unblur Pro', value: analytics.premiumFeaturesCount.unblurPremium, icon: Eye },
                      { label: 'N&B Lux', value: analytics.premiumFeaturesCount.grayscalePremium, icon: Star }
                    ].map((f, i) => (
                      <div key={i} className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl flex flex-col items-center justify-center text-center group hover:border-blue-500/20 transition-all">
                        <f.icon className="w-4 h-4 text-neutral-600 mb-2 group-hover:text-blue-500" />
                        <p className="text-xl font-black text-white">{f.value}</p>
                        <p className="text-[7px] uppercase font-black text-neutral-500 tracking-widest mt-1">{f.label}</p>
                      </div>
                    ))}
                 </div>
              </div>

              {/* RAPPORTS FINANCIERS */}
              <div className="glass p-10 rounded-[3rem] border border-amber-500/20 bg-amber-500/[0.02] space-y-8 col-span-1 shadow-[0_0_40px_rgba(191,149,63,0.05)]">
                 <div className="flex items-center gap-4">
                   <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500"><Wallet className="w-5 h-5" /></div>
                   <h3 className="text-xl font-serif italic gold-text">Montants Encaissés</h3>
                 </div>
                 <div className="space-y-6">
                    <div className="flex justify-between items-center py-3 border-b border-white/5">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase text-neutral-500 tracking-widest">Ventes À l'Acte (2K)</p>
                        <p className="text-[8px] font-bold text-neutral-700 italic uppercase">Paiements par photo validés</p>
                      </div>
                      <p className="text-lg font-black text-white">{analytics.revenueDistribution['2K'].toLocaleString()} <span className="text-[10px] text-amber-500">FCFA</span></p>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-white/5">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase text-neutral-500 tracking-widest">Abonnements Basic (10K)</p>
                        <p className="text-[8px] font-bold text-neutral-700 italic uppercase">Basé sur clients actifs</p>
                      </div>
                      <p className="text-lg font-black text-white">{analytics.revenueDistribution['10K'].toLocaleString()} <span className="text-[10px] text-amber-500">FCFA</span></p>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-white/5">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase text-neutral-500 tracking-widest">Abonnements Premium (20K)</p>
                        <p className="text-[8px] font-bold text-neutral-700 italic uppercase">Basé sur clients actifs</p>
                      </div>
                      <p className="text-lg font-black text-white">{analytics.revenueDistribution['20K'].toLocaleString()} <span className="text-[10px] text-amber-500">FCFA</span></p>
                    </div>
                    
                    <div className="pt-4 mt-4 bg-amber-500/10 p-5 rounded-2xl border border-amber-500/20">
                      <p className="text-[10px] font-black uppercase text-amber-500 tracking-widest mb-1 text-center">Recettes Totales Estimées</p>
                      <p className="text-3xl font-black text-white text-center">
                        {(analytics.revenueDistribution['2K'] + analytics.revenueDistribution['10K'] + analytics.revenueDistribution['20K']).toLocaleString()}
                        <span className="text-sm ml-2 text-amber-500">FCFA</span>
                      </p>
                    </div>
                 </div>
              </div>
            </div>

            {/* Performance Global Logic */}
            <div className="glass p-10 rounded-[3rem] border border-white/5">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-500/10 rounded-xl text-green-500"><TrendingUp className="w-5 h-5" /></div>
                  <h3 className="text-xl font-serif italic text-white">Engagement & Efficacité</h3>
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-10">
                 <div className="space-y-2">
                   <p className="text-[10px] uppercase font-black text-neutral-600 tracking-widest">Ratio DL / GEN</p>
                   <p className="text-4xl font-black text-white">{analytics.totalGenerations > 0 ? Math.round((analytics.totalDownloads / analytics.totalGenerations) * 100) : 0}%</p>
                   <p className="text-[9px] text-neutral-500 italic">Taux de conversion des previews en téléchargements réels.</p>
                 </div>
                 <div className="space-y-2">
                   <p className="text-[10px] uppercase font-black text-neutral-600 tracking-widest">Moyenne GEN / Client</p>
                   <p className="text-4xl font-black text-white">{analytics.totalUsers > 0 ? Math.round((analytics.totalGenerations / analytics.totalUsers) * 10) / 10 : 0}</p>
                   <p className="text-[9px] text-neutral-500 italic">Intensité d'usage moyenne du laboratoire IA par utilisateur.</p>
                 </div>
                 <div className="space-y-2">
                   <p className="text-[10px] uppercase font-black text-neutral-600 tracking-widest">Valeur Mensuelle Récurrente</p>
                   <p className="text-4xl font-black text-amber-500">{(analytics.revenueDistribution['10K'] + analytics.revenueDistribution['20K']).toLocaleString()} <span className="text-sm">FCFA</span></p>
                   <p className="text-[9px] text-neutral-500 italic">Valeur mensuelle fixe basée sur les abonnements actifs (Basic + Premium).</p>
                 </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-8 animate-fade-up max-w-5xl mx-auto pb-20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* PANNEAU DE CONTRÔLE SÉCURITÉ */}
              <div className="glass p-8 rounded-[2.5rem] border border-red-500/20 bg-red-500/[0.02] space-y-6">
                 <div className="flex items-center gap-4">
                   <div className="p-3 bg-red-500/10 rounded-xl text-red-500"><Lock className="w-5 h-5" /></div>
                   <h3 className="text-xl font-serif italic text-white">Paramètres d'Accès Master</h3>
                 </div>
                 <div className="space-y-4">
                    <div className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5">
                       <div>
                          <p className="text-[10px] font-black uppercase text-white tracking-widest">Mode Essai Automatique</p>
                          <p className="text-[8px] text-neutral-500 uppercase mt-1">Autoriser 3 crédits aux nouveaux comptes</p>
                       </div>
                       <button onClick={toggleTrialMode} className="transition-all hover:scale-110">
                          {trialMode ? <ToggleRight className="w-12 h-12 text-amber-500" /> : <ToggleLeft className="w-12 h-12 text-neutral-800" />}
                       </button>
                    </div>

                    {/* CONTRÔLE DE LA SIGNATURE (NOUVEAU) */}
                    <div className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${trialMode ? 'bg-amber-500/5 border-amber-500/20 opacity-80' : 'bg-white/5 border-white/5'}`}>
                       <div>
                          <p className={`text-[10px] font-black uppercase tracking-widest ${trialMode ? 'text-amber-500' : 'text-white'}`}>Signature MNDesign IA</p>
                          <p className="text-[8px] text-neutral-500 uppercase mt-1">Appliquer le branding sur les photos générées</p>
                       </div>
                       <div className="flex items-center gap-4">
                          {trialMode && <span className="text-[7px] font-black text-amber-500 uppercase tracking-widest animate-pulse border border-amber-500/20 px-2 py-1 rounded">Forcé par Mode Essai</span>}
                          <button onClick={toggleSignatureMode} className={`transition-all ${trialMode ? 'cursor-not-allowed' : 'hover:scale-110'}`}>
                             {signatureMode ? <ToggleRight className="w-12 h-12 text-amber-500" /> : <ToggleLeft className="w-12 h-12 text-neutral-800" />}
                          </button>
                       </div>
                    </div>

                    <div className="p-5 bg-amber-500/5 rounded-2xl border border-amber-500/10 space-y-2">
                       <p className="text-[10px] font-black uppercase text-amber-500 tracking-widest flex items-center gap-2"><ShieldPlus className="w-3 h-3" /> Politiques de Quotas</p>
                       <p className="text-[9px] text-neutral-400 leading-relaxed uppercase italic">Le verrouillage des téléchargements est appliqué instantanément en cas de dépassement de quota (20/40) ou d'expiration de session (30j).</p>
                    </div>
                 </div>
              </div>

              {/* ÉTAT DU SYSTÈME */}
              <div className="glass p-8 rounded-[2.5rem] border border-blue-500/20 bg-blue-500/[0.02] space-y-6">
                 <div className="flex items-center gap-4">
                   <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500"><Server className="w-5 h-5" /></div>
                   <h3 className="text-xl font-serif italic text-white">Santé du Moteur</h3>
                 </div>
                 <div className="space-y-3">
                    <SystemStatusRow label="Moteur Gemini AI" status="Opérationnel" color="text-green-500" version="v2.5 Flash" />
                    <SystemStatusRow label="Pipeline Eden Skin" status="Actif" color="text-amber-500" version="Signature v7.8" />
                    <SystemStatusRow label="Base de Données" status="Synchronisée" color="text-blue-500" version="Local/Persist" />
                    <SystemStatusRow label="Tunnel de Sécurité" status="Chiffré" color="text-green-500" version="AES-256" />
                 </div>
              </div>
            </div>

            {/* CHARTE DE GOUVERNANCE */}
            <div className="glass p-12 rounded-[3rem] border border-white/5 text-center space-y-8">
               <Fingerprint className="w-12 h-12 text-neutral-700 mx-auto" />
               <div className="space-y-2">
                 <h4 className="text-[10px] font-black uppercase text-amber-500 tracking-[0.4em]">Audit de Gouvernance Nixon-3D</h4>
                 <p className="text-sm text-neutral-400 font-light max-w-2xl mx-auto italic">"Chaque activation de compte est une promesse d'excellence. L'intégrité de la galerie et la protection des fichiers sources sont nos priorités absolues."</p>
               </div>
               <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/5">
                  <div>
                    <p className="text-[10px] font-black text-white uppercase mb-1">Confidentialité</p>
                    <p className="text-[8px] text-neutral-600 uppercase">Zéro stockage cloud persistant</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-white uppercase mb-1">Traçabilité</p>
                    <p className="text-[8px] text-neutral-600 uppercase">Audit complet des téléchargements</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-white uppercase mb-1">Souveraineté</p>
                    <p className="text-[8px] text-neutral-600 uppercase">Contrôle Master unique Admin</p>
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'atelier' && (
          <div className="animate-fade-in max-w-7xl mx-auto h-full pb-20">
            <FramePreviewer />
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="space-y-6 animate-fade-in max-w-7xl mx-auto h-full pb-20">
            <div className="flex items-center justify-between px-6 py-4 bg-white/5 rounded-2xl border border-white/5">
              <div className="flex items-center gap-3 text-amber-500">
                <Terminal className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase tracking-widest">Flux d'Audit en Temps Réel</span>
              </div>
              <span className="text-[9px] text-neutral-600 uppercase font-black">{authService.getLogs().length} entrées enregistrées</span>
            </div>
            
            <div className="glass bg-black/60 p-8 rounded-[2rem] border border-white/5 font-mono text-[11px] text-green-500/80 space-y-1 h-[65vh] overflow-y-auto custom-scrollbar shadow-inner">
               {authService.getLogs().length === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-neutral-700 space-y-4">
                    <Activity className="w-12 h-12 opacity-20" />
                    <p className="uppercase tracking-widest text-[9px] font-black">Aucune activité détectée pour le moment.</p>
                 </div>
               ) : (
                 authService.getLogs().map(log => (
                   <div key={log.id} className="flex gap-6 py-2 border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors group">
                     <span className="text-neutral-700 w-44 shrink-0 font-bold">[{new Date(log.timestamp).toLocaleString()}]</span>
                     <span className={`w-32 shrink-0 font-black tracking-widest ${log.type === 'DOWNLOAD' ? 'text-blue-500' : log.type === 'WHATSAPP_ALERT' ? 'text-purple-500' : log.type === 'TRIAL_USED' ? 'text-amber-500' : log.type === 'LOGIN' ? 'text-green-500' : 'text-neutral-500'}`}>{log.type}</span>
                     <span className="text-neutral-500 w-40 shrink-0 group-hover:text-white transition-colors">{log.userId}</span>
                     <span className="text-neutral-300 italic flex-grow truncate">{log.details}</span>
                   </div>
                 ))
               )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const SystemStatusRow = ({ label, status, color, version }: any) => (
  <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
    <div className="space-y-0.5">
       <p className="text-[10px] font-black uppercase text-neutral-400 tracking-widest">{label}</p>
       <p className="text-[8px] text-neutral-600 font-bold uppercase">{version}</p>
    </div>
    <span className={`text-[10px] font-black uppercase ${color}`}>{status}</span>
  </div>
);

const StatCard = ({ label, value, icon: Icon, color }: any) => (
  <div className="glass p-6 rounded-[2rem] border border-white/5 flex items-center gap-6 group bg-black/20">
    <div className={`w-12 h-12 rounded-2xl bg-white/2 flex items-center justify-center ${color} border border-white/5 group-hover:scale-110 transition-transform`}>
      <Icon className="w-5 h-5" />
    </div>
    <div className="overflow-hidden">
      <p className="text-[8px] uppercase font-black text-neutral-600 tracking-widest mb-1 truncate">{label}</p>
      <p className={`text-2xl font-bold ${color} truncate`}>{value}</p>
    </div>
  </div>
);

const UserDetailsPanel = ({ user, onClose }: { user: User, onClose: () => void }) => {
  const treatments = authService.getTreatments(user.id);
  const logs = authService.getLogs(user.id);
  return (
    <div className="fixed inset-0 z-[3010] flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl h-full bg-[#050505] border-l border-white/10 shadow-3xl flex flex-col animate-slide-left overflow-hidden">
        <header className="p-8 border-b border-white/5 flex items-center justify-between">
           <h2 className="text-2xl font-serif italic text-white">{user.name} ({user.packageId || 'Pas de forfait'})</h2>
           <button onClick={onClose} className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all"><X className="w-5 h-5" /></button>
        </header>
        <div className="flex-grow overflow-y-auto p-10 space-y-12 custom-scrollbar text-neutral-400">
           <div className="space-y-4">
              <h4 className="text-[10px] uppercase font-black text-amber-500 tracking-widest">Historique de Rendu</h4>
              <div className="grid gap-4">
                 {treatments.map(t => (
                   <div key={t.id} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-bold text-white">{t.format} • {t.dimensions}</p>
                        <p className="text-[10px] text-neutral-600">{new Date(t.timestamp).toLocaleString()}</p>
                      </div>
                      <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${t.status === 'SUCCESS' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>{t.status}</span>
                   </div>
                 ))}
              </div>
           </div>
           
           <div className="space-y-4">
              <h4 className="text-[10px] uppercase font-black text-amber-500 tracking-widest">Derniers Logs</h4>
              <div className="grid gap-2">
                 {logs.slice(0, 20).map(l => (
                   <div key={l.id} className="text-[10px] border-b border-white/5 pb-2">
                      <span className="text-neutral-600">[{new Date(l.timestamp).toLocaleTimeString()}]</span> <span className="text-white font-bold">{l.type}</span>: {l.details}
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
      <style>{`
        @keyframes slide-left { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .animate-slide-left { animation: slide-left 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>
    </div>
  );
};