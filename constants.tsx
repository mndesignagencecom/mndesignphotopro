import { PrintFormat, PredefinedFormat } from './types';

export const MASTER_PREMIUM_SOLIDS = [
  { id: 'ms-blue-1', name: 'Abysse Master (S)', value: '#2D3C59', description: 'Bleu technique institutionnel.' },
  { id: 'ms-blue-2', name: 'Cyan Tech (S)', value: '#00F7FF', description: 'Vibration technologique.' },
  { id: 'ms-blue-3', name: 'Nuit Master (S)', value: '#161E54', description: 'Bleu nuit impérial.' },
  { id: 'ms-blue-4', name: 'Navy Master (S)', value: '#0F2854', description: 'Marine souverain.' },
  { id: 'ms-blue-5', name: 'Acier Tech (S)', value: '#132440', description: 'Teinte acier professionnelle.' },
  { id: 'ms-green-1', name: 'Émeraude Deep (S)', value: '#0D4715', description: 'Vert émeraude profond.' },
  { id: 'ms-purple-1', name: 'Améthyste Lux (S)', value: '#85409D', description: 'Violet améthyste prestigieux.' },
  { id: 'ms-purple-2', name: 'Magenta Royal (S)', value: '#8F0177', description: 'Magenta impérial profond.' },
  { id: 'ms-red-1', name: 'Bordeaux Noir (S)', value: '#5A0E24', description: 'Bordeaux prestige sombre.' },
  { id: 'ms-neutral-1', name: 'Carbone Master (S)', value: '#222222', description: 'Neutre premium absolu.' },
  { id: 'ms-red-2', name: 'Crimson Master (S)', value: '#BF124D', description: 'Rouge impact haute fidélité.' },
  { id: 'ms-red-3', name: 'Ruby Shadow (S)', value: '#76153C', description: 'Ombre rubis sophistiquée.' },
  { id: 'ms-orange-1', name: 'Ambre Master (S)', value: '#F87B1B', description: 'Ambre chaud et énergique.' },
  { id: 'ms-red-4', name: 'Rouge Master (S)', value: '#BF092F', description: 'Éclat rouge écarlate.' },
  { id: 'ms-green-2', name: 'Teal Forest (S)', value: '#006A67', description: 'Vert forêt mystique.' },
  { id: 'ms-purple-3', name: 'Cosmic Master (S)', value: '#3E1E68', description: 'Luxe cosmique sombre.' },
  { id: 'ms-blue-6', name: 'Sky Master (S)', value: '#3396D3', description: 'Horizon bleuté master.' },
  { id: 'ms-brown-1', name: 'Oak Shadow (S)', value: '#4F200D', description: 'Ombre de chêne naturelle.' },
  { id: 'ms-red-5', name: 'Garnet Dark (S)', value: '#541212', description: 'Grenat sombre et dense.' },
  { id: 'ms-purple-4', name: 'Orchid Deep (S)', value: '#9B177E', description: 'Orchidée sombre master.' },
  { id: 'ms-red-6', name: 'Obsidian Blood (S)', value: '#3B060A', description: 'Noir obsidienne à reflet rouge.' },
  { id: 'ms-orange-2', name: 'Sunset Master (S)', value: '#E67514', description: 'Coucher de soleil éditorial.' },
  { id: 'ms-brown-2', name: 'Mahogany Master (S)', value: '#4A102A', description: 'Acajou sombre prestigieux.' }
];

export const COLOR_PALETTE = [
  { id: 'noir-absolu', name: 'Noir Absolu', value: '#000000', description: 'Noir pur mat pour un contraste infini.' },
  { id: 'gris-anthracite', name: 'Gris Anthracite', value: '#1A1A1A', description: 'Gris très sombre, élégant et sobre.' },
  { id: 'chocolat-noir', name: 'Chocolat Noir', value: '#2D1B0F', description: 'Brun profond, idéal pour les carnations ébène.' },
  { id: 'brun-terre', name: 'Brun Terre', value: '#4E342E', description: 'Brun chaud naturel, ambiance studio.' },
  { id: 'taupe-lux', name: 'Taupe Luxe', value: '#795548', description: 'Brun clair équilibré.' },
  { id: 'beige-sable', name: 'Beige Sable', value: '#D7CCC8', description: 'Teinte claire et chaleureuse.' },
  { id: 'ivoire-pro', name: 'Ivoire Pro', value: '#F5F5F0', description: 'Blanc cassé doux, style éditorial.' },
  { id: 'bleu-nuit', name: 'Bleu Nuit', value: '#0F172A', description: 'Bleu sombre prestigieux.' },
  { id: 'bordeaux-royal', name: 'Bordeaux Royal', value: '#450A0A', description: 'Rouge profond classique.' },
  { id: 'vert-emeraude', name: 'Émeraude Mat', value: '#064E3B', description: 'Vert sombre sophistiqué.' },
  { id: 'or-mndesign', name: 'Or MNDesign', value: '#BF953F', description: 'Teinte signature luxe.' },
  { id: 'platine-pur', name: 'Platine Pur', value: '#E5E4E2', description: 'Éclat métallique clair.' },
  ...MASTER_PREMIUM_SOLIDS
];

