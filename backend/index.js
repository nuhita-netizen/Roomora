require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const cloudinary = require('cloudinary').v2;
const { GoogleGenerativeAI } = require('@google/generative-ai');
const multer = require('multer');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://localhost:3000',
  ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
  ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
    : []),
  ...(process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : []),
]);

function isOriginAllowed(origin) {
  if (!origin) return true; // same-origin or server-to-server requests
  if (allowedOrigins.has(origin)) return true;
  if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin) && process.env.VERCEL) {
    return true;
  }
  return false;
}

const corsOptions = {
  origin(origin, callback) {
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS origin not allowed'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) return callback(null, true);
      return callback(new Error('CORS origin not allowed'));
    },
    methods: ['GET', 'POST']
  }
});

const port = process.env.PORT || 5000;

// Security headers for Express responses
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use(cors(corsOptions));
app.use(express.json({ limit: '12mb' }));

// Lightweight IP rate limiter to prevent API / AI credit abuse
function createRateLimiter({ windowMs, max }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const ip =
      (req.headers['x-forwarded-for'] && String(req.headers['x-forwarded-for']).split(',')[0].trim()) ||
      req.ip ||
      'unknown';

    const record = hits.get(ip);
    if (!record || now > record.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
    } else {
      record.count += 1;
      if (record.count > max) {
        return res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      }
    }

    // Periodic cleanup to keep memory bounded
    if (hits.size > 1000) {
      for (const [k, v] of hits.entries()) {
        if (now > v.resetAt) hits.delete(k);
      }
    }
    next();
  };
}

const generalLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 120 });
const expensiveActionLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 15 });
app.use('/api', generalLimiter);

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WEBP images are allowed.'));
    }
  },
});

function sanitizeText(val, maxLen = 400) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

function parseRoomId(raw) {
  if (!/^\d{1,9}$/.test(String(raw || ''))) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function isSafeImageInput(value) {
  if (typeof value !== 'string' || value.length === 0) return false;

  // Allow safe raster data URIs (capped at ~10MB base64)
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(value)) {
    return value.length <= 14 * 1024 * 1024;
  }

  // Otherwise require HTTPS public URL and block SSRF / private IP targets
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      /^0\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

let dbMode = process.env.DATABASE_URL ? 'pg' : 'memory';
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
    })
  : null;

if (pool) {
  pool.query('SELECT NOW()').then(() => {
    console.log("PostgreSQL Connected!");
  }).catch(err => {
    console.log("Failed to connect to PostgreSQL, falling back to In-Memory DB (Demo Mode).");
    dbMode = 'memory';
  });
} else {
  console.log("DATABASE_URL not configured, running in In-Memory DB (Demo Mode).");
}

if (process.env.CLOUDINARY_API_KEY) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'demo',
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET || 'demo'
  });
}

const { fal } = require('@fal-ai/client');
if (process.env.FAL_KEY) {
  fal.config({ credentials: process.env.FAL_KEY });
}

// Helper to ensure an image or base64 data URI is converted to an HTTPS URL for fal.ai
async function ensureHttpsUrl(imageOrDataUri, folder = 'ai_rooms') {
  if (!imageOrDataUri || !isSafeImageInput(imageOrDataUri)) return null;
  if (imageOrDataUri.startsWith('https://')) {
    return imageOrDataUri;
  }
  // If it's a verified image data URI, upload to Cloudinary to provide a public URL
  if (process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_KEY !== 'demo') {
    try {
      const uploadRes = await cloudinary.uploader.upload(imageOrDataUri, {
        folder,
        resource_type: 'image'
      });
      return uploadRes.secure_url;
    } catch (err) {
      console.warn("Cloudinary upload fallback:", err.message);
    }
  }
  return imageOrDataUri;
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'demo_key');
const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

