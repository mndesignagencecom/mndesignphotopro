
import React from 'react';

export enum FrameStyle {
  CLASSIC = 'classic',
  MODERN = 'modern',
  MINIMALIST = 'minimalist',
  VINTAGE = 'vintage',
  LUXURY_GOLD = 'luxury_gold',
  WOOD = 'wood',
  PVC = 'pvc',
  PANEL_3D = 'panel_3d'
}

export enum PrintFormat {
  SQUARE = '1:1',
  PORTRAIT = '3:4',
  LANDSCAPE = '4:3',
  CINEMATIC = '16:9',
  POSTER = '9:16'
}

export enum Resolution {
  HD = '1K',
  ULTRA = '4K'
}

export enum SkinTone {
  AUTO = 'auto',
  FONCEE = 'foncee',
  METISSEE = 'metissee',
  CLAIRE = 'claire',
  CHOCOLAT = 'chocolat'
}

export enum GrayscalePremiumSkinType {
  CLAIRE = 'claire',
  METISSEE = 'metissee',
  FONCEE = 'foncee'
}

export interface ProcessingOptions {
  enhancer: boolean;
  restore: boolean;
  unblur: boolean;
  unblurPremium?: boolean;
  bgRemove: boolean;
  upscale: boolean;
  upscale8k?: boolean;
  removeBg?: boolean;
  grayscale?: boolean;
  grayscaleStandard?: boolean;
  grayscalePremium?: boolean;
  grayscalePremiumSkinType?: GrayscalePremiumSkinType;
  grayscalePremiumIntensity?: number;
  personalWatermarkLogo?: string;
  personalWatermarkCount?: number;
  masterPortrait?: boolean; 
  skinTone?: SkinTone; 
  chocolateGlowIntensity?: number; 
  magicEraser?: boolean; 
  removalPoint?: { x: number; y: number } | null; 
  removalDescription?: string; 
  mnproEssentiel?: boolean; 
  neuralTextureReconstruction?: boolean; 
  universalPremiumSkin?: boolean;
  // Nouvelles options Ultra-Premium
  brightness?: number; 
  dodgeBurnIntensity?: number;
  smartAlphaPro?: boolean;
  applySignature?: boolean; // Nouvelle option pour gérer la signature
}

export interface FrameOption {
  id: FrameStyle;
  name: string;
  description: string;
  price: string;
}

export interface Step {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export interface PredefinedFormat {
  id: string;
  name: string;
  width: number;
  height: number;
  unit: 'mm' | 'cm';
  ratio: PrintFormat;
}

export type ActivityType = 'LOGIN' | 'WORKSHOP_ACCESS' | 'DOWNLOAD' | 'PRINT_EXPORT' | 'SECURITY_VIEW' | 'TRIAL_USED' | 'PAYMENT_ACTE' | 'UNBLUR_PREMIUM_USE' | 'MASTER_PORTRAIT_USE' | 'WHATSAPP_ALERT';

export interface ActivityLog {
  id: string;
  userId: string;
  type: ActivityType;
  timestamp: number;
  details: string;
}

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

export interface TreatmentRecord {
  id: string;
  userId: string;
  timestamp: number;
  options: ProcessingOptions;
  format: string;
  dimensions: string;
  status: 'SUCCESS' | 'ERROR';
  isPaid?: boolean;
}