export const TEXTURE_PALETTE = [
  { id: 'velours-noir', name: 'Velours Royal Noir', value: 'texture_fabric_black', description: 'Texture textile profonde captant la lumière.' },
  { id: 'marbre-blanc', name: 'Marbre Carrare', value: 'texture_marble_white', description: 'Élégance minérale avec veines grises légères.' },
  { id: 'beton-loft', name: 'Béton Industriel', value: 'texture_concrete_grey', description: 'Style urbain moderne et brut.' },
  { id: 'bois-sombre', name: 'Noyer Sombre Luxe', value: 'texture_wood_dark', description: 'Chaleur organique et prestige.' },
  { id: 'soie-champagne', name: 'Soie Champagne', value: 'texture_silk_champagne', description: 'Reflets satinés et douceur extrême.' },
  { id: 'studio-cyclorama', name: 'Cyclorama Studio', value: 'texture_studio_wall', description: 'Mur de studio professionnel à grain fin.' },
  { id: 'cuir-ebene', name: 'Cuir Grainé Ébène', value: 'texture_leather_black', description: 'Texture riche et tactile.' },
  { id: 'papier-arche', name: 'Papier d\'Art Arche', value: 'texture_fine_art_paper', description: 'Grain papier aquarelle haut de gamme.' }
];

const generateLuxeGradients = () => {
  const grads = [];
  const themes = [
    { name: 'Signature Or', colors: ['#BF953F', '#FCF6BA', '#AA771C', '#8A6E2F'] },
    { name: 'Studio Black', colors: ['#000000', '#1A1A1A', '#2D2D2D', '#434343'] },
    { name: 'Deep Sea', colors: ['#0F172A', '#1E293B', '#334155', '#475569'] },
    { name: 'Royal Velvet', colors: ['#450A0A', '#7F1D1D', '#991B1B', '#B91C1C'] },
    { name: 'Forest Shadow', colors: ['#064E3B', '#065F46', '#059669', '#10B981'] },
    { name: 'Skin Warmth', colors: ['#2D1B0F', '#4E342E', '#795548', '#A1887F'] },
    { name: 'Nude Pearl', colors: ['#D7CCC8', '#F5F5F0', '#EFEBE9', '#D7CCC8'] },
    { name: 'Midnight Amethyst', colors: ['#2E1065', '#4C1D95', '#5B21B6', '#6D28D9'] },
    { name: 'Copper Glow', colors: ['#78350F', '#92400E', '#B45309', '#D97706'] },
    { name: 'Slate Silver', colors: ['#1E293B', '#475569', '#94A3B8', '#CBD5E1'] }
  ];

  let count = 0;
  themes.forEach((theme) => {
    for (let i = 0; i < 10; i++) {
      const c1 = theme.colors[i % theme.colors.length];
      const c2 = theme.colors[(i + 1) % theme.colors.length];
      const angle = 45 + (i * 36);
      grads.push({
        id: `grad-${count}`,
        name: `${theme.name} ${i + 1}`,
        gradient: `linear-gradient(${angle}deg, ${c1} 0%, ${c2} 100%)`,
        description: `Nuance ${theme.name} exclusive.`
      });
      count++;
    }
  });
  return grads;
};