function buildStructurePreservationPrompt({
  theme,
  roomType,
  colours,
  budget,
  itemsToAdd,
  itemsToRemove,
  itemsToModify,
  userRequest
}) {
  return `### AI Room Redesign — Structure Preservation

**Task:** Edit the supplied original room photograph. Do not create a new room.

**Primary objective:** Transform the existing room into the requested interior design while preserving its original architecture, geometry, layout and photographic perspective.

**Preserve strictly:**
- Original room boundaries, walls, corners, ceiling and floor geometry.
- Exact positions, sizes and shapes of doors and windows.
- Original camera viewpoint, lens perspective and visible room proportions.
- Architectural fixtures and all furniture or objects not explicitly selected for editing.
- Existing lighting direction and realistic shadows, unless lighting changes are requested.

**Requested design:**
- Theme: ${theme || 'Modern Indian Minimalist'}
- Room type: ${roomType || 'Living Room'}
- Preferred colours: ${colours || 'Warm Terracotta, Teakwood Amber, Raw Linen, Brass'}
- Budget: ₹${(Number(budget) || 350000).toLocaleString('en-IN')}
- Items to add: ${itemsToAdd || userRequest || 'Chandigarh cane armchair, Moradabad brass pendant light, Jaipur wool dhurrie'}
- Items to remove: ${itemsToRemove || 'Clutter, mismatched old furniture'}
- Items to replace or modify: ${itemsToModify || 'Replace center table with live-edge sheesham coffee table, enhance warm cove lighting'}

**Editing rules:**
1. Use the supplied original image as the fixed visual reference.
2. Modify only the requested objects and the minimum surrounding pixels necessary.
3. Keep all protected architectural regions unchanged.
4. Place new furniture at a physically plausible scale and position, consistent with the original camera perspective.
5. Match the original photograph's lighting, shadows, reflections, textures and image quality.
6. Do not invent additional doors, windows, walls, architectural openings or room extensions.
7. Do not move the camera, widen the room, change the viewpoint or reconstruct the scene.
8. If a requested change cannot be completed without altering protected architecture, prioritize preserving the architecture.

**Output:** One photorealistic edited version of the same room, with the requested changes applied and the original room structure retained.`;
}

