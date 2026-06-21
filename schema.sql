-- Jamaica Fight Week v2 - PostgreSQL Database Schema
-- Compatible with Supabase

-- ============================================================================
-- FIGHTERS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS fighters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  nickname VARCHAR(255),
  martial_art VARCHAR(100) NOT NULL,
  division VARCHAR(100),
  age INTEGER,
  record VARCHAR(50),
  status VARCHAR(50) DEFAULT 'Active',
  bio TEXT,
  photo_url VARCHAR(500),
  rank INTEGER,
  stance VARCHAR(50),
  social_links JSONB DEFAULT '{}',
  achievements TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_fighters_martial_art ON fighters(martial_art);
CREATE INDEX idx_fighters_status ON fighters(status);
CREATE INDEX idx_fighters_rank ON fighters(rank);

-- ============================================================================
-- ARTICLES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) UNIQUE NOT NULL,
  excerpt TEXT NOT NULL,
  body TEXT NOT NULL,
  category VARCHAR(100),
  author VARCHAR(255),
  featured_image VARCHAR(500),
  published_at TIMESTAMP,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_articles_published_at ON articles(published_at);
CREATE INDEX idx_articles_category ON articles(category);
CREATE INDEX idx_articles_slug ON articles(slug);

-- ============================================================================
-- USER PROFILES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(100) UNIQUE,
  bio TEXT,
  avatar_url VARCHAR(500),
  theme VARCHAR(20) DEFAULT 'dark',
  language VARCHAR(10) DEFAULT 'en',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_profiles_email ON user_profiles(email);

-- ============================================================================
-- USER PREFERENCES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  theme VARCHAR(20) DEFAULT 'dark',
  language VARCHAR(10) DEFAULT 'en',
  notifications_enabled BOOLEAN DEFAULT TRUE,
  newsletter_subscribed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id)
);

-- ============================================================================
-- FAVORITES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  fighter_id UUID NOT NULL REFERENCES fighters(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, fighter_id)
);

CREATE INDEX idx_user_favorites_user_id ON user_favorites(user_id);
CREATE INDEX idx_user_favorites_fighter_id ON user_favorites(fighter_id);

-- ============================================================================
-- FIGHTER REVIEWS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS fighter_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fighter_id UUID NOT NULL REFERENCES fighters(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reviews_fighter_id ON fighter_reviews(fighter_id);
CREATE INDEX idx_reviews_user_id ON fighter_reviews(user_id);
CREATE INDEX idx_reviews_rating ON fighter_reviews(rating);

-- ============================================================================
-- COMMENTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fighter_id UUID REFERENCES fighters(id) ON DELETE CASCADE,
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  comment_text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_comments_fighter_id ON comments(fighter_id);
CREATE INDEX idx_comments_article_id ON comments(article_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);

-- ============================================================================
-- FIGHTER STATS TABLE (Real-time)
-- ============================================================================

CREATE TABLE IF NOT EXISTS fighter_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fighter_id UUID NOT NULL REFERENCES fighters(id) ON DELETE CASCADE,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  draws INTEGER DEFAULT 0,
  knockouts INTEGER DEFAULT 0,
  avg_rating DECIMAL(3,2) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  total_favorites INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(fighter_id)
);

CREATE INDEX idx_fighter_stats_fighter_id ON fighter_stats(fighter_id);

-- ============================================================================
-- NOTIFICATIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  type VARCHAR(50),
  read BOOLEAN DEFAULT FALSE,
  action_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);

-- ============================================================================
-- ADMIN ROLES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS admin_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES user_profiles(id) ON DELETE CASCADE,
  role VARCHAR(50) DEFAULT 'moderator',
  permissions TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admin_roles_user_id ON admin_roles(user_id);

-- ============================================================================
-- AUDIT LOGS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES admin_roles(user_id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  table_name VARCHAR(100),
  record_id UUID,
  old_data JSONB,
  new_data JSONB,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_logs_admin_id ON audit_logs(admin_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE fighter_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_roles ENABLE ROW LEVEL SECURITY;

-- Fighters - Public read, admin write
CREATE POLICY fighters_public_read ON fighters FOR SELECT USING (true);
CREATE POLICY fighters_admin_write ON fighters FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid())
);

-- User profiles - Public read name/bio, private write
CREATE POLICY profiles_public_read ON user_profiles FOR SELECT USING (true);
CREATE POLICY profiles_private_write ON user_profiles FOR UPDATE USING (auth.uid() = id);

-- User preferences - Private
CREATE POLICY preferences_private ON user_preferences FOR ALL USING (auth.uid() = user_id);

-- Favorites - Private to user
CREATE POLICY favorites_private ON user_favorites FOR ALL USING (auth.uid() = user_id);

-- Reviews - Public read, users can write own
CREATE POLICY reviews_public_read ON fighter_reviews FOR SELECT USING (true);
CREATE POLICY reviews_user_write ON fighter_reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Comments - Public read, users can write own
CREATE POLICY comments_public_read ON comments FOR SELECT USING (true);
CREATE POLICY comments_user_write ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Notifications - Private
CREATE POLICY notifications_private ON notifications FOR SELECT USING (auth.uid() = user_id);

