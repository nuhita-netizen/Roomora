import type { ThemeOption, DemoRoom, SourcedProduct } from '../types';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'modern-indian-minimalist',
    name: 'Modern Indian Minimalist',
    subtitle: 'Warm Teak, Rattan & Khadi',
    description: 'Harmonious blend of warm Burmese teakwood, woven cane, brass jali accents, and neutral handspun fabrics.',
    accent: '#c86446',
    materials: ['Teakwood', 'Natural Cane', 'Aged Brass', 'Khadi Linen'],
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80'
  },
  {
    id: 'heritage-haveli',
    name: 'Royal Heritage & Haveli',
    subtitle: 'Carved Wood, Indigo & Jali',
    description: 'Regal Indian grandeur with intricate archways, antique copper, block-print textiles, and traditional diwan seating.',
    accent: '#8b2635',
    materials: ['Rosewood', 'Hand-hammered Copper', 'Block Prints', 'Carved Jali'],
    image: 'https://images.unsplash.com/photo-1598928506311-c55dd1b31120?w=600&q=80'
  },
  {
    id: 'japandi-zen',
    name: 'Japandi Calm',
    subtitle: 'Wabi-Sabi Muted Oak',
    description: 'Nordic minimalism meets Japanese organic tranquility with clean horizontal lines and unlacquered raw textures.',
    accent: '#5a6b5c',
    materials: ['Light Ash', 'Textured Ceramic', 'Rice Paper', 'Raw Cotton'],
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600&q=80'
  },
  {
    id: 'terracotta-boho',
    name: 'Terracotta Earth & Clay',
    subtitle: 'Earthy Clay & Jute Greens',
    description: 'Warm earthen potteries, sun-baked terracotta tile tones, jute dhurries, and lush cascading Indian flora.',
    accent: '#b85d34',
    materials: ['Fired Terracotta', 'Handwoven Jute', 'Cane Rattan', 'Fiddle Leaf'],
    image: 'https://images.unsplash.com/photo-1615873968403-89e068629265?w=600&q=80'
  },
  {
    id: 'contemporary-luxury',
    name: 'Contemporary Luxe',
    subtitle: 'Fluted Marble & Brushed Brass',
    description: 'Sleek architectural lines with ambient cove lighting, fluted Italian marble, and jewel-toned velvet upholstery.',
    accent: '#1e3a5f',
    materials: ['Statuario Marble', 'Brushed Brass', 'Fluted Wood', 'Velvet'],
    image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=600&q=80'
  }
];

export const DEMO_ROOMS: DemoRoom[] = [
  {
    id: 'living-unfurnished',
    name: 'Bengaluru 3BHK Living Room',
    roomType: 'Living Room',
    originalImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&q=80',
    sampleGeneratedImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80',
    description: 'Empty living hall with neutral tile floor and east-facing balcony light.'
  },
  {
    id: 'bedroom-dull',
    name: 'Compact Master Bedroom',
    roomType: 'Master Bedroom',
    originalImage: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=1200&q=80',
    sampleGeneratedImage: 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=1200&q=80',
    description: 'Standard builder-finish bedroom requiring storage, acoustic panelling & mood lighting.'
  },
  {
    id: 'dining-balcony',
    name: 'Sunlit Verandah & Dining',
    roomType: 'Balcony / Verandah',
    originalImage: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80',
    sampleGeneratedImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80',
    description: 'Semi-open courtyard space designed for morning chai and evening entertaining.'
  }
];