export const MASTER_PREMIUM_GRADIENTS = [
  { id: 'm-blue-1', name: 'Abysse Master', gradient: 'linear-gradient(135deg, #2D3C59 0%, #1B2540 50%, #0F172A 100%)', description: 'Bleu technique Nixon-3D.' },
  { id: 'm-blue-2', name: 'Cyan Neon', gradient: 'linear-gradient(135deg, #00F7FF 0%, #00C2CC 50%, #007C80 100%)', description: 'Vibration tech futuriste.' },
  { id: 'm-blue-3', name: 'Nuit Master', gradient: 'linear-gradient(135deg, #161E54 0%, #0F163D 50%, #080C24 100%)', description: 'Bleu nuit impérial.' },
  { id: 'm-blue-4', name: 'Navy Master', gradient: 'linear-gradient(135deg, #0F2854 0%, #0A1C3B 50%, #050F21 100%)', description: 'Bleu marine souverain.' },
  { id: 'm-blue-5', name: 'Acier Tech', gradient: 'linear-gradient(135deg, #132440 0%, #0D1A2E 50%, #060D18 100%)', description: 'Teinte acier professionnelle.' },
  { id: 'm-blue-6', name: 'Sky Horizon', gradient: 'linear-gradient(135deg, #3396D3 0%, #1E6FA8 50%, #123E5E 100%)', description: 'Horizon bleuté master.' },
  { id: 'm-green-1', name: 'Émeraude Deep', gradient: 'linear-gradient(135deg, #0D4715 0%, #0A3310 50%, #051B08 100%)', description: 'Vert émeraude profond.' },
  { id: 'm-green-2', name: 'Teal Forest', gradient: 'linear-gradient(135deg, #006A67 0%, #004846 50%, #002423 100%)', description: 'Vert forêt mystique.' },
  { id: 'm-purple-1', name: 'Améthyste Lux', gradient: 'linear-gradient(135deg, #85409D 0%, #5F2C73 50%, #381744 100%)', description: 'Violet améthyste prestigieux.' },
  { id: 'm-purple-2', name: 'Magenta Royal', gradient: 'linear-gradient(135deg, #8F0177 0%, #660056 50%, #33002B 100%)', description: 'Magenta impérial profond.' },
  { id: 'm-purple-3', name: 'Cosmic Purple', gradient: 'linear-gradient(135deg, #3E1E68 0%, #2A1448 50%, #150A24 100%)', description: 'Luxe cosmique sombre.' },
  { id: 'm-purple-4', name: 'Deep Orchid', gradient: 'linear-gradient(135deg, #9B177E 0%, #6F105A 50%, #3A082F 100%)', description: 'Orchidée sombre master.' },
  { id: 'm-red-1', name: 'Bordeaux Noir', gradient: 'linear-gradient(135deg, #5A0E24 0%, #3F0918 50%, #1F040C 100%)', description: 'Bordeaux prestige sombre.' },
  { id: 'm-red-2', name: 'Crimson Impact', gradient: 'linear-gradient(135deg, #BF124D 0%, #8A0D38 50%, #4A061E 100%)', description: 'Rouge impact haute fidélité.' },
  { id: 'm-red-3', name: 'Ruby Shadow', gradient: 'linear-gradient(135deg, #76153C 0%, #53102A 50%, #2A0815 100%)', description: 'Ombre rubis sophistiquée.' },
  { id: 'm-red-4', name: 'Scarlet Prestige', gradient: 'linear-gradient(135deg, #BF092F 0%, #870620 50%, #450310 100%)', description: 'Éclat rouge écarlate.' },
  { id: 'm-red-5', name: 'Garnet Dark', gradient: 'linear-gradient(135deg, #541212 0%, #3B0C0C 50%, #1D0606 100%)', description: 'Grenat sombre et dense.' },
  { id: 'm-red-6', name: 'Blood Obsidian', gradient: 'linear-gradient(135deg, #3B060A 0%, #260406 50%, #120203 100%)', description: 'Noir obsidienne à reflet rouge.' },
  { id: 'm-orange-1', name: 'Energy Amber', gradient: 'linear-gradient(135deg, #F87B1B 0%, #C85F14 50%, #7A370C 100%)', description: 'Ambre chaud et énergique.' },
  { id: 'm-orange-2', name: 'Sunset Master', gradient: 'linear-gradient(135deg, #E67514 0%, #B85C0F 50%, #6F3508 100%)', description: 'Coucher de soleil éditorial.' },
  { id: 'm-brown-1', name: 'Oak Shadow', gradient: 'linear-gradient(135deg, #4F200D 0%, #351508 50%, #1A0A04 100%)', description: 'Ombre de chêne naturelle.' },
  { id: 'm-brown-2', name: 'Mahogany Master', gradient: 'linear-gradient(135deg, #4A102A 0%, #320B1D 50%, #18050E 100%)', description: 'Acajou sombre prestigieux.' },
  { id: 'm-neutral-1', name: 'Carbon Grey', gradient: 'linear-gradient(135deg, #222222 0%, #161616 50%, #0A0A0A 100%)', description: 'Neutre premium absolu.' }
];