-- Admin roles - Restricted
CREATE POLICY admin_roles_restricted ON admin_roles FOR ALL USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role = 'super_admin')
);

-- ============================================================================
-- SAMPLE DATA - 26 CARIBBEAN FIGHTERS
-- ============================================================================

INSERT INTO fighters (name, martial_art, bio, status) VALUES
-- MMA
('Leon Edwards', 'MMA', 'Top-ranked welterweight fighter from Jamaica', 'Active'),
('Fabian Edwards', 'MMA', 'Middleweight prospect from Jamaica', 'Active'),
('Jason Jackson', 'MMA', 'Rising MMA star from Jamaica', 'Active'),
('Ode Osbourne', 'MMA', 'Heavyweight competitor from Jamaica', 'Active'),
('Randy Brown', 'MMA', 'Skilled welterweight from Jamaica', 'Active'),
('Damion Nelson', 'MMA', 'Lightweight fighter from Jamaica', 'Active'),
('Matthew Colquhoun', 'MMA', 'Heavyweight fighter from Jamaica', 'Active'),

-- BOXING
('Dillian Whyte', 'Boxing', 'Former WBC interim heavyweight champion from Jamaica', 'Active'),
('Nicholas Walters', 'Boxing', 'Former super featherweight champion from Jamaica', 'Active'),
('Cheavon Clarke', 'Boxing', 'Heavyweight prospect from Jamaica', 'Active'),
('Ricardo Brown', 'Boxing', 'Super middleweight fighter from Jamaica', 'Active'),
('Joshua Frazer', 'Boxing', 'Light heavyweight fighter from Jamaica', 'Active'),
('Kemahl Russell', 'Boxing', 'Middleweight fighter from Jamaica', 'Active'),
('Shakeel Phinn', 'Boxing', 'Welterweight competitor from Jamaica', 'Active'),
('Jerone Ennis', 'Boxing', 'Rising welterweight star from Jamaica', 'Active'),
('Daniel Hylton', 'Boxing', 'Super middleweight boxer from Jamaica', 'Active'),
('Donovan Ruddock', 'Boxing', 'Heavyweight legend from Jamaica', 'Retired'),
('Mike McCallum', 'Boxing', 'Hall of Fame boxer from Jamaica', 'Retired'),

-- KICKBOXING/ISKA
('Akino Lindsay', 'Kickboxing', 'Heavyweight kickboxer from Jamaica', 'Active'),
('Richard Stone', 'Kickboxing', 'Light heavyweight kickboxer from Jamaica', 'Active'),
('Nicholas Dusard', 'Kickboxing', 'Middleweight kickboxer from Jamaica', 'Active'),
('Nicholai Reid', 'Kickboxing', 'Welterweight kickboxer from Jamaica', 'Active'),
('Sharic Bowen', 'Kickboxing', 'Lightweight kickboxer from Jamaica', 'Active'),
('Sheckema Cunningham', 'Kickboxing', 'Heavyweight female kickboxer from Jamaica', 'Active'),
('Subrina Richards', 'Kickboxing', 'Light heavyweight female kickboxer from Jamaica', 'Active'),
('Othneil Lawrence', 'Kickboxing', 'Middleweight kickboxer from Jamaica', 'Active');

-- ============================================================================
-- FULL TEXT SEARCH
-- ============================================================================

CREATE INDEX fighters_fts_idx ON fighters USING GIN(to_tsvector('english', name || ' ' || COALESCE(bio, '')));
CREATE INDEX articles_fts_idx ON articles USING GIN(to_tsvector('english', title || ' ' || excerpt));

-- ============================================================================
-- MATERIALIZED VIEW FOR FIGHTER RANKINGS
-- ============================================================================

CREATE MATERIALIZED VIEW fighter_rankings AS
SELECT 
  f.id,
  f.name,
  f.martial_art,
  f.rank,
  COUNT(DISTINCT uf.user_id) as favorite_count,
  AVG(fr.rating) as avg_rating,
  COUNT(DISTINCT fr.id) as review_count,
  f.created_at
FROM fighters f
LEFT JOIN user_favorites uf ON f.id = uf.fighter_id
LEFT JOIN fighter_reviews fr ON f.id = fr.fighter_id
GROUP BY f.id, f.name, f.martial_art, f.rank, f.created_at;

CREATE INDEX idx_fighter_rankings_martial_art ON fighter_rankings(martial_art);

-- ============================================================================
-- MATERIALIZED VIEW FOR TRENDING ARTICLES
-- ============================================================================

CREATE MATERIALIZED VIEW trending_articles AS
SELECT 
  a.id,
  a.title,
  a.slug,
  a.view_count,
  COUNT(DISTINCT c.id) as comment_count,
  a.published_at
FROM articles a
LEFT JOIN comments c ON a.id = c.article_id
GROUP BY a.id, a.title, a.slug, a.view_count, a.published_at
ORDER BY a.view_count DESC;