// Matrix mapping [demoRoomId][themeId] to high-resolution theme-calibrated redesigned room image
export const THEME_ROOM_PREVIEWS: Record<string, Record<string, string>> = {
  'living-unfurnished': {
    'modern-indian-minimalist': 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80',
    'heritage-haveli': 'https://images.unsplash.com/photo-1598928506311-c55dd1b31120?w=1200&q=80',
    'japandi-zen': 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80',
    'terracotta-boho': 'https://images.unsplash.com/photo-1615873968403-89e068629265?w=1200&q=80',
    'contemporary-luxury': 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80'
  },
  'bedroom-dull': {
    'modern-indian-minimalist': 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=1200&q=80',
    'heritage-haveli': 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80',
    'japandi-zen': 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=1200&q=80',
    'terracotta-boho': 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=1200&q=80',
    'contemporary-luxury': 'https://images.unsplash.com/photo-1540518614846-7ede433c4550?w=1200&q=80'
  },
  'dining-balcony': {
    'modern-indian-minimalist': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80',
    'heritage-haveli': 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1200&q=80',
    'japandi-zen': 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=1200&q=80',
    'terracotta-boho': 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&q=80',
    'contemporary-luxury': 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80'
  }
};

// Signature palette per theme
export const THEME_COLOUR_PRESETS: Record<string, string> = {
  'modern-indian-minimalist': 'Warm Terracotta, Teakwood Amber, Raw Linen, Brass',
  'heritage-haveli': 'Royal Indigo, Antique Copper, Marigold, Carved Rosewood',
  'japandi-zen': 'Muted Oak, Cream Washi, Raw Linen, Charcoal',
  'terracotta-boho': 'Baked Terracotta, Olive Clay, Handwoven Jute, Brass',
  'contemporary-luxury': 'Statuario White Marble, Emerald Velvet, Brushed Brass'
};

interface ProductCatalogTemplate {
  name: string;
  category: 'Seating' | 'Lighting' | 'Rugs & Decor' | 'Tables';
  material: string;
  image_url: string;
  description: string;
  hotspot: { x: number; y: number };
  vendorsByTier: {
    budget: string;      // <= 75K
    balanced: string;    // 75K - 200K
    premium: string;     // 200K - 500K
    luxury: string;      // > 500K
  };
}