export const GRADIENT_PALETTE = [...MASTER_PREMIUM_GRADIENTS, ...generateLuxeGradients()];

export const PREDEFINED_FORMATS: PredefinedFormat[] = [
  { id: 'a6', name: 'A6 (105x148 mm)', width: 105, height: 148, unit: 'mm', ratio: PrintFormat.PORTRAIT },
  { id: 'a5', name: 'A5 (148x210 mm)', width: 148, height: 210, unit: 'mm', ratio: PrintFormat.PORTRAIT },
  { id: 'a4', name: 'A4 (210x297 mm)', width: 210, height: 297, unit: 'mm', ratio: PrintFormat.PORTRAIT },
  { id: 'a3', name: 'A3 (297x420 mm)', width: 297, height: 420, unit: 'mm', ratio: PrintFormat.PORTRAIT },
  { id: 'a2', name: 'A2 (420x594 mm)', width: 420, height: 594, unit: 'mm', ratio: PrintFormat.PORTRAIT },
  { id: 'a1', name: 'A1 (594x841 mm)', width: 594, height: 841, unit: 'mm', ratio: PrintFormat.PORTRAIT },
  { id: '400x600', name: 'Poster (400x600 mm)', width: 400, height: 600, unit: 'mm', ratio: PrintFormat.PORTRAIT },
  { id: '500x700', name: 'Poster (500x700 mm)', width: 500, height: 700, unit: 'mm', ratio: PrintFormat.PORTRAIT },
  { id: '700x1000', name: 'Poster (700x1000 mm)', width: 700, height: 1000, unit: 'mm', ratio: PrintFormat.POSTER },
  { id: '10x15', name: 'Photo (10x15 cm)', width: 100, height: 150, unit: 'mm', ratio: PrintFormat.PORTRAIT },
  { id: '20x20', name: 'Carré (20x20 cm)', width: 200, height: 200, unit: 'mm', ratio: PrintFormat.SQUARE },
  { id: '40x40', name: 'Carré (40x40 cm)', width: 400, height: 400, unit: 'mm', ratio: PrintFormat.SQUARE },
];

export const GALLERY_ITEMS = [
  { title: "Rendu Master Pro Signature", img: "https://i.ibb.co/Y4PQxkCR/MNPRO-PRO-copy.png" },
  { title: "Rendu Master Studio Pro", img: "https://i.ibb.co/CKy1sPh0/4412.png" },
  { title: "Rendu Master I", img: "https://i.ibb.co/9kRJQn2m/MNPRO-MASTER-PSD-LAYERS-500x700mm-copy.png" },
  { title: "Rendu Master II", img: "https://i.ibb.co/Z18jw5NG/Whats-App-Image-2025-12-26-at-10-11-03-1.jpg" },
  { title: "Rendu Master III", img: "https://i.ibb.co/8DYzS3CK/Whats-App-Image-2025-12-26-at-10-11-03-2.jpg" },
  { title: "Rendu Master IV", img: "https://i.ibb.co/mKpNsd8/Whats-App-Image-2025-12-26-at-10-11-00.jpg" },
];

export const CONTACT_INFO = {
  phone1: "076 50 44 46",
  phone2: "066 24 38 44",
  waLink1: "https://wa.me/241076504446",
  waLink2: "https://wa.me/241066243844",
  iconWa: "https://i.ibb.co/TBFG5VXm/icone-du-logotype-whatsapp-app-medias-sociaux-application-reseau-marque-editoriale-populaire-illustr.avif",
  iconWaBusiness: "https://i.ibb.co/rKk7QZxD/png-transparent-whatsapp-business-bg-hd-logo-thumbnail.png",
  email: "mndesignagencecom@gmail.com"
};

export const PRINT_CONFIG = {
  bleed_mm: 3, 
  target_dpi: 300
};