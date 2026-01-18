
import { ActivityLog, ActivityType, TreatmentRecord, ProcessingOptions } from '../types';

export type UserStatus = 'PENDING' | 'ACTIVE' | 'BANNED' | 'EXPIRED';

export interface User {
  id: string;
  name: string;
  phone: string;
  status: UserStatus;
  createdAt: number;
  trialCredits: number;
  activationCode?: string;
  activatedAt?: number;
  expiresAt?: number;
  packageId?: string;
  downloadsThisCycle?: number;
}

const STORAGE_KEY = 'mndesign_users_db';
const LOGS_KEY = 'mndesign_activity_logs';
const TREATMENTS_KEY = 'mndesign_treatments_db';
const SETTINGS_KEY = 'mndesign_global_settings';
const PAID_IMAGES_KEY = 'mndesign_paid_images';
const ADMIN_PASSWORD = 'MN-DDarwin@2023/2025@';
const ADMIN_PHONE = '241076504446'; 

const FORFAIT_DURATION = 30 * 24 * 60 * 60 * 1000; 

// Quotas par défaut
export const QUOTAS: Record<string, number> = {
  'MN-MONTHLY-10K': 20,
  'MN-MONTHLY-20K': 40,
  'MN-PER-PHOTO-2K': Infinity
};

