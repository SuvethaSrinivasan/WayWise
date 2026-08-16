import sqlite3
import json
import os
from app.config import DB_PATH

def init_db():
    """Initialize SQLite tables for user preferences, contacts, saved routes, and reports."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # User preferences
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS preferences (
            id INTEGER PRIMARY KEY AUTO_INCREMENT,
            user_id TEXT UNIQUE DEFAULT 'default_user',
            preferred_language TEXT DEFAULT 'en',
            weight_weather REAL DEFAULT 0.20,
            weight_flood REAL DEFAULT 0.30,
            weight_traffic REAL DEFAULT 0.20,
            weight_road REAL DEFAULT 0.15,
            weight_climate REAL DEFAULT 0.15,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Emergency Contacts
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS emergency_contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT DEFAULT 'default_user',
            name TEXT NOT NULL,
            phone TEXT NOT NULL,
            relationship TEXT DEFAULT 'Contact',
            is_active INTEGER DEFAULT 1
        )
    ''')
    
    # Saved Routes & Risk Info
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS saved_routes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT DEFAULT 'default_user',
            title TEXT NOT NULL,
            source_name TEXT NOT NULL,
            dest_name TEXT NOT NULL,
            source_coords TEXT NOT NULL,
            dest_coords TEXT NOT NULL,
            risk_score REAL NOT NULL,
            risk_level TEXT NOT NULL,
            saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Crowdsourced Safety Reports
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS safety_reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            hazard_type TEXT NOT NULL,
            description TEXT,
            lat REAL NOT NULL,
            lng REAL NOT NULL,
            severity TEXT DEFAULT 'Medium',
            reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Insert default preferences if not existing
    cursor.execute("SELECT COUNT(*) FROM preferences WHERE user_id='default_user'")
    if cursor.fetchone()[0] == 0:
        cursor.execute('''
            INSERT INTO preferences (user_id, preferred_language, weight_weather, weight_flood, weight_traffic, weight_road, weight_climate)
            VALUES ('default_user', 'en', 0.20, 0.30, 0.20, 0.15, 0.15)
        ''')
        
    # Insert default emergency contacts if none exist
    cursor.execute("SELECT COUNT(*) FROM emergency_contacts")
    if cursor.fetchone()[0] == 0:
        cursor.execute("INSERT INTO emergency_contacts (user_id, name, phone, relationship) VALUES ('default_user', 'Emergency Control Room', '112', 'Official Control')")
        cursor.execute("INSERT INTO emergency_contacts (user_id, name, phone, relationship) VALUES ('default_user', 'Family Contact', '+91 98765 43210', 'Family')")
        
    conn.commit()
    conn.close()

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

# Preferences helper functions
def get_user_preferences(user_id='default_user'):
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM preferences WHERE user_id=?", (user_id,)).fetchone()
    conn.close()
    if row:
        return dict(row)
    return {
        "user_id": user_id,
        "preferred_language": "en",
        "weight_weather": 0.20,
        "weight_flood": 0.30,
        "weight_traffic": 0.20,
        "weight_road": 0.15,
        "weight_climate": 0.15
    }

def update_user_preferences(prefs: dict, user_id='default_user'):
    conn = get_db_connection()
    conn.execute('''
        INSERT OR REPLACE INTO preferences (id, user_id, preferred_language, weight_weather, weight_flood, weight_traffic, weight_road, weight_climate)
        VALUES ((SELECT id FROM preferences WHERE user_id=?), ?, ?, ?, ?, ?, ?, ?)
    ''', (user_id, user_id, prefs.get('preferred_language', 'en'),
          prefs.get('weight_weather', 0.20), prefs.get('weight_flood', 0.30),
          prefs.get('weight_traffic', 0.20), prefs.get('weight_road', 0.15),
          prefs.get('weight_climate', 0.15)))
    conn.commit()
    conn.close()
    return get_user_preferences(user_id)

# Emergency contacts helper functions
def get_emergency_contacts(user_id='default_user'):
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM emergency_contacts WHERE user_id=? AND is_active=1", (user_id,)).fetchall()
    conn.close()
    return [dict(r) for r in rows]

def add_emergency_contact(contact: dict, user_id='default_user'):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO emergency_contacts (user_id, name, phone, relationship)
        VALUES (?, ?, ?, ?)
    ''', (user_id, contact['name'], contact['phone'], contact.get('relationship', 'Contact')))
    contact_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return {"id": contact_id, **contact}

def delete_emergency_contact(contact_id: int):
    conn = get_db_connection()
    conn.execute("UPDATE emergency_contacts SET is_active=0 WHERE id=?", (contact_id,))
    conn.commit()
    conn.close()
    return True

# Crowdsourced Safety Reports helper functions
def get_safety_reports():
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM safety_reports ORDER BY reported_at DESC LIMIT 50").fetchall()
    conn.close()
    return [dict(r) for r in rows]

def add_safety_report(report: dict):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO safety_reports (hazard_type, description, lat, lng, severity)
        VALUES (?, ?, ?, ?, ?)
    ''', (report['hazard_type'], report.get('description', ''), report['lat'], report['lng'], report.get('severity', 'Medium')))
    report_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return {"id": report_id, **report}
