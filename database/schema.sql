-- UniGig Database Schema
-- Run: psql -U postgres -d unigig -f schema.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  college VARCHAR(150),
  course VARCHAR(100),
  year INTEGER CHECK (year BETWEEN 1 AND 6),
  bio TEXT,
  avatar_url VARCHAR(255),
  upi_id VARCHAR(100),
  is_verified BOOLEAN DEFAULT FALSE,
  rating DECIMAL(3,2) DEFAULT 0.00,
  total_reviews INTEGER DEFAULT 0,
  total_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- SKILLS (many-to-many with users)
CREATE TABLE skills (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) UNIQUE NOT NULL
);

CREATE TABLE user_skills (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  skill_id INTEGER REFERENCES skills(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, skill_id)
);

-- GIGS
CREATE TABLE gigs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  poster_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) NOT NULL CHECK (
    category IN ('design','code','video','content','study','fashion','startup','photo','music','data','other')
  ),
  price INTEGER NOT NULL CHECK (price >= 50),       -- in INR
  price_type VARCHAR(20) DEFAULT 'fixed' CHECK (price_type IN ('fixed','per_hour')),
  delivery_days INTEGER NOT NULL,
  tags TEXT[],                                       -- e.g. ARRAY['Figma','UI','Canva']
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','paused','completed','deleted')),
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- APPLICATIONS
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  gig_id UUID NOT NULL REFERENCES gigs(id) ON DELETE CASCADE,
  applicant_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected','completed')),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(gig_id, applicant_id)   -- one application per gig per user
);

-- REVIEWS
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reviewer_id UUID NOT NULL REFERENCES users(id),
  reviewee_id UUID NOT NULL REFERENCES users(id),
  gig_id UUID NOT NULL REFERENCES gigs(id),
  application_id UUID NOT NULL REFERENCES applications(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(application_id, reviewer_id)
);

-- MESSAGES (in-app chat)
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- PAYMENTS
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_id UUID NOT NULL REFERENCES applications(id),
  payer_id UUID NOT NULL REFERENCES users(id),
  payee_id UUID NOT NULL REFERENCES users(id),
  amount INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending','captured','failed','refunded')),
  razorpay_order_id VARCHAR(100),
  razorpay_payment_id VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- INDEXES for performance
CREATE INDEX idx_gigs_poster ON gigs(poster_id);
CREATE INDEX idx_gigs_category ON gigs(category);
CREATE INDEX idx_gigs_status ON gigs(status);
CREATE INDEX idx_applications_gig ON applications(gig_id);
CREATE INDEX idx_applications_applicant ON applications(applicant_id);
CREATE INDEX idx_messages_application ON messages(application_id);
CREATE INDEX idx_reviews_reviewee ON reviews(reviewee_id);

-- SEED some skills
INSERT INTO skills (name) VALUES
  ('React'),('Node.js'),('Python'),('Figma'),('Photoshop'),('Illustrator'),
  ('Premiere Pro'),('After Effects'),('CapCut'),('Canva'),('HTML/CSS'),
  ('UI Design'),('UX Research'),('Copywriting'),('SEO'),('Excel/Sheets'),
  ('Data Analysis'),('Photography'),('Video Editing'),('Fashion Design'),
  ('Tailoring'),('3D Modeling'),('Blender'),('Music Production'),('Guitar'),
  ('Content Writing'),('Social Media'),('Pitch Decks'),('Market Research');

-- Helper: auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER gigs_updated_at
BEFORE UPDATE ON gigs
FOR EACH ROW EXECUTE FUNCTION update_updated_at();