const THEME_CATALOGS: Record<string, ProductCatalogTemplate[]> = {
  'japandi-zen': [
    {
      name: 'Wabi-Sabi Ashwood Lounge Chair',
      category: 'Seating',
      material: 'Solid White Ash & Unbleached Linen',
      image_url: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&q=80',
      description: 'Low-slung minimalist lounge chair celebrating unlacquered natural wood grain.',
      hotspot: { x: 30, y: 68 },
      vendorsByTier: {
        budget: 'Urban Ladder Studio',
        balanced: 'Orange Tree',
        premium: 'Phantom Hands',
        luxury: 'Phantom Hands Atelier'
      }
    },
    {
      name: 'Fluted Washi Paper Pendant Light',
      category: 'Lighting',
      material: 'Handmade Rice Paper & Pale Oak',
      image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&q=80',
      description: 'Diffused organic lighting casting tranquil, glare-free ambient shadows.',
      hotspot: { x: 50, y: 22 },
      vendorsByTier: {
        budget: 'The Purple Turtles',
        balanced: 'The Purple Turtles',
        premium: 'The Purple Turtles Studio',
        luxury: 'The Purple Turtles Bespoke'
      }
    },
    {
      name: 'Hand-Ribbed Natural Wool & Jute Mat',
      category: 'Rugs & Decor',
      material: 'Un-dyed New Zealand Wool & Jute',
      image_url: 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=400&q=80',
      description: 'Textured horizontal ribbed weave offering natural acoustic warmth.',
      hotspot: { x: 50, y: 84 },
      vendorsByTier: {
        budget: 'Bare Gilt',
        balanced: 'Jaipur Rugs',
        premium: 'Obeetee Zen',
        luxury: 'Obeetee Couture'
      }
    },
    {
      name: 'Minimalist Ash Low Platform Table',
      category: 'Tables',
      material: 'Light Ash Wood with Beveled Edge',
      image_url: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=400&q=80',
      description: 'Clean architectural low coffee table with rounded chamfered corners.',
      hotspot: { x: 68, y: 72 },
      vendorsByTier: {
        budget: 'IKEA India',
        balanced: 'Gulmohar Lane',
        premium: 'Sarita Handa',
        luxury: 'Rooshad Shroff'
      }
    }
  ],
  'heritage-haveli': [
    {
      name: 'Carved Sheesham Jharokha Lounger',
      category: 'Seating',
      material: 'Hand-carved Sheesham & Raw Silk',
      image_url: 'https://images.unsplash.com/photo-1580481077195-c3a821a58875?w=400&q=80',
      description: 'Traditional royal Indian diwan seating with hand-carved arch details.',
      hotspot: { x: 30, y: 68 },
      vendorsByTier: {
        budget: 'FabIndia Home',
        balanced: 'Alankaram',
        premium: 'Phantom Hands Heritage',
        luxury: 'Rooshad Shroff Heritage'
      }
    },
    {
      name: 'Hand-Hammered Antique Copper Lantern',
      category: 'Lighting',
      material: 'Solid Hammered Copper & Glass',
      image_url: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&q=80',
      description: 'Moradabad artisan lantern producing intricate haveli light projections.',
      hotspot: { x: 50, y: 22 },
      vendorsByTier: {
        budget: 'Pepperfry Rajasthani',
        balanced: 'Orange Tree Heritage',
        premium: 'Orange Tree Studio',
        luxury: 'Orange Tree Bespoke'
      }
    },
    {
      name: 'Jaipur Indigo Floral Hand-Knotted Rug',
      category: 'Rugs & Decor',
      material: 'Hand-Spun Wool & Natural Indigo Dye',
      image_url: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=400&q=80',
      description: 'Regal floral motifs inspired by Rajasthan’s historic palace fresco art.',
      hotspot: { x: 50, y: 84 },
      vendorsByTier: {
        budget: 'Jaipur Craft Co.',
        balanced: 'Jaipur Rugs',
        premium: 'Jaipur Rugs Heritage',
        luxury: 'Jaipur Rugs Royal KPSI'
      }
    },
    {
      name: 'Brass Inlaid Rosewood Chowki Table',
      category: 'Tables',
      material: 'Solid Indian Rosewood & Brass Wire',
      image_url: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=400&q=80',
      description: 'Intricate brass wire inlay crafted by master artisans from Hoshiarpur.',
      hotspot: { x: 68, y: 72 },
      vendorsByTier: {
        budget: 'Chumbak Crafts',
        balanced: 'WoodenStreet Studio',
        premium: 'Sarita Handa Heritage',
        luxury: 'Scarlet Splendour'
      }
    }
  ],
  'terracotta-boho': [
    {
      name: 'Natural Woven Cane & Rattan Chair',
      category: 'Seating',
      material: 'Natural Rattan & Organic Cotton',
      image_url: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=400&q=80',
      description: 'Bohemian curved rattan chair evoking Kerala verandah aesthetics.',
      hotspot: { x: 30, y: 68 },
      vendorsByTier: {
        budget: 'Westside Home',
        balanced: 'WoodenStreet Earth',
        premium: 'Phantom Hands',
        luxury: 'Phantom Hands Atelier'
      }
    },
    {
      name: 'Hand-Thrown Terracotta Arc Pendant',
      category: 'Lighting',
      material: 'Fired Red Terracotta Clay & Brass',
      image_url: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&q=80',
      description: 'Earthy clay bell light crafted by traditional studio potters.',
      hotspot: { x: 50, y: 22 },
      vendorsByTier: {
        budget: 'Ellementry Earth',
        balanced: 'Orange Tree Earth',
        premium: 'Claymen Studio',
        luxury: 'Claymen Bespoke'
      }
    },
    {
      name: 'Handwoven Terracotta Jute Dhurrie',
      category: 'Rugs & Decor',
      material: 'Natural Jute, Hemp & Blended Wool',
      image_url: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=400&q=80',
      description: 'Sun-baked terracotta tile tone flatweave with natural fringe borders.',
      hotspot: { x: 50, y: 84 },
      vendorsByTier: {
        budget: 'FabIndia Jute',
        balanced: 'Jaipur Rugs Terre',
        premium: 'Obeetee Terre',
        luxury: 'Obeetee Couture'
      }
    },
    {
      name: 'Reclaimed Raw Teak Sawn Table',
      category: 'Tables',
      material: 'Reclaimed Indian Teakwood',
      image_url: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=400&q=80',
      description: 'Warm organic textured coffee table preserving raw natural wood grain.',
      hotspot: { x: 68, y: 72 },
      vendorsByTier: {
        budget: 'Pepperfry Earth',
        balanced: 'Gulmohar Lane',
        premium: 'Sarita Handa Earth',
        luxury: 'Rooshad Shroff'
      }
    }
  ],
  'contemporary-luxury': [
    {
      name: 'Emerald Velvet Lounge Chair',
      category: 'Seating',
      material: 'Jewel Velvet & Brushed Brass',
      image_url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&q=80',
      description: 'Sculptural velvet armchair with brushed brass foot caps.',
      hotspot: { x: 30, y: 68 },
      vendorsByTier: {
        budget: 'Urban Ladder Luxe',
        balanced: 'Gulmohar Lane',
        premium: 'Gulmohar Lane Studio',
        luxury: 'Gulmohar Lane Bespoke'
      }
    },
    {
      name: 'Brushed Brass Multi-Globe Chandelier',
      category: 'Lighting',
      material: 'Solid Brushed Brass & Opal Glass',
      image_url: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&q=80',
      description: 'Modern linear architectural lighting with soft diffused warm glow.',
      hotspot: { x: 50, y: 22 },
      vendorsByTier: {
        budget: 'Pepperfry Luxe',
        balanced: 'White Teak Company',
        premium: 'White Teak Studio',
        luxury: 'White Teak Atelier'
      }
    },
    {
      name: 'Luster Viscose & Pure Wool Carpet',
      category: 'Rugs & Decor',
      material: 'Bamboo Silk & New Zealand Wool',
      image_url: 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=400&q=80',
      description: 'Subtle metallic sheen reflecting cove lighting across modern interiors.',
      hotspot: { x: 50, y: 84 },
      vendorsByTier: {
        budget: 'Home Centre Luxe',
        balanced: 'Jaipur Rugs Luxe',
        premium: 'Obeetee Couture',
        luxury: 'Obeetee Royal Silk'
      }
    },
    {
      name: 'Fluted Marble & Brass Center Table',
      category: 'Tables',
      material: 'Italian Bidasar Marble & Steel Frame',
      image_url: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=400&q=80',
      description: 'Honed natural marble top with fluted architectural detailing.',
      hotspot: { x: 68, y: 72 },
      vendorsByTier: {
        budget: 'Wakefit Marble',
        balanced: 'WoodenStreet Luxe',
        premium: 'Sarita Handa Marble',
        luxury: 'Scarlet Splendour'
      }
    }
  ],
  'modern-indian-minimalist': [
    {
      name: 'Chandigarh Cane & Teak Armchair',
      category: 'Seating',
      material: 'Burma Teak & Natural Vienna Cane',
      image_url: 'https://images.unsplash.com/photo-1580481077195-c3a821a58875?w=400&q=80',
      description: 'Handcrafted solid teak frame with natural hand-woven cane mesh.',
      hotspot: { x: 30, y: 68 },
      vendorsByTier: {
        budget: 'Urban Ladder',
        balanced: 'WoodenStreet Studio',
        premium: 'Phantom Hands',
        luxury: 'Phantom Hands Atelier'
      }
    },
    {
      name: 'Moradabad Brass Jali Pendant Light',
      category: 'Lighting',
      material: 'Solid Hand-Spun Brass',
      image_url: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&q=80',
      description: 'Perforated brass dome casting intricate Indian geometric shadow patterns.',
      hotspot: { x: 50, y: 22 },
      vendorsByTier: {
        budget: 'Pepperfry Craft',
        balanced: 'Orange Tree',
        premium: 'Orange Tree Studio',
        luxury: 'Orange Tree Bespoke'
      }
    },
    {
      name: 'Jaipur Hand-Tufted Terracotta Dhurrie',
      category: 'Rugs & Decor',
      material: '100% Pure Wool & Cotton Base',
      image_url: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=400&q=80',
      description: 'New Zealand blended wool hand-tufted in modern geometric terracotta motifs.',
      hotspot: { x: 50, y: 84 },
      vendorsByTier: {
        budget: 'FabIndia Home',
        balanced: 'Jaipur Rugs',
        premium: 'Obeetee Heritage',
        luxury: 'Jaipur Rugs Royal'
      }
    },
    {
      name: 'Live Edge Sheesham Coffee Table',
      category: 'Tables',
      material: 'Natural Indian Rosewood (Sheesham)',
      image_url: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=400&q=80',
      description: 'Organic live-edge Indian rosewood with matte black steel hairpin legs.',
      hotspot: { x: 68, y: 72 },
      vendorsByTier: {
        budget: 'Wakefit Sheesham',
        balanced: 'WoodenStreet',
        premium: 'Sarita Handa',
        luxury: 'Rooshad Shroff'
      }
    }
  ]
};

