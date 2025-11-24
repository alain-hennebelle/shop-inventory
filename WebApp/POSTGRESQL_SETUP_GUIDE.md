# PostgreSQL Setup Guide for Inventory Management Application

This guide explains how to securely configure PostgreSQL for the Inventory Management application following security best practices.

## Table of Contents

1. [Security Overview](#security-overview)
2. [Prerequisites](#prerequisites)
3. [Initial Setup](#initial-setup)
4. [Database User Strategy](#database-user-strategy)
5. [Step-by-Step Setup](#step-by-step-setup)
6. [Environment Configuration](#environment-configuration)
7. [Running the Application](#running-the-application)
8. [Security Hardening](#security-hardening)
9. [Troubleshooting](#troubleshooting)
10. [Production Deployment Checklist](#production-deployment-checklist)

---

## Security Overview

### Why Not Use the `postgres` Superuser?

**NEVER** use the `postgres` superuser account for application database access. This is a critical security vulnerability because:

- **Unrestricted Access**: Superusers bypass all permission checks
- **OS Command Execution**: Can execute arbitrary operating system commands
- **No Safety Net**: Can accidentally drop databases/tables with no protection
- **Attack Surface**: If credentials are compromised, attackers have complete control
- **Violates Principle of Least Privilege**: The fundamental security principle

### Our Two-User Strategy

This application implements a secure two-user approach:

| User | Purpose | Permissions | Usage |
|------|---------|-------------|-------|
| `inventory_admin` | Schema migrations | CREATE, ALTER, DROP tables/indexes | Deployment only |
| `inventory_app` | Runtime operations | SELECT, INSERT, UPDATE (NO DELETE) | Normal application runtime |

This separation ensures:
- **Limited blast radius** if application credentials are compromised
- **Schema protection** from accidental modifications
- **Clear audit trail** of who did what
- **Compliance** with security best practices

---

## Prerequisites

Before starting, ensure you have:

1. **PostgreSQL 12 or higher** installed
   - Download: https://www.postgresql.org/download/
   - Verify: `psql --version`

2. **PostgreSQL service running**
   ```bash
   # Linux/macOS
   sudo systemctl status postgresql

   # Windows (run as Administrator)
   pg_ctl status
   ```

3. **Access to PostgreSQL superuser** (postgres)
   - You'll need this only for initial setup
   - After setup, you won't use this account

4. **Java 17 or higher** (for Spring Boot)
   ```bash
   java -version
   ```

---

## Initial Setup

### Step 1: Access PostgreSQL as Superuser

```bash
# Linux/macOS
sudo -u postgres psql

# Windows
psql -U postgres
```

You'll see the PostgreSQL prompt: `postgres=#`

### Step 2: Run the User Setup Script

We've provided a SQL script that creates everything you need:

```bash
# From the WebApp directory
psql -U postgres -f src/main/resources/db/setup_postgresql_users.sql
```

This script will:
1. Create the `inventory_db` database
2. Create the `inventory_admin` user with DDL permissions
3. Create the `inventory_app` user with limited runtime permissions
4. Set up proper ownership and privileges

### Step 3: Change Default Passwords

**CRITICAL**: The script uses placeholder passwords. Change them immediately:

```sql
-- Connect as postgres superuser
psql -U postgres -d inventory_db

-- Change admin password
ALTER USER inventory_admin PASSWORD 'your_strong_admin_password';

-- Change app password
ALTER USER inventory_app PASSWORD 'your_strong_app_password';
```

**Password Requirements**:
- At least 16 characters
- Mix of uppercase, lowercase, numbers, and symbols
- Not related to username or database name
- Unique (don't reuse passwords)

### Step 4: Verify Setup

```sql
-- List all users and their privileges
\du

-- Expected output:
-- inventory_admin | | {}
-- inventory_app   | | {}

-- Check schema ownership
SELECT schema_name, schema_owner
FROM information_schema.schemata
WHERE schema_name = 'public';

-- Expected: public | inventory_admin

-- Exit psql
\q
```

---

## Database User Strategy

### inventory_admin (Schema Owner)

**Permissions**:
- CONNECT to database
- CREATE on database (can create schemas)
- ALL privileges on `public` schema
- Owner of `public` schema
- Can CREATE, ALTER, DROP tables, indexes, sequences

**When to Use**:
- Initial database setup
- Schema migrations (after changing entity classes)
- Deployment updates
- Adding new tables or columns

**Spring Profile**: `migration`

**Security Notes**:
- Store credentials separately from app credentials
- Use only during controlled deployment windows
- Never use at runtime
- Audit all uses of this account

### inventory_app (Runtime User)

**Permissions**:
- CONNECT to database
- USAGE on `public` schema
- SELECT, INSERT, UPDATE on all tables (NO DELETE)
- USAGE, SELECT on sequences (for auto-increment IDs)

**When to Use**:
- Normal application runtime
- Development and testing
- Production operations

**Spring Profiles**: `postgres`, `production`

**Security Notes**:
- Cannot modify schema structure (safe from SQL injection DDL attacks)
- Cannot delete records (implement soft deletes if needed)
- Minimal permissions reduce attack surface

---

## Step-by-Step Setup

### 1. Create Environment Variables

Create a `.env` file in your home directory or project root (see `.env.example`):

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=inventory_db

# Runtime User (inventory_app)
DB_USERNAME=inventory_app
DB_PASSWORD=your_strong_app_password

# Admin User (inventory_admin) - for migrations
DB_ADMIN_USERNAME=inventory_admin
DB_ADMIN_PASSWORD=your_strong_admin_password

# JWT Configuration
JWT_SECRET=your_very_long_and_random_secret_key_here_at_least_256_bits
JWT_EXPIRATION=86400000

# Email Configuration (for Gmail)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-gmail-app-password

# CORS (update for production)
CORS_ALLOWED_ORIGINS=http://localhost:5173

# Logging (production)
LOG_FILE_PATH=/var/log/inventory-app/application.log

# Connection Pool Size (production)
DB_POOL_SIZE=20
DB_POOL_MIN_IDLE=10
```

### 2. Load Environment Variables

**Linux/macOS**:
```bash
# Add to ~/.bashrc or ~/.zshrc
export $(cat .env | xargs)

# Or use direnv (recommended)
# Install: https://direnv.net/
# Then create .envrc:
dotenv .env
```

**Windows**:
```cmd
# PowerShell
Get-Content .env | ForEach-Object {
    $name, $value = $_.split('=')
    Set-Item -Path env:$name -Value $value
}

# Or set manually
set DB_USERNAME=inventory_app
set DB_PASSWORD=your_password
```

**IntelliJ IDEA / Eclipse**:
1. Go to Run Configuration
2. Add Environment Variables section
3. Load from `.env` file or set manually

### 3. Run Schema Migration

**First Time Setup**:

```bash
# From WebApp directory
./gradlew bootRun --args='--spring.profiles.active=migration'
```

This will:
- Connect using `inventory_admin` user
- Create all tables based on your entity classes
- Run `data.sql` to populate initial data (roles)
- Show SQL statements in console

**Expected Output**:
```
Hibernate: create table users (...)
Hibernate: create table roles (...)
Hibernate: create table inventory_items (...)
...
Application started successfully
```

**Stop the application** after schema is created (Ctrl+C).

### 4. Verify Schema Creation

```bash
psql -U inventory_admin -d inventory_db

# List all tables
\dt

# Expected output:
# public | inventory_items        | table | inventory_admin
# public | roles                  | table | inventory_admin
# public | users                  | table | inventory_admin
# ...

# Check a table structure
\d users

# Exit
\q
```

---

## Environment Configuration

### Spring Profiles Explained

We have three profiles for different use cases:

#### 1. `migration` - Schema Migrations

**File**: `application-migration.properties`

**Purpose**: Create and update database schema

**User**: `inventory_admin`

**Settings**:
- `ddl-auto=update` (can modify schema)
- SQL logging enabled
- Small connection pool

**Usage**:
```bash
./gradlew bootRun --args='--spring.profiles.active=migration'
```

#### 2. `postgres` - Development/Testing

**File**: `application-postgres.properties`

**Purpose**: Development and testing with PostgreSQL

**User**: `inventory_app`

**Settings**:
- `ddl-auto=validate` (validates schema, no changes)
- SQL logging enabled
- Standard connection pool
- SSL preferred (not required)

**Usage**:
```bash
./gradlew bootRun --args='--spring.profiles.active=postgres'
```

#### 3. `production` - Production

**File**: `application-production.properties`

**Purpose**: Production deployment

**User**: `inventory_app`

**Settings**:
- `ddl-auto=validate` (validates only)
- SQL logging disabled
- Large connection pool
- SSL required
- All credentials from environment variables
- Enhanced security settings

**Usage**:
```bash
./gradlew bootRun --args='--spring.profiles.active=production'
```

---

## Running the Application

### Development Workflow

1. **First time setup**:
   ```bash
   # Run migration to create schema
   ./gradlew bootRun --args='--spring.profiles.active=migration'
   # Stop after schema creation (Ctrl+C)

   # Run with postgres profile for development
   ./gradlew bootRun --args='--spring.profiles.active=postgres'
   ```

2. **After entity changes**:
   ```bash
   # Run migration to update schema
   ./gradlew bootRun --args='--spring.profiles.active=migration'
   # Stop after update

   # Resume development
   ./gradlew bootRun --args='--spring.profiles.active=postgres'
   ```

3. **Regular development**:
   ```bash
   # Just use postgres profile
   ./gradlew bootRun --args='--spring.profiles.active=postgres'
   ```

### Production Deployment

1. **Set up environment variables** on production server

2. **Run schema migration** (one-time or during updates):
   ```bash
   ./gradlew bootRun --args='--spring.profiles.active=migration'
   ```

3. **Stop and run production**:
   ```bash
   ./gradlew bootRun --args='--spring.profiles.active=production'
   ```

4. **Or use systemd/Docker** (recommended):
   ```bash
   # Example systemd service
   ExecStart=/usr/bin/java -jar app.jar --spring.profiles.active=production
   ```

---

## Security Hardening

### 1. Enable SCRAM-SHA-256 Authentication

SCRAM-SHA-256 is more secure than MD5 (which is deprecated).

**Edit `postgresql.conf`**:
```
password_encryption = 'scram-sha-256'
```

**Reload configuration**:
```sql
psql -U postgres
SELECT pg_reload_conf();
```

**Update user passwords** to use new encryption:
```sql
ALTER USER inventory_admin PASSWORD 'same_password_but_now_scram';
ALTER USER inventory_app PASSWORD 'same_password_but_now_scram';
```

**Verify**:
```sql
SELECT rolname, rolpassword ~ '^SCRAM-SHA-256\$' AS has_scram
FROM pg_authid
WHERE rolcanlogin;

-- Expected: has_scram = true
```

### 2. Configure pg_hba.conf

The `pg_hba.conf` file controls client authentication.

**Edit `pg_hba.conf`** (location varies by OS):
```bash
# Linux: /etc/postgresql/[version]/main/pg_hba.conf
# macOS: /usr/local/var/postgres/pg_hba.conf
# Windows: C:\Program Files\PostgreSQL\[version]\data\pg_hba.conf
```

**Add these lines** (adjust IPs for your setup):
```
# TYPE  DATABASE        USER              ADDRESS          METHOD
# Local connections
local   inventory_db    inventory_admin                    scram-sha-256
local   inventory_db    inventory_app                      scram-sha-256

# Remote connections (localhost)
host    inventory_db    inventory_admin   127.0.0.1/32     scram-sha-256
host    inventory_db    inventory_app     127.0.0.1/32     scram-sha-256

# Remote connections (specific app server IP)
host    inventory_db    inventory_app     192.168.1.100/32 scram-sha-256

# IPv6 localhost
host    inventory_db    inventory_app     ::1/128          scram-sha-256
```

**Reload PostgreSQL**:
```bash
# Linux
sudo systemctl reload postgresql

# macOS
pg_ctl reload

# Windows (as Administrator)
pg_ctl reload -D "C:\Program Files\PostgreSQL\[version]\data"
```

### 3. Enable SSL/TLS

**For Development** (self-signed certificate):

```bash
# Generate self-signed certificate
cd $PGDATA
openssl req -new -x509 -days 365 -nodes -text -out server.crt -keyout server.key
chmod og-rwx server.key
```

**Edit `postgresql.conf`**:
```
ssl = on
ssl_cert_file = 'server.crt'
ssl_key_file = 'server.key'
```

**Restart PostgreSQL**.

**For Production**: Use proper SSL certificates from a CA (Let's Encrypt, etc.).

**Update connection string**:
```properties
# Prefer SSL (use if available)
spring.datasource.url=jdbc:postgresql://localhost:5432/inventory_db?sslmode=prefer

# Require SSL (fail if not available)
spring.datasource.url=jdbc:postgresql://localhost:5432/inventory_db?sslmode=require

# Verify certificate (production)
spring.datasource.url=jdbc:postgresql://localhost:5432/inventory_db?sslmode=verify-full&sslcert=/path/to/client.crt&sslkey=/path/to/client.key
```

### 4. Firewall Configuration

**Linux (ufw)**:
```bash
# Allow PostgreSQL only from app server
sudo ufw allow from 192.168.1.100 to any port 5432
sudo ufw deny 5432
```

**Linux (firewalld)**:
```bash
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.1.100/32" port port="5432" protocol="tcp" accept'
sudo firewall-cmd --reload
```

**Windows Firewall**:
1. Open Windows Firewall
2. Inbound Rules → New Rule
3. Port → TCP 5432
4. Allow connection from specific IPs

### 5. Regular Security Audits

**Check active connections**:
```sql
SELECT datname, usename, client_addr, state, query_start
FROM pg_stat_activity
WHERE datname = 'inventory_db';
```

**Review user permissions**:
```sql
SELECT grantee, privilege_type, table_name
FROM information_schema.role_table_grants
WHERE grantee IN ('inventory_app', 'inventory_admin');
```

**Enable connection logging** in `postgresql.conf`:
```
log_connections = on
log_disconnections = on
log_failed_authentication = on
log_line_prefix = '%t [%p]: [%l-1] user=%u,db=%d,app=%a,client=%h '
```

---

## Troubleshooting

### Connection Refused

**Symptom**: `Connection refused` or `could not connect to server`

**Causes & Solutions**:

1. **PostgreSQL not running**:
   ```bash
   # Linux
   sudo systemctl start postgresql

   # macOS
   brew services start postgresql

   # Windows
   pg_ctl start -D "C:\Program Files\PostgreSQL\[version]\data"
   ```

2. **Wrong host/port**:
   - Check `DB_HOST` and `DB_PORT` environment variables
   - Default is `localhost:5432`

3. **Firewall blocking**:
   - Check firewall rules
   - Allow port 5432

### Authentication Failed

**Symptom**: `password authentication failed for user "inventory_app"`

**Causes & Solutions**:

1. **Wrong password**:
   - Check `DB_PASSWORD` environment variable
   - Verify password in database:
     ```sql
     psql -U postgres
     ALTER USER inventory_app PASSWORD 'new_password';
     ```

2. **pg_hba.conf not configured**:
   - Check `pg_hba.conf` has entries for your users
   - Reload PostgreSQL after changes

3. **MD5 vs SCRAM mismatch**:
   - If using SCRAM-SHA-256, passwords must be re-hashed
   - Run `ALTER USER ... PASSWORD ...` again

### Permission Denied

**Symptom**: `permission denied for table users` or `must be owner of table`

**Causes & Solutions**:

1. **Using wrong user**:
   - Runtime should use `inventory_app`
   - Migration should use `inventory_admin`
   - Check `DB_USERNAME` environment variable

2. **Missing grants**:
   - Re-run setup script:
     ```bash
     psql -U postgres -f src/main/resources/db/setup_postgresql_users.sql
     ```

3. **DDL operations with runtime user**:
   - `inventory_app` cannot CREATE/ALTER/DROP
   - Use `migration` profile for schema changes

### Schema Validation Failed

**Symptom**: `Schema validation failed: table [users] not found`

**Causes & Solutions**:

1. **Schema not created yet**:
   ```bash
   # Run migration first
   ./gradlew bootRun --args='--spring.profiles.active=migration'
   ```

2. **Wrong database**:
   - Check `DB_NAME` is `inventory_db` (not `inventorydb`)

3. **Schema out of sync**:
   - Entity classes changed but schema not updated
   - Run migration profile again

### SSL Connection Issues

**Symptom**: `SSL error` or `certificate verify failed`

**Causes & Solutions**:

1. **SSL not enabled**:
   - Check `postgresql.conf`: `ssl = on`
   - Restart PostgreSQL

2. **Connection string**:
   - Use `sslmode=prefer` for development
   - Use `sslmode=require` for production

3. **Certificate issues**:
   - For self-signed certs, use `sslmode=require` (not `verify-full`)
   - For production, use proper CA-signed certificates

### Environment Variables Not Loaded

**Symptom**: Application uses default values instead of environment variables

**Causes & Solutions**:

1. **Not exported**:
   ```bash
   # Linux/macOS - must export
   export DB_PASSWORD=mypassword

   # Verify
   echo $DB_PASSWORD
   ```

2. **IntelliJ/Eclipse**:
   - Set in Run Configuration → Environment Variables
   - Or use `.env` plugin

3. **Gradle**:
   ```bash
   # Pass explicitly
   ./gradlew bootRun --args='--spring.profiles.active=postgres' \
       -DDB_USERNAME=inventory_app \
       -DDB_PASSWORD=mypassword
   ```

---

## Production Deployment Checklist

Before deploying to production, ensure:

### Security

- [ ] All passwords are strong and unique (16+ characters)
- [ ] Credentials stored in environment variables (not in code/config)
- [ ] `JWT_SECRET` is a strong, random value (not default)
- [ ] PostgreSQL uses SCRAM-SHA-256 authentication
- [ ] `pg_hba.conf` restricts connections to specific IPs
- [ ] SSL/TLS is enabled and enforced
- [ ] Database not exposed to public internet
- [ ] Firewall configured to allow only app server
- [ ] Connection pooling configured appropriately
- [ ] SQL logging disabled in production

### Database

- [ ] Database created: `inventory_db`
- [ ] Users created: `inventory_admin`, `inventory_app`
- [ ] Schema migrated using `migration` profile
- [ ] Roles populated (from `data.sql`)
- [ ] Database backups scheduled
- [ ] Backup restoration tested
- [ ] Connection limits configured

### Application

- [ ] Spring profile set to `production`
- [ ] `ddl-auto=validate` (not `update`)
- [ ] CORS configured for actual domain (not `localhost:5173`)
- [ ] Email SMTP configured correctly
- [ ] Log directory exists and writable
- [ ] Application runs as non-root user
- [ ] Systemd service configured (Linux)
- [ ] Health check endpoint working

### Monitoring

- [ ] PostgreSQL logs enabled
- [ ] Application logs being collected
- [ ] Connection monitoring in place
- [ ] Failed authentication alerts configured
- [ ] Disk space monitoring
- [ ] Performance metrics tracked

### Documentation

- [ ] Document environment variable values (securely)
- [ ] Document database connection details
- [ ] Document backup/restore procedures
- [ ] Document rollback procedures
- [ ] Create incident response plan

---

## Additional Resources

- [PostgreSQL Official Documentation](https://www.postgresql.org/docs/)
- [Spring Boot Database Configuration](https://docs.spring.io/spring-boot/docs/current/reference/html/data.html#data.sql)
- [HikariCP Configuration](https://github.com/brettwooldridge/HikariCP#configuration-knobs-baby)
- [PostgreSQL Security Checklist](https://www.enterprisedb.com/blog/how-to-secure-postgresql-security-hardening-best-practices-checklist-tips-encryption-vulnerabilities)
- [OWASP Database Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html)

---

## Getting Help

If you encounter issues not covered in this guide:

1. Check PostgreSQL logs:
   ```bash
   # Linux
   sudo tail -f /var/log/postgresql/postgresql-[version]-main.log

   # macOS
   tail -f /usr/local/var/log/postgres.log
   ```

2. Check application logs:
   ```bash
   # Console output shows SQL and errors
   ```

3. Enable debug logging:
   ```properties
   logging.level.org.hibernate=DEBUG
   logging.level.org.springframework.jdbc=DEBUG
   ```

4. Test database connection manually:
   ```bash
   psql -U inventory_app -d inventory_db -h localhost
   ```

5. Review this guide's troubleshooting section

For application-specific issues, check the main README.md and USER_MANAGEMENT_README.md.

---

## Summary

This guide implements security best practices for PostgreSQL database configuration:

- **Two-user strategy** (admin for migrations, app for runtime)
- **Principle of least privilege** (minimal permissions for each role)
- **Environment variables** for credential management
- **SSL/TLS encryption** for data in transit
- **SCRAM-SHA-256** authentication
- **Network restrictions** via pg_hba.conf
- **Proper schema validation** in production

Following these practices ensures your inventory management application has a secure, production-ready database configuration.
