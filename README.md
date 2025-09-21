# MindGuide - AI Mental Health Support Chatbot

A comprehensive mental health support platform featuring an AI-powered chatbot, mood tracking, assessments, and personalized dashboard analytics.

## 🚀 Features

### 🤖 AI Chatbot
- **OpenAI GPT Integration**: Intelligent conversations with context awareness
- **Multilingual Support**: Communicate in multiple languages
- **Crisis Detection**: Automatic detection of crisis keywords with immediate resources
- **Anonymous Mode**: Chat without creating an account
- **Chat History**: Save and review conversation history
- **Export Functionality**: Download chat transcripts

### 📊 Dashboard & Analytics
- **Mood Tracking**: Visual mood charts with weekly/monthly trends
- **Assessment Results**: Track mental health assessment scores over time
- **Progress Analytics**: Interactive charts showing improvement patterns
- **Achievement System**: Gamified badges for daily check-ins
- **Data Export**: Export data in JSON/CSV formats

### 🔐 Security & Privacy
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: BCrypt encryption for user passwords
- **Data Encryption**: Sensitive data encryption in transit and at rest
- **Privacy Controls**: User data management and deletion options
- **Anonymous Mode**: Optional anonymous usage

### 🎨 User Experience
- **Responsive Design**: Mobile-first, accessible design
- **Dark/Light Theme**: Toggle between themes with smooth transitions
- **Accessibility**: WCAG 2.1 compliant with ARIA labels
- **Progressive Web App**: Installable on mobile devices
- **Offline Support**: Basic functionality when offline

### 📱 Assessment Tools
- **PHQ-9**: Depression screening questionnaire
- **GAD-7**: Anxiety assessment tool
- **Daily Mood Check**: Quick daily mood logging
- **Personalized Recommendations**: Based on assessment results
- **Progress Tracking**: Monitor changes over time

## 🛠️ Technology Stack

### Backend
- **Python Flask**: Web framework
- **SQLAlchemy**: ORM for database operations
- **JWT**: JSON Web Token authentication
- **OpenAI API**: GPT model integration
- **Pinecone**: Vector database for semantic search
- **BCrypt**: Password hashing

### Frontend
- **HTML5/CSS3**: Modern web standards
- **JavaScript ES6+**: Interactive functionality
- **Bootstrap 5**: CSS framework
- **Chart.js**: Data visualization
- **AOS**: Animation on scroll
- **Font Awesome**: Icons

### Database
- **PostgreSQL**: Primary database (production)
- **SQLite**: Development database
- **Redis**: Session management (optional)

### Deployment
- **Docker**: Containerization
- **Gunicorn**: WSGI server
- **Nginx**: Reverse proxy
- **Heroku/Render/AWS**: Cloud deployment options

## 📋 Prerequisites

- Python 3.8+
- Node.js 14+ (for development tools)
- PostgreSQL 12+ (for production)
- Git
- OpenAI API key
- Pinecone API key (optional)

## 🔧 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/mindguide.git
cd mindguide
```

### 2. Create Virtual Environment
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Set Up Environment Variables
```bash
cp .env.example .env
# Edit .env with your API keys and configuration
```

### 5. Initialize Database
```bash
cd src/web/backend
python init_db.py
```

### 6. Run Development Server
```bash
python app.py
```

Visit `http://localhost:5000` to access the application.

## 🌍 Environment Variables

Create a `.env` file in the root directory:

```env
# Flask Configuration
FLASK_APP=src/web/backend/app.py
FLASK_ENV=development
FLASK_SECRET_KEY=your-secret-key-here

# Database
DATABASE_URL=postgresql://username:password@localhost/mindguide
# For development: DATABASE_URL=sqlite:///mindguide.db

# OpenAI
OPENAI_API_KEY=your-openai-api-key

# Pinecone (Optional)
PINECONE_API_KEY=your-pinecone-api-key
PINECONE_ENVIRONMENT=your-pinecone-environment

# JWT
JWT_SECRET_KEY=your-jwt-secret-key
JWT_ACCESS_TOKEN_EXPIRES=3600

# Security
BCRYPT_LOG_ROUNDS=12

# Email (Optional)
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/check` - Check authentication status

### Chatbot
- `POST /api/chat/message` - Send chat message
- `GET /api/chat/history` - Get chat history
- `POST /api/chat/clear` - Clear chat history

### Mood Tracking
- `POST /api/mood/log` - Log mood entry
- `GET /api/mood/history` - Get mood history
- `GET /api/mood/stats` - Get mood statistics

### Assessments
- `POST /api/assessment/submit` - Submit assessment
- `GET /api/assessment/history` - Get assessment history
- `GET /api/assessment/types` - Get available assessment types

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/mood-trends` - Get mood trend data
- `GET /api/dashboard/activity` - Get recent activity

### Admin (Admin users only)
- `GET /api/admin/users` - Get all users
- `GET /api/admin/stats` - Get system statistics
- `POST /api/admin/user/<id>` - Update user
- `DELETE /api/admin/user/<id>` - Delete user

## 🚀 Deployment

### Local Development
```bash
# Run with Flask development server
python src/web/backend/app.py

# Run with hot reload
flask run --debug
```

### Production with Gunicorn
```bash
gunicorn --bind 0.0.0.0:5000 --workers 4 --timeout 120 src.web.backend.app:app
```

### Docker Deployment
```bash
# Build image
docker build -t mindguide .