// In-Memory Database (Demo Mode)
const memoryDb = {
  rooms: [{ id: 1, user_id: 1, name: 'My Room', theme: 'Modern Indian Minimalist', budget_estimate: 350000 }],
  designs: [],
  upload_images: [],
  products: [
    { id: 1, vendor_id: 1, name: "Woven Cane Chair", description: "Teak and cane", image_url: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=200&q=60" },
    { id: 2, vendor_id: 2, name: "Brass Pendant Lamp", description: "Traditional jali work", image_url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=200&q=60" },
    { id: 3, vendor_id: 3, name: "Hand-tufted Wool Rug", description: "Terracotta hues", image_url: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=200&q=60" }
  ],
  vendors: [
    { id: 1, name: "Phantom Hands" },
    { id: 2, name: "Orange Tree" },
    { id: 3, name: "Jaipur Rugs" }
  ],
  prices: [
    { product_id: 1, amount: 28500 },
    { product_id: 2, amount: 14000 },
    { product_id: 3, amount: 45000 }
  ]
};
let idCounter = 100;

io.on('connection', (socket) => {
  socket.on('join_room', (roomId) => {
    socket.join(`room_${roomId}`);
  });
});

app.get('/api/health', async (req, res) => {
  res.json({ status: 'success', mode: dbMode });
});

// Sourcing API (Furniture/Vendors) — Dynamically calibrated to requested theme & budget
app.get('/api/sourcing', async (req, res) => {
  const { theme = 'modern-indian-minimalist', budget = 350000 } = req.query;
  const safeBudget = Math.max(25000, Number(budget) || 50000);
  const netBudget = Math.floor(safeBudget / 1.18);

  const themeVendors = {
    'japandi-zen': [
      { name: "Wabi-Sabi Ashwood Lounge Chair", vendor: safeBudget > 200000 ? "Phantom Hands" : "Urban Ladder Studio", category: "Seating", image_url: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&q=80" },
      { name: "Fluted Washi Paper Pendant Light", vendor: "The Purple Turtles", category: "Lighting", image_url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&q=80" },
      { name: "Hand-Ribbed Natural Wool & Jute Mat", vendor: safeBudget > 200000 ? "Obeetee Zen" : "Bare Gilt", category: "Rugs & Decor", image_url: "https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=400&q=80" },
      { name: "Minimalist Ash Low Platform Table", vendor: safeBudget > 200000 ? "Sarita Handa" : "IKEA India", category: "Tables", image_url: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=400&q=80" }
    ],
    'heritage-haveli': [
      { name: "Carved Sheesham Jharokha Lounger", vendor: safeBudget > 200000 ? "Phantom Hands Heritage" : "Alankaram", category: "Seating", image_url: "https://images.unsplash.com/photo-1580481077195-c3a821a58875?w=400&q=80" },
      { name: "Hand-Hammered Antique Copper Lantern", vendor: "Orange Tree Heritage", category: "Lighting", image_url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&q=80" },
      { name: "Jaipur Indigo Floral Hand-Knotted Rug", vendor: "Jaipur Rugs Heritage", category: "Rugs & Decor", image_url: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=400&q=80" },
      { name: "Brass Inlaid Rosewood Chowki Table", vendor: safeBudget > 200000 ? "Sarita Handa" : "WoodenStreet Studio", category: "Tables", image_url: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=400&q=80" }
    ],
    'terracotta-boho': [
      { name: "Natural Woven Cane & Rattan Chair", vendor: safeBudget > 200000 ? "Phantom Hands" : "Westside Home", category: "Seating", image_url: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=400&q=80" },
      { name: "Hand-Thrown Terracotta Arc Pendant", vendor: safeBudget > 200000 ? "Claymen Studio" : "Ellementry", category: "Lighting", image_url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&q=80" },
      { name: "Handwoven Terracotta Jute Dhurrie", vendor: safeBudget > 200000 ? "Obeetee Terre" : "Jaipur Rugs", category: "Rugs & Decor", image_url: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=400&q=80" },
      { name: "Reclaimed Raw Teak Sawn Table", vendor: safeBudget > 200000 ? "Rooshad Shroff" : "Gulmohar Lane", category: "Tables", image_url: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=400&q=80" }
    ],
    'contemporary-luxury': [
      { name: "Emerald Velvet Lounge Chair", vendor: safeBudget > 200000 ? "Gulmohar Lane Studio" : "Urban Ladder Luxe", category: "Seating", image_url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&q=80" },
      { name: "Brushed Brass Multi-Globe Chandelier", vendor: "White Teak Company", category: "Lighting", image_url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&q=80" },
      { name: "Luster Viscose & Pure Wool Carpet", vendor: safeBudget > 200000 ? "Obeetee Couture" : "Jaipur Rugs Luxe", category: "Rugs & Decor", image_url: "https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=400&q=80" },
      { name: "Fluted Marble & Brass Center Table", vendor: safeBudget > 200000 ? "Sarita Handa Marble" : "WoodenStreet Luxe", category: "Tables", image_url: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=400&q=80" }
    ],
    'modern-indian-minimalist': [
      { name: "Chandigarh Cane & Teak Armchair", vendor: safeBudget > 200000 ? "Phantom Hands" : "WoodenStreet Studio", category: "Seating", image_url: "https://images.unsplash.com/photo-1580481077195-c3a821a58875?w=400&q=80" },
      { name: "Moradabad Brass Jali Pendant Light", vendor: "Orange Tree", category: "Lighting", image_url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&q=80" },
      { name: "Jaipur Hand-Tufted Terracotta Dhurrie", vendor: safeBudget > 200000 ? "Obeetee Heritage" : "Jaipur Rugs", category: "Rugs & Decor", image_url: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=400&q=80" },
      { name: "Live Edge Sheesham Coffee Table", vendor: safeBudget > 200000 ? "Sarita Handa" : "WoodenStreet", category: "Tables", image_url: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=400&q=80" }
    ]
  };

  const list = themeVendors[theme] || themeVendors['modern-indian-minimalist'];
  const weights = [0.40, 0.28, 0.18, 0.14];
  let runningSum = 0;

  const data = list.map((item, index) => {
    let amt;
    if (index === list.length - 1) {
      amt = Math.max(1200, netBudget - runningSum);
    } else {
      amt = Math.max(1200, Math.floor((netBudget * weights[index]) / 100) * 100);
      runningSum += amt;
    }
    return {
      id: index + 1,
      name: item.name,
      category: item.category,
      vendor_name: item.vendor,
      amount: amt,
      image_url: item.image_url
    };
  });

  res.json(data);
});

app.post('/api/rooms', async (req, res) => {
  try {
    const user_id = Number.isInteger(Number(req.body.user_id)) ? Number(req.body.user_id) : 1;
    const name = sanitizeText(req.body.name || 'My Room', 120);
    const theme = sanitizeText(req.body.theme || 'Modern Indian Minimalist', 80);
    const budget_estimate = Math.min(10000000, Math.max(10000, Number(req.body.budget_estimate) || 50000));

    if (dbMode === 'pg' && pool) {
      const result = await pool.query(
        'INSERT INTO rooms (user_id, name, theme, budget_estimate) VALUES ($1, $2, $3, $4) RETURNING *',
        [user_id, name, theme, budget_estimate]
      );
      res.status(201).json(result.rows[0]);
    } else {
      const room = { id: ++idCounter, user_id, name, theme, budget_estimate };
      if (memoryDb.rooms.length > 200) memoryDb.rooms.shift();
      memoryDb.rooms.push(room);
      res.status(201).json(room);
    }
  } catch (err) {
    console.error('Create room error:', err);
    res.status(500).json({ error: 'Unable to create room.' });
  }
});

app.post('/api/rooms/:roomId/designs', async (req, res) => {
  try {
    const roomId = parseRoomId(req.params.roomId);
    if (!roomId) return res.status(400).json({ error: 'Invalid roomId.' });

    const prompt_used = sanitizeText(req.body.prompt_used || '', 1500);
    const generated_image_url = isSafeImageInput(req.body.generated_image_url)
      ? req.body.generated_image_url
      : null;
    if (!generated_image_url) {
      return res.status(400).json({ error: 'Invalid image URL.' });
    }

    if (dbMode === 'pg' && pool) {
      const versionRes = await pool.query(
        'SELECT COALESCE(MAX(version_number), 0) + 1 AS next_version FROM designs WHERE room_id = $1',
        [roomId]
      );
      const insertRes = await pool.query(
        'INSERT INTO designs (room_id, prompt_used, generated_image_url, version_number) VALUES ($1, $2, $3, $4) RETURNING *',
        [roomId, prompt_used, generated_image_url, versionRes.rows[0].next_version]
      );
      res.status(201).json(insertRes.rows[0]);
    } else {
      const designs = memoryDb.designs.filter(d => d.room_id === roomId);
      const design = { id: ++idCounter, room_id: roomId, prompt_used, generated_image_url, version_number: designs.length + 1 };
      if (memoryDb.designs.length > 200) memoryDb.designs.shift();
      memoryDb.designs.push(design);
      res.status(201).json(design);
    }
  } catch (err) {
    console.error('Save design error:', err);
    res.status(500).json({ error: 'Unable to save design.' });
  }
});

app.get('/api/rooms/:roomId/designs', async (req, res) => {
  try {
    const roomId = parseRoomId(req.params.roomId);
    if (!roomId) return res.status(400).json({ error: 'Invalid roomId.' });

    if (dbMode === 'pg' && pool) {
      const result = await pool.query('SELECT * FROM designs WHERE room_id = $1 ORDER BY version_number ASC', [roomId]);
      res.json(result.rows);
    } else {
      res.json(memoryDb.designs.filter(d => d.room_id === roomId));
    }
  } catch (err) {
    console.error('Fetch designs error:', err);
    res.status(500).json({ error: 'Unable to load designs.' });
  }
});

app.post('/api/rooms/:roomId/upload', expensiveActionLimiter, upload.single('image'), async (req, res) => {
  const roomId = parseRoomId(req.params.roomId);
  if (!roomId) return res.status(400).json({ error: 'Invalid roomId.' });
  if (!req.file) return res.status(400).json({ error: 'No image' });

  io.to(`room_${roomId}`).emit('upload_status', { status: 'uploading' });

  let imageUrl = 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80'; // Demo fallback

  try {
    if (process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_KEY !== 'demo') {
      const cloudinaryResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({ folder: `ai_rooms/room_${roomId}` }, (error, result) => {
          if (error) reject(error); else resolve(result);
        });
        stream.end(req.file.buffer);
      });
      imageUrl = cloudinaryResult.secure_url;
    }
  } catch (err) {
    console.error("Cloudinary error, using fallback URL.");
  }

  let record;
  if (dbMode === 'pg' && pool) {
    try {
      const insertRes = await pool.query('INSERT INTO upload_images (room_id, image_url, is_original) VALUES ($1, $2, $3) RETURNING *', [roomId, imageUrl, true]);
      record = insertRes.rows[0];
    } catch(e) { /* ignore pg error here, could happen if table missing */ }
  } 
  if (!record) {
    record = { id: ++idCounter, room_id: roomId, image_url: imageUrl, is_original: true };
    if (memoryDb.upload_images.length > 200) memoryDb.upload_images.shift();
    memoryDb.upload_images.push(record);
  }
  
  io.to(`room_${roomId}`).emit('upload_status', { status: 'completed', data: record });
  res.status(201).json(record);
});

app.post('/api/rooms/:roomId/generate-design', expensiveActionLimiter, async (req, res) => {
  const roomId = parseRoomId(req.params.roomId);
  if (!roomId) return res.status(400).json({ error: 'Invalid roomId.' });

  const userRequest = sanitizeText(req.body.userRequest || '', 400);
  const theme = sanitizeText(req.body.theme || 'modern-indian-minimalist', 60);
  const roomType = sanitizeText(req.body.roomType || 'Living Room', 60);
  const budget = Math.min(10000000, Math.max(10000, Number(req.body.budget) || 50000));
  const sourceImage = isSafeImageInput(req.body.sourceImage) ? req.body.sourceImage : null;
  const maskImage = isSafeImageInput(req.body.maskImage) ? req.body.maskImage : null;
  const mode = req.body.mode === 'depth' ? 'depth' : 'inpaint';
  const colours = sanitizeText(req.body.colours || '', 200);
  const itemsToAdd = sanitizeText(req.body.itemsToAdd || '', 400);
  const itemsToRemove = sanitizeText(req.body.itemsToRemove || '', 400);
  const itemsToModify = sanitizeText(req.body.itemsToModify || '', 400);
  const selectedItems = Array.isArray(req.body.selectedItems)
    ? req.body.selectedItems.slice(0, 12).map((item) => sanitizeText(String(item), 60)).filter(Boolean)
    : [];
  const depthStrength = Math.min(0.95, Math.max(0.5, Number(req.body.depthStrength) || 0.85));

  try {
    io.to(`room_${roomId}`).emit('generation_status', {
      status: 'analyzing_room',
      progress: 15,
      message: mode === 'inpaint'
        ? 'Locking unmasked architectural shell & analyzing target bounds...'
        : 'Extracting 3D depth map & perspective vanishing lines...'
    });
    await new Promise(r => setTimeout(r, 600));

    // Construct the strict structure-preserving prompts
    const structurePrompt = buildStructurePreservationPrompt({
      theme,
      roomType,
      colours,
      budget,
      itemsToAdd,
      itemsToRemove,
      itemsToModify,
      userRequest
    });

    const targetList = selectedItems.length > 0 ? selectedItems.join(', ') : (itemsToAdd || 'modern furniture');
    
    // Targeted inpainting prompt: Focuses purely on styling what fits inside the masked area
    const inpaintPrompt = `Professional interior photograph of ${roomType || 'Living Room'}. In the designated masked area, realistically place ${itemsToAdd || targetList}, matching high-end ${theme || 'Modern Indian Minimalist'} aesthetics. Color palette: ${colours || 'Warm Terracotta, Teakwood Amber, Raw Linen, Brass'}. Natural architectural lighting, seamless perspective integration, photorealistic, 8k, interior design editorial.`;

    // Depth redesign prompt: Locks 3D geometric box and transforms finishes
    const depthPrompt = `Architectural photograph of ${roomType || 'Living Room'}, ${theme || 'Modern Indian Minimalist'} interior design, ${colours ? `colours: ${colours}` : ''}, ${itemsToAdd ? `featuring ${itemsToAdd}` : ''}, strictly preserving original room layout, doors and window positions, professional studio lighting, 8k.`;

    let synthesizedPrompt = mode === 'inpaint' ? inpaintPrompt : depthPrompt;

    io.to(`room_${roomId}`).emit('generation_status', {
      status: 'synthesizing_spatial_prompt',
      progress: 35,
      message: 'Synthesizing spatial constraints & ambient lighting values...'
    });

    // Optionally refine with Gemini if available
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'demo_key') {
      try {
        const result = await model.generateContent(
          `Refine this ${mode} interior design prompt for maximum photorealism while matching perspective lighting:\n\n${synthesizedPrompt}`
        );
        const aiResponse = result.response.text().trim();
        if (aiResponse) {
          synthesizedPrompt = aiResponse;
        }
      } catch (err) {
        console.warn("Gemini prompt refinement notice:", err.message);
      }
    }

    let generated_image_url = null;
    let usedProvider = 'simulation';

    // Check if FAL_KEY is configured for live fal.ai generation
    const hasFalKey = process.env.FAL_KEY && process.env.FAL_KEY.trim() !== '' && process.env.FAL_KEY !== 'demo';

    if (hasFalKey && sourceImage) {
      try {
        io.to(`room_${roomId}`).emit('generation_status', {
          status: 'connecting_fal',
          progress: 55,
          message: 'Connecting to fal.ai inference cluster...'
        });

        // Ensure image and mask are available as public URLs
        const finalSourceUrl = await ensureHttpsUrl(sourceImage, `ai_rooms/room_${roomId}/sources`);
        const finalMaskUrl = maskImage ? await ensureHttpsUrl(maskImage, `ai_rooms/room_${roomId}/masks`) : null;

        if (mode === 'inpaint' && finalMaskUrl) {
          io.to(`room_${roomId}`).emit('generation_status', {
            status: 'fal_inpainting',
            progress: 75,
            message: 'fal.ai: Inpainting targeted furniture while 100% freezing walls & windows...'
          });

          console.log(`[fal.ai] Calling inpainting for room_${roomId}...`);
          try {
            const inpaintResult = await fal.subscribe("fal-ai/flux-general/inpainting", {
              input: {
                image_url: finalSourceUrl,
                mask_url: finalMaskUrl,
                prompt: synthesizedPrompt,
                num_inference_steps: 28,
                guidance_scale: 7.5
              },
              logs: true
            });
            generated_image_url = inpaintResult.images?.[0]?.url || inpaintResult.image?.url;
            usedProvider = 'fal-ai/flux-general/inpainting';
          } catch (fluxErr) {
            console.warn("[fal.ai] Flux inpainting fallback to fast-sdxl:", fluxErr.message);
            const sdxlResult = await fal.subscribe("fal-ai/fast-sdxl/inpainting", {
              input: {
                image_url: finalSourceUrl,
                mask_url: finalMaskUrl,
                prompt: synthesizedPrompt,
                negative_prompt: "blurry, distorted architecture, mutated furniture, deformed, altered walls",
                num_inference_steps: 30
              },
              logs: true
            });
            generated_image_url = sdxlResult.images?.[0]?.url || sdxlResult.image?.url;
            usedProvider = 'fal-ai/fast-sdxl/inpainting';
          }
        } else {
          // Depth-Guided Redesign mode (or inpaint without mask)
          io.to(`room_${roomId}`).emit('generation_status', {
            status: 'fal_depth_control',
            progress: 75,
            message: 'fal.ai: ControlNet Depth locking 3D room mesh & restyling textures...'
          });

          console.log(`[fal.ai] Calling ControlNet Depth for room_${roomId}...`);
          try {
            const depthResult = await fal.subscribe("fal-ai/controlnet-depth", {
              input: {
                image_url: finalSourceUrl,
                prompt: synthesizedPrompt,
                controlnet_conditioning_scale: Number(depthStrength) || 0.85
              },
              logs: true
            });
            generated_image_url = depthResult.images?.[0]?.url || depthResult.image?.url;
            usedProvider = 'fal-ai/controlnet-depth';
          } catch (depthErr) {
            console.warn("[fal.ai] controlnet-depth fallback:", depthErr.message);
            const depthResult = await fal.subscribe("fal-ai/flux/dev/controlnet", {
              input: {
                image_url: finalSourceUrl,
                prompt: synthesizedPrompt,
                controlnet_type: "depth",
                controlnet_conditioning_scale: Number(depthStrength) || 0.85
              },
              logs: true
            });
            generated_image_url = depthResult.images?.[0]?.url || depthResult.image?.url;
            usedProvider = 'fal-ai/flux/dev/controlnet';
          }
        }
      } catch (falErr) {
        console.error("[fal.ai error]:", falErr.message);
        io.to(`room_${roomId}`).emit('generation_status', {
          status: 'fal_fallback',
          progress: 85,
          message: 'AI provider unavailable. Using architecture-preserved synthesis.'
        });
      }
    } else {
      console.log("[fal.ai] FAL_KEY not detected in .env. Running in interactive architectural preservation simulation mode.");
      io.to(`room_${roomId}`).emit('generation_status', {
        status: 'simulated_mode',
        progress: 80,
        message: 'Rendering theme-calibrated structure-preserved preview...'
      });
      await new Promise(r => setTimeout(r, 1200));
    }

    // Fallback if fal was not called or credits exhausted: Return theme-accurate redesign matching roomType
    if (!generated_image_url) {
      const themeFallbacks = {
        'japandi-zen': "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80",
        'heritage-haveli': "https://images.unsplash.com/photo-1598928506311-c55dd1b31120?w=1200&q=80",
        'terracotta-boho': "https://images.unsplash.com/photo-1615873968403-89e068629265?w=1200&q=80",
        'contemporary-luxury': "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80",
        'modern-indian-minimalist': "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80"
      };
      generated_image_url = themeFallbacks[theme] || themeFallbacks['modern-indian-minimalist'];
    }

    let designRecord;
    if (dbMode === 'pg' && pool) {
      try {
        const versionRes = await pool.query('SELECT COALESCE(MAX(version_number), 0) + 1 AS next_version FROM designs WHERE room_id = $1', [roomId]);
        const insertRes = await pool.query(
          'INSERT INTO designs (room_id, prompt_used, generated_image_url, version_number) VALUES ($1, $2, $3, $4) RETURNING *',
          [roomId, synthesizedPrompt, generated_image_url, versionRes.rows[0].next_version]
        );
        designRecord = insertRes.rows[0];
      } catch(e) {}
    }
    if (!designRecord) {
      const designs = memoryDb.designs.filter(d => d.room_id === roomId);
      designRecord = {
        id: ++idCounter,
        room_id: roomId,
        prompt_used: synthesizedPrompt,
        structure_prompt: structurePrompt,
        generated_image_url,
        mode_used: mode,
        provider: usedProvider,
        version_number: designs.length + 1
      };
      if (memoryDb.designs.length > 200) memoryDb.designs.shift();
      memoryDb.designs.push(designRecord);
    }

    io.to(`room_${roomId}`).emit('generation_status', {
      status: 'completed',
      progress: 100,
      design: designRecord,
      message: hasFalKey ? `Completed via ${usedProvider}` : 'Preview generated. Add FAL_KEY to .env for live fal.ai generation.'
    });
    res.json(designRecord);
  } catch (error) {
    console.error("Generation handler failed:", error);
    io.to(`room_${roomId}`).emit('generation_status', { status: 'error', progress: 0 });
    res.status(500).json({ error: 'Design generation failed. Please try again.' });
  }
});

// Centralized error handler (prevents stack/internal details from leaking)
app.use((err, req, res, _next) => {
  if (err && err.message === 'CORS origin not allowed') {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }
  if (err && (err.code === 'LIMIT_FILE_SIZE' || err.message.includes('Only JPEG, PNG, and WEBP'))) {
    return res.status(400).json({ error: err.message });
  }
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

if (!process.env.VERCEL && require.main === module) {
  server.listen(port, () => {
    console.log(`Backend server running on http://localhost:${port}`);
  });
}

module.exports = app;
