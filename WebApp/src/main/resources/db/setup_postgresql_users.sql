-- PostgreSQL User Setup Script for Inventory Management Application
-- This script implements security best practices with principle of least privilege
--
-- IMPORTANT: Run this script as the PostgreSQL superuser (postgres)
-- Usage: psql -U postgres -f setup_postgresql_users.sql
--
-- This creates:
-- 1. Database: inventory_db
-- 2. Admin User: inventory_admin (for schema migrations)
-- 3. Application User: inventory_app (for runtime operations with limited permissions)

-- ============================================================================
-- STEP 1: Create the Database
-- ============================================================================

-- Check if database exists, create if it doesn't
SELECT 'Creating database inventory_db...' AS status;

-- Drop existing database if you want a fresh start (CAREFUL!)
-- DROP DATABASE IF EXISTS inventory_db;

-- Create the database with UTF-8 encoding
CREATE DATABASE inventory_db
    WITH
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TEMPLATE = template0;

\c inventory_db

-- ============================================================================
-- STEP 2: Create the Admin User (for schema migrations)
-- ============================================================================

SELECT 'Creating admin user: inventory_admin...' AS status;

-- Drop user if exists (for re-running script)
DROP USER IF EXISTS inventory_admin;

-- Create the admin user with limited privileges (NOT a superuser)
CREATE USER inventory_admin
    WITH
    PASSWORD 'CHANGE_THIS_ADMIN_PASSWORD'  -- *** CHANGE THIS PASSWORD ***
    LOGIN
    NOSUPERUSER
    NOCREATEDB
    NOCREATEROLE
    INHERIT
    NOREPLICATION;

-- Grant connection privileges
GRANT CONNECT ON DATABASE inventory_db TO inventory_admin;

-- Grant schema creation privileges (needed for Hibernate migrations)
GRANT CREATE ON DATABASE inventory_db TO inventory_admin;

-- Grant all privileges on the public schema
GRANT ALL PRIVILEGES ON SCHEMA public TO inventory_admin;

-- Make admin user the owner of the public schema
-- This allows Hibernate to create/modify tables
ALTER SCHEMA public OWNER TO inventory_admin;

-- Grant all privileges on all existing tables in public schema
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO inventory_admin;

-- Grant all privileges on all existing sequences
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO inventory_admin;

-- Set default privileges for future objects created by admin
ALTER DEFAULT PRIVILEGES FOR ROLE inventory_admin IN SCHEMA public
    GRANT ALL PRIVILEGES ON TABLES TO inventory_admin;

ALTER DEFAULT PRIVILEGES FOR ROLE inventory_admin IN SCHEMA public
    GRANT ALL PRIVILEGES ON SEQUENCES TO inventory_admin;

-- ============================================================================
-- STEP 3: Create the Application User (for runtime operations)
-- ============================================================================

SELECT 'Creating application user: inventory_app...' AS status;

-- Drop user if exists (for re-running script)
DROP USER IF EXISTS inventory_app;

-- Create the application user with MINIMAL privileges
CREATE USER inventory_app
    WITH
    PASSWORD 'CHANGE_THIS_APP_PASSWORD'  -- *** CHANGE THIS PASSWORD ***
    LOGIN
    NOSUPERUSER
    NOCREATEDB
    NOCREATEROLE
    INHERIT
    NOREPLICATION;

-- Grant connection privileges
GRANT CONNECT ON DATABASE inventory_db TO inventory_app;

-- Grant schema usage (but NOT creation)
GRANT USAGE ON SCHEMA public TO inventory_app;

-- Grant SELECT, INSERT, UPDATE on all existing tables (NO DELETE)
-- This implements least privilege - app cannot delete records
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO inventory_app;

-- Grant sequence usage for auto-increment IDs
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO inventory_app;

-- Set default privileges so future tables created by admin get same permissions
ALTER DEFAULT PRIVILEGES FOR ROLE inventory_admin IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE ON TABLES TO inventory_app;

ALTER DEFAULT PRIVILEGES FOR ROLE inventory_admin IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO inventory_app;

-- ============================================================================
-- STEP 4: Verify Permissions
-- ============================================================================

SELECT 'Verifying user setup...' AS status;

-- List all users
\du

-- Show database information
\l inventory_db

-- Show schema ownership
SELECT schema_name, schema_owner
FROM information_schema.schemata
WHERE schema_name = 'public';

-- ============================================================================
-- STEP 5: Security Recommendations
-- ============================================================================

SELECT '
================================================================================
SECURITY SETUP COMPLETE!
================================================================================

IMPORTANT NEXT STEPS:

1. UPDATE PASSWORDS:
   Run these commands to change the default passwords:

   ALTER USER inventory_admin PASSWORD ''your_secure_admin_password'';
   ALTER USER inventory_app PASSWORD ''your_secure_app_password'';

2. ENABLE SCRAM-SHA-256 AUTHENTICATION (Recommended):
   Edit postgresql.conf:
   password_encryption = ''scram-sha-256''

   Then reload:
   SELECT pg_reload_conf();

3. CONFIGURE pg_hba.conf:
   Add these lines (adjust IP addresses for your setup):

   # TYPE  DATABASE        USER              ADDRESS          METHOD
   local   inventory_db    inventory_admin                    scram-sha-256
   local   inventory_db    inventory_app                      scram-sha-256
   host    inventory_db    inventory_admin   127.0.0.1/32     scram-sha-256
   host    inventory_db    inventory_app     127.0.0.1/32     scram-sha-256

   Then reload:
   SELECT pg_reload_conf();

4. UPDATE APPLICATION CONFIGURATION:
   Use inventory_app user in application-postgres.properties
   Use inventory_admin user in application-migration.properties

5. ENABLE SSL/TLS:
   For production, ensure SSL is enabled in postgresql.conf:
   ssl = on

   And update connection string:
   jdbc:postgresql://localhost:5432/inventory_db?sslmode=require

6. STORE CREDENTIALS SECURELY:
   Use environment variables, not plain text in properties files:
   DB_USERNAME=inventory_app
   DB_PASSWORD=your_secure_app_password

================================================================================
USER SUMMARY:
================================================================================

inventory_admin:
  Purpose: Schema migrations and DDL operations
  Permissions: CREATE, ALTER, DROP tables/indexes/sequences
  Usage: Run Hibernate migrations during deployment
  Profile: application-migration.properties

inventory_app:
  Purpose: Runtime application operations
  Permissions: SELECT, INSERT, UPDATE only (NO DELETE, NO DDL)
  Usage: Normal application runtime
  Profile: application-postgres.properties or application-production.properties

================================================================================
' AS setup_complete;
