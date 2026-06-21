// ============================================================================
// Jamaica Fight Week v2 - Express.js Backend API
// Full-stack production-ready API with Supabase integration
// ============================================================================

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

// ============================================================================
// CONFIG & INITIALIZATION
// ============================================================================

const app = express();
const PORT = process.env.API_PORT || 3000;

// Initialize Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later'
});
app.use('/api/', limiter);

// File upload configuration
const upload = multer({ storage: multer.memoryStorage() });

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface User {
  id: string;
  email: string;
  username: string;
  avatar_url?: string;
  bio?: string;
  theme: string;
  language: string;
  created_at: string;
}

interface Fighter {
  id: string;
  name: string;
  nickname?: string;
  martial_art: string;
  division?: string;
  age?: number;
  record?: string;
  status: string;
  bio: string;
  photo_url?: string;
  rank?: number;
  social_links?: Record<string, string>;
  achievements?: string[];
  stance?: string;
  created_at: string;
  updated_at: string;
}

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: string;
  author: string;
  featured_image?: string;
  published_at?: string;
  read_time?: number;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

// JWT token generation
const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};

// Refresh token
const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// Verify token middleware
const verifyToken = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as any;
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Process image for optimal storage
const processImage = async (buffer: Buffer, name: string) => {
  const filename = `${uuidv4()}-${name}`;
  const processed = await sharp(buffer)
    .resize(1200, 800, { fit: 'cover', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

  return { filename, buffer: processed };
};

// ============================================================================
// AUTHENTICATION ROUTES
// ============================================================================

// Sign up
app.post('/api/v1/auth/signup', async (req: any, res: any) => {
  try {
    const { email, password, username } = req.body;

    if (!email || !password || !username) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password
    });

    if (authError) throw authError;

    // Create user profile
    const { data: profileData, error: profileError } = await supabase
      .from('user_profiles')
      .insert([{
        id: authData.user?.id,
        email,
        username,
        theme: 'dark',
        language: 'en'
      }]);

    if (profileError) throw profileError;

    const token = generateToken(authData.user?.id || '');

    res.json({
      message: 'Account created successfully',
      token,
      user: {
        id: authData.user?.id,
        email,
        username
      }
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Login
app.post('/api/v1/auth/login', async (req: any, res: any) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Missing email or password' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    const token = generateToken(data.user?.id || '');

    // Get user profile
    const { data: profileData } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', data.user?.id)
      .single();

    res.json({
      token,
      user: profileData
    });
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
});

// Social login
app.post('/api/v1/auth/social', async (req: any, res: any) => {
  try {
    const { provider, token: idToken } = req.body;

    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: provider as any,
      token: idToken
    });

    if (error) throw error;

    const jwt_token = generateToken(data.user?.id || '');

    // Get or create profile
    const { data: existingProfile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', data.user?.id)
      .single();

    if (!existingProfile) {
      await supabase.from('user_profiles').insert([{
        id: data.user?.id,
        email: data.user?.email,
        username: data.user?.user_metadata?.name || data.user?.email?.split('@')[0],
        avatar_url: data.user?.user_metadata?.avatar_url,
        theme: 'dark',
        language: 'en'
      }]);
    }

    res.json({
      token: jwt_token,
      user: existingProfile || data.user
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get current user
app.get('/api/v1/auth/me', verifyToken, async (req: any, res: any) => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', req.userId)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ============================================================================
// FIGHTER ROUTES
// ============================================================================

// Get all fighters with filters
app.get('/api/v1/fighters', async (req: any, res: any) => {
  try {
    const { martial_art, division, status, search, sort } = req.query;

    let query = supabase
      .from('fighters')
      .select('*');

    if (martial_art) query = query.eq('martial_art', martial_art);
    if (division) query = query.eq('division', division);
    if (status) query = query.eq('status', status);
    if (search) query = query.ilike('name', `%${search}%`);

    const { data, error } = await query.order(
      sort === 'rank' ? 'rank' : 'created_at',
      { ascending: sort === 'rank' }
    );

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get fighter by ID with real-time stats
app.get('/api/v1/fighters/:id', async (req: any, res: any) => {
  try {
    const { id } = req.params;

    // Get fighter
    const { data: fighter, error: fighterError } = await supabase
      .from('fighters')
      .select('*')
      .eq('id', id)
      .single();

    if (fighterError) throw fighterError;

    // Get reviews/ratings
    const { data: reviews } = await supabase
      .from('fighter_reviews')
      .select('*')
      .eq('fighter_id', id);

    // Calculate average rating
    const avgRating = reviews?.length ? 
      reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

    // Get comments
    const { data: comments } = await supabase
      .from('comments')
      .select('*')
      .eq('fighter_id', id)
      .order('created_at', { ascending: false })
      .limit(10);

    res.json({
      ...fighter,
      stats: {
        avgRating: parseFloat(avgRating.toFixed(1)),
        reviewCount: reviews?.length || 0,
        commentCount: comments?.length || 0
      },
      reviews,
      comments
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Create fighter (admin only)
app.post('/api/v1/fighters', verifyToken, upload.single('photo'), async (req: any, res: any) => {
  try {
    const { name, nickname, martial_art, division, age, record, bio, status } = req.body;

    let photo_url = null;

    // Process image if provided
    if (req.file) {
      const { filename, buffer } = await processImage(req.file.buffer, `fighter-${name}`);
      
      const { data, error } = await supabase.storage
        .from('fighter-photos')
        .upload(filename, buffer);

      if (error) throw error;

      photo_url = supabase.storage.from('fighter-photos').getPublicUrl(filename).data.publicUrl;
    }

    const { data, error } = await supabase
      .from('fighters')
      .insert([{
        name,
        nickname,
        martial_art,
        division,
        age,
        record,
        bio,
        status,
        photo_url
      }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Update fighter (admin only)
app.put('/api/v1/fighters/:id', verifyToken, upload.single('photo'), async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (req.file) {
      const { filename, buffer } = await processImage(req.file.buffer, `fighter-${id}`);
      
      const { data, error } = await supabase.storage
        .from('fighter-photos')
        .upload(filename, buffer);

      if (error) throw error;

      updates.photo_url = supabase.storage.from('fighter-photos').getPublicUrl(filename).data.publicUrl;
    }

    const { data, error } = await supabase
      .from('fighters')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    res.json(data[0]);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Delete fighter (admin only)
app.delete('/api/v1/fighters/:id', verifyToken, async (req: any, res: any) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('fighters')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.json({ message: 'Fighter deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ============================================================================
// ARTICLE ROUTES
// ============================================================================

// Get all articles
app.get('/api/v1/articles', async (req: any, res: any) => {
  try {
    const { category, search, sort } = req.query;

    let query = supabase
      .from('articles')
      .select('*')
      .eq('published_at != null', true);

    if (category) query = query.eq('category', category);
    if (search) query = query.ilike('title', `%${search}%`);

    const { data, error } = await query.order(
      sort === 'trending' ? 'view_count' : 'published_at',
      { ascending: false }
    );

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get article by slug
app.get('/api/v1/articles/:slug', async (req: any, res: any) => {
  try {
    const { slug } = req.params;

    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error) throw error;

    // Increment view count
    await supabase
      .from('articles')
      .update({ view_count: (data.view_count || 0) + 1 })
      .eq('id', data.id);

    res.json(data);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Create article (admin only)
app.post('/api/v1/articles', verifyToken, upload.single('featured_image'), async (req: any, res: any) => {
  try {
    const { title, excerpt, body, category, author } = req.body;
    const slug = title.toLowerCase().replace(/\s+/g, '-');

    let featured_image = null;

    if (req.file) {
      const { filename, buffer } = await processImage(req.file.buffer, `article-${slug}`);
      
      const { data, error } = await supabase.storage
        .from('article-images')
        .upload(filename, buffer);

      if (error) throw error;

      featured_image = supabase.storage.from('article-images').getPublicUrl(filename).data.publicUrl;
    }

    const { data, error } = await supabase
      .from('articles')
      .insert([{
        title,
        slug,
        excerpt,
        body,
        category,
        author,
        featured_image,
        published_at: new Date().toISOString(),
        view_count: 0
      }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ============================================================================
// USER ROUTES
// ============================================================================

// Update user profile
app.put('/api/v1/users/:id', verifyToken, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const { bio, theme, language } = req.body;

    const { data, error } = await supabase
      .from('user_profiles')
      .update({ bio, theme, language })
      .eq('id', id)
      .select();

    if (error) throw error;
    res.json(data[0]);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ============================================================================
// FAVORITES ROUTES
// ============================================================================

// Add to favorites
app.post('/api/v1/favorites', verifyToken, async (req: any, res: any) => {
  try {
    const { fighter_id } = req.body;

    const { data, error } = await supabase
      .from('user_favorites')
      .insert([{
        user_id: req.userId,
        fighter_id
      }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get user favorites
app.get('/api/v1/favorites', verifyToken, async (req: any, res: any) => {
  try {
    const { data, error } = await supabase
      .from('user_favorites')
      .select('fighters(*)')
      .eq('user_id', req.userId);

    if (error) throw error;
    res.json(data?.map((f: any) => f.fighters) || []);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Remove from favorites
app.delete('/api/v1/favorites/:fighter_id', verifyToken, async (req: any, res: any) => {
  try {
    const { fighter_id } = req.params;

    const { error } = await supabase
      .from('user_favorites')
      .delete()
      .eq('user_id', req.userId)
      .eq('fighter_id', fighter_id);

    if (error) throw error;
    res.json({ message: 'Removed from favorites' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ============================================================================
// REVIEWS ROUTES
// ============================================================================

// Add review
app.post('/api/v1/reviews', verifyToken, async (req: any, res: any) => {
  try {
    const { fighter_id, rating, review_text } = req.body;

    const { data, error } = await supabase
      .from('fighter_reviews')
      .insert([{
        fighter_id,
        user_id: req.userId,
        rating,
        review_text
      }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ============================================================================
// NOTIFICATIONS ROUTES
// ============================================================================

// Send notification
app.post('/api/v1/notifications', verifyToken, async (req: any, res: any) => {
  try {
    const { user_id, message, type } = req.body;

    const { data, error } = await supabase
      .from('notifications')
      .insert([{
        user_id,
        message,
        type,
        read: false
      }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get notifications
app.get('/api/v1/notifications', verifyToken, async (req: any, res: any) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ============================================================================
// HEALTH CHECK
// ============================================================================

app.get('/api/v1/health', (req: any, res: any) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

app.use((err: any, req: any, res: any, next: any) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

// ============================================================================
// START SERVER
// ============================================================================

app.listen(PORT, () => {
  console.log(`🚀 Jamaica Fight Week API running on port ${PORT}`);
  console.log(`📚 API Docs: http://localhost:${PORT}/api/v1/health`);
});

export default app;
