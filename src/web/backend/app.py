from flask import Flask, request, jsonify, render_template, session, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_cors import CORS
from datetime import datetime, timedelta
import openai
import os
from dotenv import load_dotenv
import json
import uuid

load_dotenv()

app = Flask(__name__, template_folder='../templates', static_folder='../static')
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-here')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///mental_health.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'your-jwt-secret-key')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)

# Initialize extensions
db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
jwt = JWTManager(app)
CORS(app)

# Configure OpenAI
openai.api_key = os.getenv('OPENAI_API_KEY')

# Database Models
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)
    daily_checkins = db.relationship('DailyCheckin', backref='user', lazy=True)
    chat_history = db.relationship('ChatHistory', backref='user', lazy=True)
    assessments = db.relationship('Assessment', backref='user', lazy=True)

class DailyCheckin(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    mood = db.Column(db.String(20), nullable=False)
    mood_score = db.Column(db.Integer, nullable=False)  # 1-10 scale
    notes = db.Column(db.Text)
    checkin_date = db.Column(db.Date, default=datetime.utcnow().date)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class ChatHistory(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    session_id = db.Column(db.String(100), nullable=False)
    user_message = db.Column(db.Text, nullable=False)
    bot_response = db.Column(db.Text, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    sentiment = db.Column(db.String(20))

class Assessment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    assessment_type = db.Column(db.String(50), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    responses = db.Column(db.Text, nullable=False)  # JSON string
    risk_level = db.Column(db.String(20))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

# Authentication Routes
@app.route('/api/auth/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')

        if not all([username, email, password]):
            return jsonify({'error': 'All fields are required'}), 400

        if User.query.filter_by(username=username).first():
            return jsonify({'error': 'Username already exists'}), 400

        if User.query.filter_by(email=email).first():
            return jsonify({'error': 'Email already exists'}), 400

        hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
        
        user = User(username=username, email=email, password=hashed_password)
        db.session.add(user)
        db.session.commit()

        access_token = create_access_token(identity=user.id)
        
        return jsonify({
            'message': 'User created successfully',
            'access_token': access_token,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email
            }
        }), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')

        if not all([username, password]):
            return jsonify({'error': 'Username and password are required'}), 400

        user = User.query.filter_by(username=username).first()

        if not user or not bcrypt.check_password_hash(user.password, password):
            return jsonify({'error': 'Invalid credentials'}), 401

        access_token = create_access_token(identity=user.id)
        
        return jsonify({
            'message': 'Login successful',
            'access_token': access_token,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email
            }
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Chatbot API
@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json()
        message = data.get('message')
        session_id = data.get('session_id', str(uuid.uuid4()))
        user_id = data.get('user_id')

        if not message:
            return jsonify({'error': 'Message is required'}), 400

        # Get user context if available
        user_context = ""
        if user_id:
            user = User.query.get(user_id)
            if user:
                # Get recent mood data
                recent_checkins = DailyCheckin.query.filter_by(user_id=user_id).order_by(DailyCheckin.created_at.desc()).limit(5).all()
                if recent_checkins:
                    avg_mood = sum(c.mood_score for c in recent_checkins) / len(recent_checkins)
                    user_context = f"User's recent average mood score: {avg_mood:.1f}/10. "

        # Create system prompt for mental health chatbot
        system_prompt = """You are a compassionate mental health support assistant. Your role is to:
        1. Provide empathetic, supportive responses
        2. Offer coping strategies and self-care suggestions
        3. Recognize signs of crisis and recommend professional help when needed
        4. Maintain a non-judgmental, caring tone
        5. Encourage users to seek professional help for serious concerns
        6. Never replace professional mental health services
        
        If someone expresses thoughts of self-harm or suicide, respond with care and provide crisis resources.
        """

        # Combine context with user message
        full_message = f"{user_context}{message}"

        # Call OpenAI API
        response = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": full_message}
            ],
            max_tokens=500,
            temperature=0.7
        )

        bot_response = response.choices[0].message.content

        # Store chat history if user is logged in
        if user_id:
            chat_history = ChatHistory(
                user_id=user_id,
                session_id=session_id,
                user_message=message,
                bot_response=bot_response
            )
            db.session.add(chat_history)
            db.session.commit()

        return jsonify({
            'response': bot_response,
            'session_id': session_id
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Mood Tracking API
@app.route('/api/mood/checkin', methods=['POST'])
@jwt_required()
def mood_checkin():
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        mood = data.get('mood')
        mood_score = data.get('mood_score')
        notes = data.get('notes', '')

        if not all([mood, mood_score]):
            return jsonify({'error': 'Mood and mood_score are required'}), 400

        # Check if user already checked in today
        today = datetime.utcnow().date()
        existing_checkin = DailyCheckin.query.filter_by(user_id=user_id, checkin_date=today).first()
        
        if existing_checkin:
            # Update existing checkin
            existing_checkin.mood = mood
            existing_checkin.mood_score = mood_score
            existing_checkin.notes = notes
        else:
            # Create new checkin
            checkin = DailyCheckin(
                user_id=user_id,
                mood=mood,
                mood_score=mood_score,
                notes=notes,
                checkin_date=today
            )
            db.session.add(checkin)
        
        db.session.commit()

        return jsonify({'message': 'Mood checkin saved successfully'}), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/mood/history', methods=['GET'])
@jwt_required()
def mood_history():
    try:
        user_id = get_jwt_identity()
        days = request.args.get('days', 30, type=int)
        
        cutoff_date = datetime.utcnow().date() - timedelta(days=days)
        history = DailyCheckin.query.filter(
            DailyCheckin.user_id == user_id,
            DailyCheckin.checkin_date >= cutoff_date
        ).order_by(DailyCheckin.checkin_date.desc()).all()

        history_data = [{
            'date': h.checkin_date.isoformat(),
            'mood': h.mood,
            'mood_score': h.mood_score,
            'notes': h.notes
        } for h in history]

        return jsonify({'history': history_data}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Assessment API
@app.route('/api/assessment', methods=['POST'])
@jwt_required()
def save_assessment():
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        assessment_type = data.get('type')
        score = data.get('score')
        responses = data.get('responses')
        risk_level = data.get('risk_level')

        if not all([assessment_type, score, responses]):
            return jsonify({'error': 'Assessment type, score, and responses are required'}), 400

        assessment = Assessment(
            user_id=user_id,
            assessment_type=assessment_type,
            score=score,
            responses=json.dumps(responses),
            risk_level=risk_level
        )
        
        db.session.add(assessment)
        db.session.commit()

        return jsonify({'message': 'Assessment saved successfully'}), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Dashboard Data API
@app.route('/api/dashboard/stats', methods=['GET'])
@jwt_required()
def dashboard_stats():
    try:
        user_id = get_jwt_identity()
        
        # Get user's stats
        total_checkins = DailyCheckin.query.filter_by(user_id=user_id).count()
        recent_checkins = DailyCheckin.query.filter_by(user_id=user_id).order_by(DailyCheckin.created_at.desc()).limit(7).all()
        
        # Calculate average mood for the last 7 days
        if recent_checkins:
            avg_mood = sum(c.mood_score for c in recent_checkins) / len(recent_checkins)
            current_streak = 0
            today = datetime.utcnow().date()
            
            # Calculate current streak
            for i, checkin in enumerate(recent_checkins):
                expected_date = today - timedelta(days=i)
                if checkin.checkin_date == expected_date:
                    current_streak += 1
                else:
                    break
        else:
            avg_mood = 0
            current_streak = 0

        return jsonify({
            'total_checkins': total_checkins,
            'avg_mood': round(avg_mood, 1),
            'current_streak': current_streak,
            'last_checkin': recent_checkins[0].checkin_date.isoformat() if recent_checkins else None
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Dashboard Statistics
@app.route('/api/dashboard/stats', methods=['GET'])
@jwt_required()
def get_dashboard_stats():
    try:
        user_id = get_jwt_identity()
        
        # Total check-ins
        total_checkins = DailyCheckin.query.filter_by(user_id=user_id).count()
        
        # Average mood score
        avg_mood_score = db.session.query(db.func.avg(DailyCheckin.mood_score)).filter_by(user_id=user_id).scalar() or 0
        
        # Current streak
        current_streak = calculate_streak(user_id)
        
        # Last check-in
        last_checkin = DailyCheckin.query.filter_by(user_id=user_id).order_by(DailyCheckin.created_at.desc()).first()
        last_checkin_date = last_checkin.created_at if last_checkin else None
        
        return jsonify({
            'total_checkins': total_checkins,
            'avg_mood_score': round(float(avg_mood_score), 1),
            'current_streak': current_streak,
            'last_checkin': last_checkin_date.isoformat() if last_checkin_date else None
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Dashboard Mood Trends
@app.route('/api/dashboard/mood-trends', methods=['GET'])
@jwt_required()
def get_mood_trends():
    try:
        user_id = get_jwt_identity()
        days = request.args.get('days', 30, type=int)
        
        # Calculate date range
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)
        
        # Get mood check-ins for the period
        checkins = DailyCheckin.query.filter(
            DailyCheckin.user_id == user_id,
            DailyCheckin.created_at >= start_date,
            DailyCheckin.created_at <= end_date
        ).order_by(DailyCheckin.created_at.asc()).all()
        
        # Group by date and calculate average mood score
        mood_data = {}
        for checkin in checkins:
            date_key = checkin.created_at.date().isoformat()
            if date_key not in mood_data:
                mood_data[date_key] = []
            mood_data[date_key].append(checkin.mood_score)
        
        # Calculate daily averages
        daily_averages = []
        current_date = start_date.date()
        while current_date <= end_date.date():
            date_key = current_date.isoformat()
            if date_key in mood_data:
                avg_score = sum(mood_data[date_key]) / len(mood_data[date_key])
                daily_averages.append({
                    'date': date_key,
                    'mood_score': round(avg_score, 1)
                })
            else:
                daily_averages.append({
                    'date': date_key,
                    'mood_score': 0
                })
            current_date += timedelta(days=1)
        
        # Filter out zero scores for cleaner chart
        daily_averages = [item for item in daily_averages if item['mood_score'] > 0]
        
        return jsonify(daily_averages), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Dashboard Recent Activity
@app.route('/api/dashboard/recent-activity', methods=['GET'])
@jwt_required()
def get_recent_activity():
    try:
        user_id = get_jwt_identity()
        limit = request.args.get('limit', 10, type=int)
        
        # Get recent mood check-ins
        mood_activities = DailyCheckin.query.filter_by(user_id=user_id).order_by(
            DailyCheckin.created_at.desc()
        ).limit(limit).all()
        
        # Get recent assessments
        assessment_activities = Assessment.query.filter_by(user_id=user_id).order_by(
            Assessment.created_at.desc()
        ).limit(limit).all()
        
        # Get recent chat sessions
        chat_activities = ChatHistory.query.filter_by(user_id=user_id).order_by(
            ChatHistory.created_at.desc()
        ).limit(limit).all()
        
        # Combine and sort all activities
        all_activities = []
        
        for activity in mood_activities:
            all_activities.append({
                'type': 'mood',
                'title': 'Mood Check-in',
                'description': f"Logged mood: {activity.mood} ({activity.mood_score}/10)",
                'created_at': activity.created_at.isoformat()
            })
        
        for activity in assessment_activities:
            all_activities.append({
                'type': 'assessment',
                'title': 'Assessment Completed',
                'description': f"Completed {activity.assessment_type} assessment",
                'created_at': activity.created_at.isoformat()
            })
        
        for activity in chat_activities:
            all_activities.append({
                'type': 'chat',
                'title': 'Chat Session',
                'description': 'Had a conversation with MindGuide',
                'created_at': activity.created_at.isoformat()
            })
        
        # Sort by created_at desc and limit
        all_activities.sort(key=lambda x: x['created_at'], reverse=True)
        all_activities = all_activities[:limit]
        
        return jsonify(all_activities), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Dashboard Achievements
@app.route('/api/dashboard/achievements', methods=['GET'])
@jwt_required()
def get_achievements():
    try:
        user_id = get_jwt_identity()
        
        # Define available badges
        badges = [
            {
                'id': 'first_checkin',
                'name': 'First Step',
                'description': 'Complete your first mood check-in',
                'icon': 'star',
                'condition': lambda user_id: DailyCheckin.query.filter_by(user_id=user_id).count() >= 1
            },
            {
                'id': 'streak_7',
                'name': 'Week Warrior',
                'description': 'Maintain a 7-day check-in streak',
                'icon': 'fire',
                'condition': lambda user_id: calculate_streak(user_id) >= 7
            },
            {
                'id': 'streak_30',
                'name': 'Monthly Master',
                'description': 'Maintain a 30-day check-in streak',
                'icon': 'calendar',
                'condition': lambda user_id: calculate_streak(user_id) >= 30
            },
            {
                'id': 'assessment_complete',
                'name': 'Self-Aware',
                'description': 'Complete your first assessment',
                'icon': 'clipboard-check',
                'condition': lambda user_id: Assessment.query.filter_by(user_id=user_id).count() >= 1
            },
            {
                'id': 'chat_first',
                'name': 'Conversation Starter',
                'description': 'Have your first chat with MindGuide',
                'icon': 'comments',
                'condition': lambda user_id: ChatHistory.query.filter_by(user_id=user_id).count() >= 1
            },
            {
                'id': 'mood_positive',
                'name': 'Positive Vibes',
                'description': 'Log 5 consecutive positive mood scores',
                'icon': 'smile',
                'condition': lambda user_id: check_consecutive_positive_moods(user_id, 5)
            }
        ]
        
        # Check which badges are earned
        user_badges = []
        for badge in badges:
            earned = badge['condition'](user_id)
            user_badges.append({
                'id': badge['id'],
                'name': badge['name'],
                'description': badge['description'],
                'icon': badge['icon'],
                'earned': earned
            })
        
        return jsonify(user_badges), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Helper function to calculate streak
def calculate_streak(user_id):
    try:
        # Get all check-ins for the user, ordered by date
        checkins = DailyCheckin.query.filter_by(user_id=user_id).order_by(
            DailyCheckin.created_at.desc()
        ).all()
        
        if not checkins:
            return 0
        
        # Calculate consecutive days
        streak = 0
        today = datetime.utcnow().date()
        
        for i, checkin in enumerate(checkins):
            checkin_date = checkin.created_at.date()
            expected_date = today - timedelta(days=i)
            
            if checkin_date == expected_date:
                streak += 1
            else:
                break
        
        return streak
        
    except Exception as e:
        return 0

# Helper function to check consecutive positive moods
def check_consecutive_positive_moods(user_id, required_count):
    try:
        # Get recent mood check-ins
        checkins = DailyCheckin.query.filter_by(user_id=user_id).order_by(
            DailyCheckin.created_at.desc()
        ).limit(required_count * 2).all()  # Get more to ensure we have enough
        
        if len(checkins) < required_count:
            return False
        
        # Check for consecutive positive scores (>= 7)
        consecutive_count = 0
        for checkin in checkins:
            if checkin.mood_score >= 7:
                consecutive_count += 1
                if consecutive_count >= required_count:
                    return True
            else:
                consecutive_count = 0
        
        return False
        
    except Exception as e:
        return False

# Admin Routes (for future admin dashboard)
@app.route('/api/admin/users', methods=['GET'])
@jwt_required()
def get_all_users():
    try:
        current_user_id = get_jwt_identity()
        current_user = User.query.get(current_user_id)
        
        if not current_user or getattr(current_user, 'role', None) != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        
        users = User.query.all()
        users_data = []
        
        for user in users:
            users_data.append({
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': getattr(user, 'first_name', None),
                'last_name': getattr(user, 'last_name', None),
                'role': getattr(user, 'role', 'user'),
                'created_at': user.created_at.isoformat(),
                'last_login': getattr(user, 'last_login', None).isoformat() if getattr(user, 'last_login', None) else None,
                'is_active': user.is_active
            })
        
        return jsonify(users_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Frontend Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/login')
def login_page():
    return render_template('login.html')

@app.route('/register')
def register_page():
    return render_template('register.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@app.route('/chat')
def chat_page():
    return render_template('chat.html')

@app.route('/assessment')
def assessment():
    return render_template('assessment.html')

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5000)