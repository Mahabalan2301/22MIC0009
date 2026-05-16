#!/bin/bash
# Database Setup Script for AFFORDMED
# Run this script to initialize PostgreSQL database

set -e  # Exit on error

echo "==============================================="
echo "AFFORDMED Database Setup Script"
echo "==============================================="
echo ""

# Check if psql is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL (psql) not found!"
    echo "Please install PostgreSQL first:"
    echo "  Windows: https://www.postgresql.org/download/windows/"
    echo "  macOS: brew install postgresql"
    echo "  Linux: sudo apt install postgresql"
    exit 1
fi

echo "✓ PostgreSQL found"
echo ""

# Get configuration from user
echo "Enter PostgreSQL Configuration:"
echo ""

read -p "PostgreSQL Host (default: localhost): " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "PostgreSQL Port (default: 5432): " DB_PORT
DB_PORT=${DB_PORT:-5432}

read -p "PostgreSQL Admin User (default: postgres): " ADMIN_USER
ADMIN_USER=${ADMIN_USER:-postgres}

read -sp "PostgreSQL Admin Password: " ADMIN_PASSWORD
echo ""

read -p "New Database User (default: affordmed_user): " DB_USER
DB_USER=${DB_USER:-affordmed_user}

read -sp "New Database User Password: " DB_PASSWORD
echo ""

read -p "New Database Name (default: affordmed_db): " DB_NAME
DB_NAME=${DB_NAME:-affordmed_db}

echo ""
echo "Configuration Summary:"
echo "  Host: $DB_HOST"
echo "  Port: $DB_PORT"
echo "  Database: $DB_NAME"
echo "  User: $DB_USER"
echo ""

read -p "Continue with this configuration? (y/n): " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup cancelled."
    exit 0
fi

echo ""
echo "==============================================="
echo "Step 1: Creating database user..."
echo "==============================================="

# Create user and database
PGPASSWORD=$ADMIN_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $ADMIN_USER -tc "SELECT 1 FROM pg_user WHERE usename = '$DB_USER'" | grep -q 1 || \
PGPASSWORD=$ADMIN_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $ADMIN_USER << EOF
CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';
ALTER ROLE $DB_USER CREATEDB;
EOF

echo "✓ User created (or already exists)"
echo ""

echo "==============================================="
echo "Step 2: Creating database..."
echo "==============================================="

PGPASSWORD=$ADMIN_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $ADMIN_USER -tc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1 || \
PGPASSWORD=$ADMIN_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $ADMIN_USER << EOF
CREATE DATABASE $DB_NAME OWNER $DB_USER;
EOF

echo "✓ Database created (or already exists)"
echo ""

echo "==============================================="
echo "Step 3: Granting permissions..."
echo "==============================================="

PGPASSWORD=$ADMIN_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $ADMIN_USER -d $DB_NAME << EOF
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
EOF

echo "✓ Permissions granted"
echo ""

echo "==============================================="
echo "Step 4: Running schema migration..."
echo "==============================================="

if [ ! -f "database-schema.sql" ]; then
    echo "❌ database-schema.sql not found in current directory!"
    echo "Please run this script from the notification_app_be directory"
    exit 1
fi

PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f database-schema.sql

echo ""
echo "✓ Database schema created"
echo ""

echo "==============================================="
echo "Step 5: Verifying installation..."
echo "==============================================="

PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME << EOF
SELECT 'Tables created:' as status;
SELECT COUNT(*) as table_count FROM information_schema.tables WHERE table_schema = 'public';
SELECT 'Views created:' as status;
SELECT COUNT(*) as view_count FROM information_schema.tables WHERE table_type = 'VIEW';
EOF

echo ""
echo "==============================================="
echo "✓ Setup Complete!"
echo "==============================================="
echo ""
echo "Update your .env file with:"
echo ""
echo "  DB_HOST=$DB_HOST"
echo "  DB_PORT=$DB_PORT"
echo "  DB_USER=$DB_USER"
echo "  DB_PASSWORD=$DB_PASSWORD"
echo "  DB_NAME=$DB_NAME"
echo ""
echo "Then start the server with: npm run dev"
echo ""