// Generates theme-accurate, budget-constrained furniture items where (Subtotal + 18% GST) <= budget
export function getSourcedProductsForThemeAndBudget(themeId: string, budget: number): SourcedProduct[] {
  const safeBudget = Math.max(25000, Number(budget) || 50000);
  const catalog = THEME_CATALOGS[themeId] || THEME_CATALOGS['modern-indian-minimalist'];

  // Determine vendor tier based on allocated budget
  let tierKey: 'budget' | 'balanced' | 'premium' | 'luxury' = 'budget';
  if (safeBudget > 500000) {
    tierKey = 'luxury';
  } else if (safeBudget > 200000) {
    tierKey = 'premium';
  } else if (safeBudget > 75000) {
    tierKey = 'balanced';
  }

  // Calculate net furniture budget so that (Subtotal + 18% GST) <= safeBudget
  // Subtotal * 1.18 <= safeBudget  ==>  Subtotal <= Math.floor(safeBudget / 1.18)
  const netFurnitureBudget = Math.floor(safeBudget / 1.18);

  // Proportional category weight allocation (Sums to 100%)
  const weights = [0.40, 0.28, 0.18, 0.14]; // Seating: 40%, Rug: 28%, Lighting: 18%, Table: 14%

  let allocatedSum = 0;
  const amounts = catalog.map((_, index) => {
    if (index === catalog.length - 1) {
      // Final item takes exact remainder to ensure perfect match
      return Math.max(1500, netFurnitureBudget - allocatedSum);
    }
    const rawAmount = Math.floor((netFurnitureBudget * weights[index]) / 100) * 100;
    const cleanAmount = Math.max(1500, rawAmount);
    allocatedSum += cleanAmount;
    return cleanAmount;
  });

  return catalog.map((item, index) => ({
    id: index + 1,
    name: item.name,
    category: item.category,
    vendor_name: item.vendorsByTier[tierKey],
    amount: amounts[index],
    image_url: item.image_url,
    description: item.description,
    material: item.material,
    deliveryDays: tierKey === 'luxury' ? '10-14 days across India' : '4-7 days across India',
    hotspot: item.hotspot
  }));
}

