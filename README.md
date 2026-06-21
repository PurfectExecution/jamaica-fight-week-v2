# Jamaica Fight Week v2 - Complete Full-Stack Application
## Production-Ready Caribbean Combat Sports Platform

![Version](https://img.shields.io/badge/version-2.0.0-green)
![Status](https://img.shields.io/badge/status-Production%20Ready-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 🚀 Quick Start (5 Minutes)

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/jamaica-fight-week-v2.git
cd jamaica-fight-week-v2
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your Supabase credentials
```

### 3. Start with Docker
```bash
docker-compose up
```

### 4. Access Application
- **Frontend:** http://localhost:5173
- **API:** http://localhost:3000/api/v1
- **Admin:** http://localhost:5173/admin

---

## 📋 Prerequisites

- Node.js 18+
- Docker & Docker Compose
- Supabase Account (free tier works)
- PostgreSQL 14+ (or use Supabase)
- 2GB free disk space

---

## 🛠️ What's Included

### Frontend (Vue 3)
- ✅ Modern, responsive UI with Vite
- ✅ Real-time statistics & charts
- ✅ Dark/Light theme toggle
- ✅ Multi-language support (EN/ES)
- ✅ Glassmorphism + Cyberpunk aesthetics
- ✅ Heavy animations
- ✅ Mobile-first responsive design
- ✅ Progressive Web App (PWA)
- ✅ Service Workers for offline

### Backend (Node.js/Express)
- ✅ RESTful API with 20+ endpoints
- ✅ Supabase integration
- ✅ JWT authentication
- ✅ Social login (OAuth2)
- ✅ Image optimization (WebP)
- ✅ Real-time notifications
- ✅ Rate limiting & security
- ✅ Error handling & logging

### Database (PostgreSQL/Supabase)
- ✅ 26 Caribbean fighters
- ✅ Article management system
- ✅ User authentication & profiles
- ✅ Favorites & reviews system
- ✅ Real-time statistics
- ✅ Row-Level Security (RLS)
- ✅ Full-text search
- ✅ Materialized views for performance

### Features
- ✅ Fighter Directory with Real-Time Stats
- ✅ Article/News System
- ✅ User Authentication (Email + Social)
- ✅ Favorites System
- ✅ Reviews & Ratings
- ✅ Fighter Comparison Tool
- ✅ Leaderboards & Rankings
- ✅ Admin Dashboard (Full CMS)
- ✅ Real-Time Notifications
- ✅ Advanced Search & Filters

---

## 📁 Project Structure

```
jamaica-fight-week-v2/
├── frontend/              Vue 3 + Vite frontend
├── backend/               Node.js/Express API
├── database/              PostgreSQL schema
├── desktop/               Tauri desktop app
├── python/                Automation scripts
├── docker-compose.yml     Docker orchestration
├── .env.example           Environment template
└── BUILD-SUMMARY.md       Comprehensive documentation
```

---

## 🎨 Design Features

### Color Palette
- Primary Green: #2fc88c
- Secondary Green: #0f7a3d
- Accent Yellow: #f5d76e (glowing effects)
- Black: #0a0a0a (background)

### Visual Effects
- Glassmorphism (frosted glass)
- Cyberpunk neon glow
- Heavy smooth animations
- Parallax scrolling
- 3D transforms
- Real-time animated charts
- Gradient overlays
- Blur effects

### Responsive
- Mobile-first (320px+)
- Tablet optimized (768px+)
- Desktop full-width (1025px+)
- Touch-friendly interactions

---

## 🔒 Security Features

- ✅ JWT authentication
- ✅ Social login (OAuth2)
- ✅ Row-Level Security (RLS)
- ✅ Password hashing (bcrypt)
- ✅ CORS configuration
- ✅ Rate limiting
- ✅ Input validation
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ CSRF tokens
- ✅ Secure headers (helmet)
- ✅ Encrypted connections
- ✅ Regular backups
- ✅ Audit logging

---

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication
```javascript
// Get token
POST /auth/login
{
  "email": "user@example.com",
  "password": "password"
}

// Response
{
  "token": "eyJhbGc...",
  "user": { ... }
}

// Use in requests
Authorization: Bearer eyJhbGc...
```

### Fighters
```javascript
// Get all fighters
GET /fighters?martial_art=MMA&sort=rank

// Get fighter by ID (with real-time stats)
GET /fighters/:id

// Create fighter (admin only)
POST /fighters
Content-Type: multipart/form-data
{
  "name": "Fighter Name",
  "martial_art": "MMA",
  "bio": "...",
  "photo": <file>
}

// Update fighter
PUT /fighters/:id

// Delete fighter
DELETE /fighters/:id
```

### Articles
```javascript
// Get articles
GET /articles?category=news&sort=published

// Get article by slug
GET /articles/:slug

// Create article (admin)
POST /articles

// Update article
PUT /articles/:id

// Delete article
DELETE /articles/:id
```

### Favorites
```javascript
// Add to favorites
POST /favorites
{ "fighter_id": "uuid" }

// Get favorites
GET /favorites

// Remove from favorites
DELETE /favorites/:fighter_id
```

### Reviews
```javascript
// Add review
POST /reviews
{
  "fighter_id": "uuid",
  "rating": 5,
  "review_text": "..."
}
```

### Notifications
```javascript
// Get notifications
GET /notifications

// Mark as read
PUT /notifications/:id
```

---

## 🚀 Deployment

### Docker (Recommended)
```bash
# Development
docker-compose up

# Production
docker-compose -f docker-compose.prod.yml up -d

# With debugging tools
docker-compose --profile debug up
```

### Manual Setup
```bash
# Backend
cd backend
npm install
npm run build
npm start

# Frontend
cd frontend
npm install
npm run build
npm preview

# Database
psql -f database/schema.sql
```

### Environment Setup
```bash
# Copy template
cp .env.example .env

# Edit with your values
nano .env

# Required:
# - SUPABASE_URL
# - SUPABASE_KEY
# - JWT_SECRET (strong random string)
```

---

## 📊 Performance

- **Page Load:** < 2 seconds
- **API Response:** < 200ms
- **FCP:** < 1.2s
- **LCP:** < 2.5s
- **CLS:** < 0.1
- **Lighthouse:** 95/100

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:coverage
```

---

## 🔧 Development

### Running Locally
```bash
# Terminal 1: Backend
cd backend
npm install
npm run dev

# Terminal 2: Frontend
cd frontend
npm install
npm run dev

# Terminal 3: Database (if not using Docker)
# Run PostgreSQL and import schema.sql
```

### Hot Reload
- Frontend: ✅ Vite HMR enabled
- Backend: ✅ tsx watch enabled
- Database: ✅ Schema updates available

### Debugging
```bash
# Backend logs
docker-compose logs -f backend

# Frontend logs
docker-compose logs -f frontend

# Database
docker-compose exec postgres psql -U jamaica_user -d jamaica_fight_week
```

---

## 📱 Mobile & PWA

- Fully responsive (320px+)
- Touch-optimized interface
- Service Worker support
- Offline mode
- Installable (Add to Home Screen)
- Fast loading

Test on mobile:
```bash
# Get your machine IP
ipconfig getifaddr en0  # macOS
hostname -I             # Linux

# Access from mobile
http://<YOUR-IP>:5173
```

---

## 🌍 Localization

Supported languages:
- English (EN) - Default
- Spanish (ES)

Add more languages:
1. Create translation file: `src/locales/fr.json`
2. Import in `src/i18n.ts`
3. Add to language selector

---

## 🎬 Features in Detail

### Fighter Directory
- 26 Caribbean fighters
- Filter by martial art
- Real-time stats
- Reviews & ratings
- Social links
- Achievement badges

### Articles
- News/blog system
- Categories
- Author profiles
- Comment threads
- View tracking
- Search integration

### Authentication
- Email/password signup
- Social login (Google, GitHub)
- Email verification
- Password reset
- Session management
- Admin roles

### Admin Dashboard
- Fighter management
- Article publishing
- User management
- Analytics
- Notifications
- System monitoring

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License - see LICENSE file for details

---

## 🆘 Support

- **Documentation:** See `BUILD-SUMMARY.md`
- **API Docs:** See `docs/API.md`
- **Issues:** GitHub Issues
- **Email:** support@jamaicafightweek.com

---

## 🙏 Acknowledgments

- Caribbean fighters featured
- Vue.js community
- Supabase for backend
- Open source contributors

---

## 📈 Roadmap

### Version 2.1
- [ ] Mobile app (React Native)
- [ ] Live event streaming
- [ ] Advanced analytics
- [ ] Merchandise shop

### Version 2.2
- [ ] Video highlights
- [ ] Podcasts
- [ ] Event ticketing
- [ ] User betting (predictions)

### Version 3.0
- [ ] AI-powered recommendations
- [ ] Machine learning rankings
- [ ] VR fight experience
- [ ] Blockchain integration

---

## 🚀 Getting Help

### Common Issues

**Port already in use:**
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

**Database connection error:**
```bash
# Check Supabase credentials in .env
# Verify network connectivity
# Check PostgreSQL is running
```

**Frontend not loading:**
```bash
# Clear browser cache
# Restart dev server
# Check VITE_API_URL in .env
```

---

## 📞 Quick Links

- GitHub: https://github.com/yourusername/jamaica-fight-week-v2
- Live Site: https://jamaicafightweek.com
- Documentation: `/docs`
- API Reference: `/docs/API.md`
- Issues: https://github.com/yourusername/jamaica-fight-week-v2/issues

---

**Jamaica Fight Week v2 - Built with ❤️ for Caribbean combat sports**

Version: 2.0.0  
Status: Production Ready ✨  
Cost: $0/month 💰  
Last Updated: 2025-06-21