# Run container
docker run -d -p 5000:5000 --env-file .env mindguide
```

### Heroku Deployment
```bash
# Install Heroku CLI
# Create app
heroku create your-app-name

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:mini

# Set environment variables
heroku config:set OPENAI_API_KEY=your-key
heroku config:set JWT_SECRET_KEY=your-secret

# Deploy
git push heroku main
```

### Render Deployment
```bash
# Connect GitHub repository to Render
# Set environment variables in Render dashboard
# Deploy automatically on push to main branch
```

### AWS EC2 Deployment
```bash
# SSH into EC2 instance
ssh -i your-key.pem ec2-user@your-instance-ip

# Install dependencies
sudo yum update -y
sudo yum install python3 git -y

# Clone and setup
git clone https://github.com/yourusername/mindguide.git
cd mindguide
pip3 install -r requirements.txt

# Setup systemd service
sudo cp mindguide.service /etc/systemd/system/
sudo systemctl enable mindguide
sudo systemctl start mindguide
```

## 📖 Usage Guide

### For Users
1. **Registration**: Create account with email and password
2. **Chat**: Start chatting with AI mental health assistant
3. **Mood Tracking**: Log daily mood and view trends
4. **Assessments**: Complete mental health assessments
5. **Dashboard**: View progress and analytics
6. **Settings**: Customize theme, language, and preferences

### For Developers
1. **API Documentation**: All API endpoints are documented
2. **Database Schema**: SQLAlchemy models in `models.py`
3. **Authentication**: JWT-based authentication system
4. **Error Handling**: Comprehensive error responses
5. **Testing**: Unit and integration tests available

## 🔒 Security Considerations

- **Input Validation**: All user inputs are validated and sanitized
- **SQL Injection Prevention**: Using SQLAlchemy ORM
- **XSS Protection**: HTML escaping and CSP headers
- **Rate Limiting**: API endpoints have rate limiting
- **HTTPS**: Enforced in production
- **Data Encryption**: Sensitive data encrypted at rest
- **Regular Security Updates**: Dependencies updated regularly

## ⚡ Performance Optimization

- **Database Indexing**: Optimized queries with indexes
- **Caching**: Redis caching for frequently accessed data
- **CDN**: Static assets served via CDN
- **Lazy Loading**: Images and components loaded on demand
- **Code Splitting**: JavaScript bundles split for faster loading
- **Image Optimization**: Images compressed and webp format

## ♿ Accessibility Features

- **WCAG 2.1 Compliance**: Meets accessibility standards
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: ARIA labels and semantic HTML
- **High Contrast Mode**: Support for high contrast displays
- **Font Size Controls**: Adjustable font sizes
- **Color Blind Support**: Color-blind friendly color schemes

## 🎮 Gamification Features

- **Daily Check-in Streaks**: Track consecutive days
- **Achievement Badges**: Earn badges for milestones
- **Progress Bars**: Visual progress indicators
- **Mood Streaks**: Track positive mood patterns
- **Assessment Completion**: Rewards for completing assessments
- **Social Sharing**: Share achievements (optional)

## 🌐 Multilingual Support

- **10+ Languages**: English, Spanish, French, German, Italian, Portuguese, Russian, Chinese, Japanese, Arabic
- **RTL Support**: Right-to-left language support
- **Cultural Adaptation**: Culturally appropriate content
- **Auto-translation**: AI-powered translation assistance

## 📊 Analytics & Monitoring

- **User Analytics**: Anonymous usage statistics
- **Performance Monitoring**: Application performance metrics
- **Error Tracking**: Error logging and reporting
- **Health Checks**: System health monitoring
- **Uptime Monitoring**: Service availability tracking

## 🆘 Crisis Resources

The application provides immediate access to crisis resources:

- **National Suicide Prevention Lifeline**: 988
- **Crisis Text Line**: Text HOME to 741741
- **SAMHSA National Helpline**: 1-800-662-4357
- **International Crisis Lines**: Country-specific resources
- **Local Emergency Services**: 911 (US) or local equivalent

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for detailed contribution guidelines.

## 🐛 Bug Reports

Report bugs by opening an issue with:
- Bug description
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots (if applicable)
- Environment details

## 📧 Support

For support and questions:
- 📧 Email: support@mindguide.com
- 💬 Discord: [Join our server](https://discord.gg/mindguide)
- 📚 Documentation: [Wiki](https://github.com/yourusername/mindguide/wiki)
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/mindguide/issues)

## 🙏 Acknowledgments

- OpenAI for GPT models
- Mental health professionals for content review
- Open source contributors
- Beta testers and users
- Mental health advocacy organizations

## 📈 Roadmap

### Phase 1 (Current)
- ✅ Basic chatbot functionality
- ✅ User authentication
- ✅ Mood tracking
- ✅ Assessment tools
- ✅ Dashboard analytics

### Phase 2 (Q1 2026)
- 🔄 Mobile app development
- 🔄 Advanced AI personalization
- 🔄 Therapist connection feature
- 🔄 Group support features
- 🔄 Advanced analytics

### Phase 3 (Q2 2026)
- 📋 Voice interaction
- 📋 Video therapy sessions
- 📋 AI-powered recommendations
- 📋 Community features
- 📋 Advanced reporting

---

**⚠️ Important Disclaimer**: This application is not a substitute for professional mental health care. If you're experiencing a mental health crisis, please contact emergency services or a mental health professional immediately.

Made with ❤️ for mental health awareness and support.