export const DEFAULT_SOURCED_PRODUCTS: SourcedProduct[] = getSourcedProductsForThemeAndBudget(
  'modern-indian-minimalist',
  350000
);

export const DEFAULT_DETECTED_OBJECTS: import('../types').DetectedObject[] = [
  {
    id: 'obj-sofa',
    name: 'Main Living Sofa',
    category: 'Seating',
    confidence: 97,
    region: { x: 18, y: 46, width: 62, height: 38 },
    action: 'replace',
    notes: 'Standard 3-seater fabric sofa to be replaced with handcrafted artisan seating'
  },
  {
    id: 'obj-table',
    name: 'Center Coffee Table',
    category: 'Tables',
    confidence: 93,
    region: { x: 36, y: 66, width: 28, height: 20 },
    action: 'restyle',
    notes: 'Low wooden coffee table to be restyled with natural stone or teak finish'
  },
  {
    id: 'obj-rug',
    name: 'Floor Area Rug',
    category: 'Rugs & Decor',
    confidence: 95,
    region: { x: 14, y: 60, width: 72, height: 36 },
    action: 'replace',
    notes: 'Worn floor textile to be replaced with hand-tufted wool/jute dhurrie'
  },
  {
    id: 'obj-light',
    name: 'Ceiling Pendant Light',
    category: 'Lighting',
    confidence: 89,
    region: { x: 42, y: 6, width: 18, height: 24 },
    action: 'replace',
    notes: 'Basic ceiling fixture to be upgraded to brass or washi pendant'
  },
  {
    id: 'obj-curtains',
    name: 'Window Drapes & Curtains',
    category: 'Windows & Walls',
    confidence: 91,
    region: { x: 74, y: 12, width: 22, height: 76 },
    action: 'keep',
    notes: 'Natural light source and window frame kept structurally intact'
  },
  {
    id: 'obj-wall',
    name: 'Accent Wall Surface',
    category: 'Windows & Walls',
    confidence: 86,
    region: { x: 18, y: 16, width: 34, height: 28 },
    action: 'keep',
    notes: 'Structural wall architecture frozen'
  }
];