export const authService = {
  isOnline: () => navigator.onLine,

  getUsers: (): User[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveUsers: (users: User[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  },

  getGlobalSettings: () => {
    const settings = localStorage.getItem(SETTINGS_KEY);
    return settings ? JSON.parse(settings) : { trialMode: false, signatureEnabled: true };
  },

  getGlobalTrialMode: (): boolean => {
    return authService.getGlobalSettings().trialMode;
  },

  setGlobalTrialMode: (enabled: boolean) => {
    const settings = authService.getGlobalSettings();
    settings.trialMode = enabled;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  getSignatureMode: (): boolean => {
    return authService.getGlobalSettings().signatureEnabled;
  },

  setSignatureMode: (enabled: boolean) => {
    const settings = authService.getGlobalSettings();
    settings.signatureEnabled = enabled;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  register: (name: string, phone: string): User => {
    const users = authService.getUsers();
    const existing = users.find(u => u.phone === phone.replace(/\D/g, ''));
    if (existing) return existing;

    const newUser: User = {
      id: `MN-${Math.random().toString(36).substr(2, 3).toUpperCase()}-${Math.random().toString(36).substr(2, 3).toUpperCase()}`,
      name,
      phone: phone.replace(/\D/g, ''),
      status: 'PENDING',
      createdAt: Date.now(),
      trialCredits: 3,
      packageId: 'MN-PER-PHOTO-2K',
      downloadsThisCycle: 0
    };
    users.push(newUser);
    authService.saveUsers(users);
    authService.logActivity(newUser.id, 'LOGIN', 'Inscription initiale (3 crédits offerts)');
    return newUser;
  },

  consumeTrial: (userId: string) => {
    const users = authService.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1 && users[index].status === 'PENDING') {
      users[index].trialCredits = Math.max(0, users[index].trialCredits - 1);
      authService.saveUsers(users);
      authService.logActivity(userId, 'TRIAL_USED', `Essai consommé (${users[index].trialCredits} restants)`);
      const session = authService.getCurrentSession();
      if (session && session.id === userId) {
        authService.setSession(users[index]);
      }
    }
  },

  payForImage: (userId: string, treatmentId: string) => {
    const paid = JSON.parse(localStorage.getItem(PAID_IMAGES_KEY) || '{}');
    if (!paid[userId]) paid[userId] = [];
    paid[userId].push(treatmentId);
    localStorage.setItem(PAID_IMAGES_KEY, JSON.stringify(paid));
    authService.logActivity(userId, 'PAYMENT_ACTE', `Paiement de 2 000 FCFA pour l'image ${treatmentId}`);
  },

  isImagePaid: (userId: string, treatmentId: string): boolean => {
    const paid = JSON.parse(localStorage.getItem(PAID_IMAGES_KEY) || '{}');
    return paid[userId]?.includes(treatmentId) || false;
  },

  trackDownload: (userId: string, treatmentId: string) => {
    const users = authService.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) return;

    const user = users[index];
    const isMonthly = user.packageId?.startsWith('MN-MONTHLY');

    if (isMonthly) {
      user.downloadsThisCycle = (user.downloadsThisCycle || 0) + 1;
      authService.saveUsers(users);
      authService.logActivity(userId, 'DOWNLOAD', `Téléchargement effectué (Quota utilisé: ${user.downloadsThisCycle}/${QUOTAS[user.packageId!]})`);
      authService.setSession(user);
    } else if (user.packageId === 'MN-PER-PHOTO-2K') {
      // Pour le forfait à l'acte, on marque comme téléchargé si ce n'est pas déjà fait
    }
  },

  getRemainingQuota: (user: User | null): number => {
    if (!user || !user.packageId || !user.packageId.startsWith('MN-MONTHLY')) return Infinity;
    const limit = QUOTAS[user.packageId] || 20;
    return Math.max(0, limit - (user.downloadsThisCycle || 0));
  },

  getQuotaLimit: (user: User | null): number => {
    if (!user || !user.packageId || !user.packageId.startsWith('MN-MONTHLY')) return Infinity;
    return QUOTAS[user.packageId] || 0;
  },

  validateAdmin: (password: string): boolean => {
    const isValid = password === ADMIN_PASSWORD;
    if (isValid) {
      sessionStorage.setItem('mndesign_admin_auth', 'true');
    }
    return isValid;
  },

  isAdminAuthenticated: (): boolean => {
    return sessionStorage.getItem('mndesign_admin_auth') === 'true';
  },

  logoutAdmin: () => {
    sessionStorage.removeItem('mndesign_admin_auth');
  },

  generateActivationCode: (userId: string): string => {
    const users = authService.getUsers();
    const code = `MN-GOLD-${Math.floor(1000 + Math.random() * 9000)}`;
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index].activationCode = code;
      authService.saveUsers(users);
    }
    return code;
  },

  activateUser: (userId: string, code: string): boolean => {
    const users = authService.getUsers();
    const index = users.findIndex(u => u.id === userId && u.activationCode === code);
    
    if (index !== -1) {
      const now = Date.now();
      users[index].status = 'ACTIVE';
      users[index].activatedAt = now;
      users[index].expiresAt = now + FORFAIT_DURATION;
      users[index].downloadsThisCycle = 0; // Reset quota à l'activation
      delete users[index].activationCode;
      authService.saveUsers(users);
      authService.logActivity(userId, 'LOGIN', `Activation de compte : Cycle de 30 jours démarré`);
      return true;
    }
    return false;
  },

  updateUserStatus: (userId: string, status: UserStatus, packageId?: string) => {
    const users = authService.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      const now = Date.now();
      users[index].status = status;
      if (packageId) users[index].packageId = packageId;
      if (status === 'ACTIVE') {
         users[index].activatedAt = now;
         users[index].expiresAt = now + FORFAIT_DURATION;
         users[index].downloadsThisCycle = 0; // Reset quota lors du renouvellement par Admin
         delete users[index].activationCode;
      }
      authService.saveUsers(users);
      authService.logActivity(userId, 'SECURITY_VIEW', `Statut mis à jour par Admin : ${status} (${packageId || 'Plan actuel'})`);
    }
  },

  getCurrentSession: (): User | null => {
    const session = localStorage.getItem('mndesign_active_session');
    if (!session) return null;
    try {
      const user = JSON.parse(session);
      const users = authService.getUsers();
      const freshUser = users.find(u => u.id === user.id);
      if (!freshUser) return null;

      // Si c'est un abonnement mensuel et qu'il est expiré
      if (freshUser.packageId?.startsWith('MN-MONTHLY') && freshUser.status === 'ACTIVE' && freshUser.expiresAt && Date.now() > freshUser.expiresAt) {
        freshUser.status = 'EXPIRED';
        authService.saveUsers(users);
        authService.setSession(freshUser);
        return freshUser;
      }

      if (freshUser.status === 'BANNED') return null;
      return freshUser;
    } catch { return null; }
  },

  setSession: (user: User) => {
    localStorage.setItem('mndesign_active_session', JSON.stringify(user));
  },

  logout: () => {
    const user = authService.getCurrentSession();
    if (user) authService.logActivity(user.id, 'LOGIN', 'Déconnexion session');
    localStorage.removeItem('mndesign_active_session');
  },

  logActivity: (userId: string, type: ActivityType, details: string) => {
    const logs: ActivityLog[] = JSON.parse(localStorage.getItem(LOGS_KEY) || '[]');
    const newLog: ActivityLog = {
      id: `LOG-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId,
      type,
      timestamp: Date.now(),
      details
    };
    logs.unshift(newLog);
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs.slice(0, 5000)));
  },

  getLogs: (userId?: string): ActivityLog[] => {
    const logs: ActivityLog[] = JSON.parse(localStorage.getItem(LOGS_KEY) || '[]');
    return userId ? logs.filter(l => l.userId === userId) : logs;
  },

  addTreatmentRecord: (userId: string, options: ProcessingOptions, format: string, dimensions: string, status: 'SUCCESS' | 'ERROR') => {
    const records: TreatmentRecord[] = JSON.parse(localStorage.getItem(TREATMENTS_KEY) || '[]');
    const newRecord: TreatmentRecord = {
      id: `TRT-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId,
      timestamp: Date.now(),
      options,
      format,
      dimensions,
      status
    };
    records.unshift(newRecord);
    localStorage.setItem(TREATMENTS_KEY, JSON.stringify(records.slice(0, 3000)));
    return newRecord.id;
  },

  getTreatments: (userId?: string): TreatmentRecord[] => {
    const records: TreatmentRecord[] = JSON.parse(localStorage.getItem(TREATMENTS_KEY) || '[]');
    return userId ? records.filter(r => r.userId === userId) : records;
  },

  getGlobalAnalytics: () => {
    const users = authService.getUsers();
    const allTreatments = authService.getTreatments();
    const allLogs = authService.getLogs();

    const premiumFeaturesCount: Record<string, number> = {
      unblurPremium: 0,
      grayscalePremium: 0,
      upscale8k: 0,
      masterPortrait: 0,
      bgRemove: 0
    };

    allTreatments.forEach(t => {
      if (t.status === 'SUCCESS') {
        if (t.options.unblurPremium) premiumFeaturesCount.unblurPremium++;
        if (t.options.grayscalePremium) premiumFeaturesCount.grayscalePremium++;
        if (t.options.upscale8k) premiumFeaturesCount.upscale8k++;
        if (t.options.masterPortrait) premiumFeaturesCount.masterPortrait++;
        if (t.options.bgRemove || t.options.removeBg) premiumFeaturesCount.bgRemove++;
      }
    });

    const packageDistribution = {
      '2K': users.filter(u => u.packageId === 'MN-PER-PHOTO-2K').length,
      '10K': users.filter(u => u.packageId === 'MN-MONTHLY-10K').length,
      '20K': users.filter(u => u.packageId === 'MN-MONTHLY-20K').length,
    };

    const paidImages = JSON.parse(localStorage.getItem(PAID_IMAGES_KEY) || '{}');
    let revenueActe = 0;
    Object.values(paidImages).forEach((ids: any) => {
      revenueActe += ids.length * 2000;
    });

    const revenueDistribution = {
      '2K': revenueActe,
      '10K': users.filter(u => u.packageId === 'MN-MONTHLY-10K' && u.status === 'ACTIVE').length * 10000,
      '20K': users.filter(u => u.packageId === 'MN-MONTHLY-20K' && u.status === 'ACTIVE').length * 20000,
    };

    const totalDownloads = allLogs.filter(l => l.type === 'DOWNLOAD').length;
    const totalGenerations = allTreatments.filter(t => t.status === 'SUCCESS').length;

    return {
      totalUsers: users.length,
      totalGenerations,
      totalDownloads,
      premiumFeaturesCount,
      packageDistribution,
      revenueDistribution,
      activeMonthly: users.filter(u => u.status === 'ACTIVE' && u.packageId?.startsWith('MN-MONTHLY')).length
    };
  },

  getWhatsAppAlertLink: (user: User, type: '80_PERCENT' | '100_PERCENT' | 'EXPIRY_SOON' | 'BLOCKED') => {
    let message = "";
    switch(type) {
      case '80_PERCENT':
        message = `MNDesign : Bonjour ${user.name}, vous avez utilisé 80 % de votre quota mensuel.`;
        break;
      case '100_PERCENT':
        message = `MNDesign : Bonjour ${user.name}, votre quota mensuel de photos est maintenant épuisé.`;
        break;
      case 'EXPIRY_SOON':
        message = `MNDesign : Bonjour ${user.name}, votre forfait arrive à expiration dans 3 jours.`;
        break;
      case 'BLOCKED':
        message = `MNDesign : Bonjour ${user.name}, votre téléchargement est temporairement désactivé (quota atteint ou forfait expiré).`;
        break;
    }
    
    authService.logActivity('ADMIN-MASTER', 'WHATSAPP_ALERT', `Alerte ${type} préparée pour ${user.name}`);
    return `https://wa.me/${user.phone}?text=${encodeURIComponent(message)}`;
  },

  getUserStats: (userId: string) => {
    const treatments = authService.getTreatments(userId);
    const logs = authService.getLogs(userId);
    return {
      totalTreatments: treatments.length,
      lastActive: logs[0]?.timestamp || null,
      successRate: treatments.length > 0 ? (treatments.filter(t => t.status === 'SUCCESS').length / treatments.length) * 100 : 0
    };
  },

  getAdminWhatsAppLink: (userId: string, userName: string) => {
    const message = encodeURIComponent(`Bonjour Admin, je souhaite activer mon forfait MNDesign.\n\nNOM: ${userName}\nID UNIQUE: ${userId}\n\nMerci de valider mon accès.`);
    return `https://wa.me/${ADMIN_PHONE}?text=${message}`;
  },

  getUserWhatsAppLink: (phone: string, code: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const message = encodeURIComponent(`👑 MNPRO-IMAGE : ACCÈS VALIDÉ\n\nVotre code d'activation unique :\n👉 ${code}\n\nUsage unique.\n\nBienvenue dans l'élite.`);
    return `https://wa.me/${cleanPhone}?text=${message}`;
  }
};
