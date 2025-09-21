# Database initialization script
from app import app, db

# Create all tables
with app.app_context():
    db.create_all()
    print("Database initialized successfully!")
    
    # Create admin user if it doesn't exist
    from app import User
    admin = User.query.filter_by(username='admin').first()
    if not admin:
        from app import bcrypt
        admin = User(
            username='admin',
            email='admin@mindguide.com',
            password=bcrypt.generate_password_hash('admin123').decode('utf-8'),
            is_active=True
        )
        db.session.add(admin)
        db.session.commit()
        print("Admin user created (username: admin, password: admin123)")
    
    print("Setup complete! You can now run the application.")