export function getDetectedObjectsForRoom(demoId?: string): import('../types').DetectedObject[] {
  // If bedroom, provide bed-centric detections
  if (demoId === 'bedroom-1') {
    return [
      {
        id: 'obj-bed',
        name: 'Master Bed Frame & Headboard',
        category: 'Seating',
        confidence: 98,
        region: { x: 22, y: 40, width: 56, height: 48 },
        action: 'replace',
        notes: 'Low-profile teak bed frame with cane woven headboard'
      },
      {
        id: 'obj-bedside',
        name: 'Nightstand Table',
        category: 'Tables',
        confidence: 91,
        region: { x: 12, y: 55, width: 14, height: 26 },
        action: 'restyle',
        notes: 'Solid sheesham nightstand with brass knobs'
      },
      {
        id: 'obj-rug',
        name: 'Bedside Wool Runner',
        category: 'Rugs & Decor',
        confidence: 94,
        region: { x: 18, y: 70, width: 64, height: 26 },
        action: 'replace',
        notes: 'Hand-tufted organic wool runner'
      },
      {
        id: 'obj-light',
        name: 'Bedside Sconce Lighting',
        category: 'Lighting',
        confidence: 88,
        region: { x: 44, y: 10, width: 16, height: 22 },
        action: 'replace',
        notes: 'Warm ambient brass wall sconce'
      },
      {
        id: 'obj-curtains',
        name: 'Balcony Sheer Curtains',
        category: 'Windows & Walls',
        confidence: 92,
        region: { x: 76, y: 14, width: 20, height: 74 },
        action: 'keep',
        notes: 'Preserve natural daylighting and window apertures'
      }
    ];
  }

  // Default living room detections
  return JSON.parse(JSON.stringify(DEFAULT_DETECTED_OBJECTS));
}

