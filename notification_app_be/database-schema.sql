-- PostgreSQL Database Schema for AFFORDMED Vehicle Maintenance System
-- Run this script to initialize the complete database schema

-- Drop tables if they exist (careful with this in production!)
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS schedule_reminders CASCADE;
DROP TABLE IF EXISTS maintenance_schedules CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS vehicles CASCADE;

-- Users Table (Optional - for multi-user support)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role VARCHAR(50) DEFAULT 'user',
  status VARCHAR(50) DEFAULT 'active',
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Vehicles Table
CREATE TABLE vehicles (
  id SERIAL PRIMARY KEY,
  vehicle_name VARCHAR(255) NOT NULL,
  vehicle_type VARCHAR(100) NOT NULL,
  license_plate VARCHAR(20) UNIQUE NOT NULL,
  registration_date DATE,
  mileage INTEGER DEFAULT 0,
  fuel_type VARCHAR(50),
  engine_capacity VARCHAR(50),
  status VARCHAR(50) DEFAULT 'active',
  owner_name VARCHAR(255),
  contact_number VARCHAR(20),
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance Schedules Table
CREATE TABLE maintenance_schedules (
  id SERIAL PRIMARY KEY,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  maintenance_type VARCHAR(100) NOT NULL,
  scheduled_date DATE NOT NULL,
  completion_date DATE,
  started_at TIMESTAMP,
  priority VARCHAR(50) DEFAULT 'medium',
  status VARCHAR(50) DEFAULT 'pending',
  description TEXT,
  assigned_to VARCHAR(255),
  cost_estimate DECIMAL(10, 2),
  actual_cost DECIMAL(10, 2),
  notes TEXT,
  is_overdue BOOLEAN DEFAULT FALSE,
  cancellation_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Schedule Reminders Table
CREATE TABLE schedule_reminders (
  id SERIAL PRIMARY KEY,
  schedule_id INTEGER NOT NULL REFERENCES maintenance_schedules(id) ON DELETE CASCADE,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  reminder_type VARCHAR(50) DEFAULT 'email',
  reminder_date DATE NOT NULL,
  sent_date TIMESTAMP,
  sent BOOLEAN DEFAULT FALSE,
  recipient_email VARCHAR(255),
  recipient_phone VARCHAR(20),
  message TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 3,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Table
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  schedule_id INTEGER REFERENCES maintenance_schedules(id) ON DELETE CASCADE,
  vehicle_id INTEGER REFERENCES vehicles(id) ON DELETE CASCADE,
  notification_type VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  status VARCHAR(50) DEFAULT 'unread',
  priority VARCHAR(50) DEFAULT 'normal',
  action_url VARCHAR(500),
  read_at TIMESTAMP,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Indexes for better query performance
CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_vehicles_license_plate ON vehicles(license_plate);
CREATE INDEX idx_vehicles_user_id ON vehicles(user_id);

CREATE INDEX idx_schedules_vehicle_id ON maintenance_schedules(vehicle_id);
CREATE INDEX idx_schedules_status ON maintenance_schedules(status);
CREATE INDEX idx_schedules_priority ON maintenance_schedules(priority);
CREATE INDEX idx_schedules_scheduled_date ON maintenance_schedules(scheduled_date);
CREATE INDEX idx_schedules_is_overdue ON maintenance_schedules(is_overdue);

CREATE INDEX idx_reminders_schedule_id ON schedule_reminders(schedule_id);
CREATE INDEX idx_reminders_vehicle_id ON schedule_reminders(vehicle_id);
CREATE INDEX idx_reminders_status ON schedule_reminders(status);
CREATE INDEX idx_reminders_reminder_date ON schedule_reminders(reminder_date);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_status ON notifications(status);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);

-- Create Views for common queries

-- View: Pending maintenance schedules
CREATE VIEW pending_schedules AS
SELECT 
  ms.*,
  v.vehicle_name,
  v.license_plate,
  v.owner_name,
  v.contact_number
FROM maintenance_schedules ms
JOIN vehicles v ON ms.vehicle_id = v.id
WHERE ms.status = 'pending'
ORDER BY ms.scheduled_date ASC;

-- View: Overdue maintenance schedules
CREATE VIEW overdue_schedules AS
SELECT 
  ms.*,
  v.vehicle_name,
  v.license_plate,
  v.owner_name,
  v.contact_number,
  CURRENT_DATE - ms.scheduled_date as days_overdue
FROM maintenance_schedules ms
JOIN vehicles v ON ms.vehicle_id = v.id
WHERE ms.status IN ('pending', 'in-progress')
AND ms.scheduled_date < CURRENT_DATE
ORDER BY ms.scheduled_date ASC;

-- View: Upcoming schedules (within 30 days)
CREATE VIEW upcoming_schedules AS
SELECT 
  ms.*,
  v.vehicle_name,
  v.license_plate,
  v.owner_name,
  ms.scheduled_date - CURRENT_DATE as days_until
FROM maintenance_schedules ms
JOIN vehicles v ON ms.vehicle_id = v.id
WHERE ms.status = 'pending'
AND ms.scheduled_date >= CURRENT_DATE
AND ms.scheduled_date <= CURRENT_DATE + INTERVAL '30 days'
ORDER BY ms.scheduled_date ASC;

-- View: High-priority schedules
CREATE VIEW high_priority_schedules AS
SELECT 
  ms.*,
  v.vehicle_name,
  v.license_plate,
  v.vehicle_type,
  v.owner_name
FROM maintenance_schedules ms
JOIN vehicles v ON ms.vehicle_id = v.id
WHERE ms.priority = 'high'
AND ms.status IN ('pending', 'in-progress')
ORDER BY ms.scheduled_date ASC;

-- View: Maintenance cost summary
CREATE VIEW maintenance_cost_summary AS
SELECT 
  v.id,
  v.vehicle_name,
  v.license_plate,
  COUNT(ms.id) as total_schedules,
  SUM(CASE WHEN ms.status = 'completed' THEN 1 ELSE 0 END) as completed_count,
  SUM(CASE WHEN ms.status = 'pending' THEN 1 ELSE 0 END) as pending_count,
  SUM(COALESCE(ms.actual_cost, 0)) as total_spent,
  SUM(COALESCE(ms.cost_estimate, 0)) as total_estimated,
  AVG(COALESCE(ms.actual_cost, 0)) as avg_cost_per_maintenance
FROM vehicles v
LEFT JOIN maintenance_schedules ms ON v.id = ms.vehicle_id
GROUP BY v.id, v.vehicle_name, v.license_plate;

-- View: Pending reminders
CREATE VIEW pending_reminders AS
SELECT 
  sr.*,
  ms.maintenance_type,
  ms.scheduled_date,
  v.vehicle_name,
  v.license_plate
FROM schedule_reminders sr
JOIN maintenance_schedules ms ON sr.schedule_id = ms.id
JOIN vehicles v ON sr.vehicle_id = v.id
WHERE sr.status = 'pending'
AND sr.reminder_date <= CURRENT_DATE
ORDER BY sr.reminder_date ASC;

-- Constraints and Comments
COMMENT ON TABLE users IS 'System users for multi-user support';
COMMENT ON TABLE vehicles IS 'Vehicle inventory and details';
COMMENT ON TABLE maintenance_schedules IS 'Scheduled maintenance tasks';
COMMENT ON TABLE schedule_reminders IS 'Reminders for upcoming maintenance';
COMMENT ON TABLE notifications IS 'User notifications for events';

COMMENT ON COLUMN maintenance_schedules.priority IS 'Priority level: low, medium, high';
COMMENT ON COLUMN maintenance_schedules.status IS 'Status: pending, in-progress, completed, overdue, cancelled';
COMMENT ON COLUMN notifications.status IS 'Notification status: unread, read, archived';

-- Grant permissions (modify as needed for your setup)
-- GRANT SELECT ON ALL TABLES IN SCHEMA public TO app_user;
-- GRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;

-- Display created tables
\dt
\dv