export const INDIAN_VENDOR_STUDIOS: import('../types').VendorStudio[] = [
  {
    id: 'phantom-hands',
    name: 'Phantom Hands',
    city: 'Bengaluru',
    specialty: 'Chandigarh Cane & Burma Teak',
    category: 'Seating',
    rating: 4.9,
    leadTime: '6–10 days',
    tier: 'Atelier',
    avatarBg: '#DCE5CC',
    initials: 'PH',
    imageUrl: 'https://images.unsplash.com/photo-1580481077195-c3a821a58875?w=300&q=80',
    featuredItem: 'Chandigarh Cane Armchair'
  },
  {
    id: 'jaipur-rugs',
    name: 'Jaipur Rugs',
    city: 'Jaipur',
    specialty: 'Hand-Knotted Wool Dhurries',
    category: 'Rugs & Decor',
    rating: 4.9,
    leadTime: '4–7 days',
    tier: 'Curated',
    avatarBg: '#EFE3CC',
    initials: 'JR',
    imageUrl: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=300&q=80',
    featuredItem: 'Terracotta Hand-Tufted Rug'
  },
  {
    id: 'orange-tree',
    name: 'Orange Tree',
    city: 'Jodhpur',
    specialty: 'Moradabad Brass & Jali Lights',
    category: 'Lighting',
    rating: 4.8,
    leadTime: '4–6 days',
    tier: 'Curated',
    avatarBg: '#EAE0C8',
    initials: 'OT',
    imageUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=300&q=80',
    featuredItem: 'Brass Jali Pendant Lamp'
  },
  {
    id: 'sarita-handa',
    name: 'Sarita Handa',
    city: 'New Delhi',
    specialty: 'Artisanal Tables & Linen',
    category: 'Tables',
    rating: 4.8,
    leadTime: '7–12 days',
    tier: 'Atelier',
    avatarBg: '#E3DEC8',
    initials: 'SH',
    imageUrl: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=300&q=80',
    featuredItem: 'Live-Edge Sheesham Table'
  },
  {
    id: 'obeetee',
    name: 'Obeetee',
    city: 'Mirzapur',
    specialty: 'Heritage Wool & Silk Carpets',
    category: 'Rugs & Decor',
    rating: 4.9,
    leadTime: '5–8 days',
    tier: 'Atelier',
    avatarBg: '#D8E1CC',
    initials: 'OB',
    imageUrl: 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=300&q=80',
    featuredItem: 'Ribbed Natural Wool Mat'
  },
  {
    id: 'gulmohar-lane',
    name: 'Gulmohar Lane',
    city: 'Jaipur',
    specialty: 'Handcrafted Sofas & Loungers',
    category: 'Seating',
    rating: 4.7,
    leadTime: '8–14 days',
    tier: 'Curated',
    avatarBg: '#EFE5D4',
    initials: 'GL',
    imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&q=80',
    featuredItem: 'Linen Slipcover Lounge Chair'
  },
  {
    id: 'purple-turtles',
    name: 'Purple Turtles',
    city: 'Bengaluru',
    specialty: 'Washi & Terracotta Luminaires',
    category: 'Lighting',
    rating: 4.8,
    leadTime: '3–5 days',
    tier: 'Essential',
    avatarBg: '#E7E4CE',
    initials: 'PT',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=300&q=80',
    featuredItem: 'Fluted Washi Pendant'
  },
  {
    id: 'woodenstreet',
    name: 'WoodenStreet',
    city: 'Udaipur',
    specialty: 'Solid Sheesham & Teak Craft',
    category: 'Tables',
    rating: 4.6,
    leadTime: '4–7 days',
    tier: 'Essential',
    avatarBg: '#E4DAC2',
    initials: 'WS',
    imageUrl: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=300&q=80',
    featuredItem: 'Sheesham Coffee Table'
  }
];

export const DAILY_DESIGN_TIPS: string[] = [
  'Keep 30% of your floor area open around a rug so natural daylight reflects cleanly across the room.',
  'Pair warm 2700K brass pendant lighting with raw cane and teak to create calm evening depth.',
  'Lock existing window frames and doorways before inpainting so shadows stay physically accurate.',
  'Allocate ~40% of your budget to anchor seating and ~28% to a hand-knotted rug that unifies the palette.',
  'Mix one heritage craft piece (like Moradabad brass) with clean contemporary silhouettes for timeless balance.'
];

export const DEFAULT_DESIGN_NOTES: import('../types').DesignNote[] = [
  {
    id: 'note-ideas',
    title: 'Room Ideas',
    category: 'Ideas',
    accentIcon: '🌿',
    items: [
      'Create a warm reading nook near the east window',
      'Swap bulky coffee table for low live-edge sheesham'
    ]
  },
  {
    id: 'note-sourcing',
    title: 'Sourcing & Budget Goals',
    category: 'Sourcing',
    accentIcon: '🏺',
    items: [
      'Keep total vendor BOM + 18% GST strictly within ceiling',
      'Prioritize Bengaluru & Jaipur artisan studios with < 7 day delivery'
    ]
  },
  {
    id: 'note-vision',
    title: 'Dream Space Vision',
    category: 'Vision',
    accentIcon: '🪶',
    items: [
      'A serene, sunlit room blending organic Indian craft, warm linen, and tactile wood grain'
    ]
  }
];

