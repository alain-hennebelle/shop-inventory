# Inventory Management System

A full-stack web application for managing product inventory with comprehensive authentication, role-based access control, and real-time analytics.

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.1-brightgreen)
![React](https://img.shields.io/badge/React-19.2.0-blue)
![Material-UI](https://img.shields.io/badge/Material--UI-7.3.5-0081CB)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Authentication & Authorization](#authentication--authorization)
- [User Roles](#user-roles)
- [Database](#database)
- [Frontend](#frontend)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## Features

### Core Functionality
- **Inventory Management**: Full CRUD operations for inventory items
- **Stock Tracking**: Real-time quantity monitoring with low-stock alerts
- **Search & Filter**: Advanced search by name, category, supplier, SKU
- **Analytics Dashboard**: Visual charts and statistics
- **Data Export**: Export to CSV, Excel, and PDF formats

### Authentication & Security
- **User Registration**: Email verification with secure token system
- **JWT Authentication**: Stateless, token-based authentication
- **Password Reset**: Email-based password recovery
- **Role-Based Access Control (RBAC)**: Fine-grained permissions
- **BCrypt Encryption**: Secure password hashing
- **Session Management**: Automatic token expiration and refresh

### User Experience
- **Responsive Design**: Mobile-first UI with Material-UI
- **Real-time Validation**: Client and server-side validation
- **Error Handling**: User-friendly error messages
- **Loading States**: Smooth loading indicators
- **Intuitive Navigation**: Clean, modern interface

---

## Tech Stack

### Backend
- **Framework**: Spring Boot 3.2.1
- **Security**: Spring Security + JWT (jjwt 0.11.5)
- **Database**: H2 (dev) / PostgreSQL (prod)
- **ORM**: Spring Data JPA / Hibernate
- **Email**: Spring Mail (SMTP)
- **Build Tool**: Gradle 8.14 (Kotlin DSL)
- **Language**: Java 17
- **Utilities**: Lombok

### Frontend
- **Framework**: React 19.2.0
- **Build Tool**: Vite 7.2.4
- **UI Library**: Material-UI (MUI) 7.3.5
- **Routing**: React Router 7.9.6
- **HTTP Client**: Axios 1.13.2
- **Charts**: Recharts 3.5.0
- **Export**: XLSX, jsPDF, jsPDF-AutoTable
- **State Management**: React Context API

---

## Architecture

### Backend Architecture (Layered)

```
┌─────────────────────────────────────────┐
│          REST Controllers               │  ← API Endpoints
├─────────────────────────────────────────┤
│           Service Layer                 │  ← Business Logic
├─────────────────────────────────────────┤
│         Repository Layer                │  ← Data Access
├─────────────────────────────────────────┤
│          Database (JPA)                 │  ← Persistence
└─────────────────────────────────────────┘
```

**Package Structure**:
```
com.inventory/
├── config/          # Security, CORS configuration
├── controller/      # REST API endpoints
├── dto/             # Data Transfer Objects
├── exception/       # Custom exceptions & handlers
├── model/           # JPA entities
├── repository/      # Database repositories
├── security/        # JWT, authentication filters
└── service/         # Business logic
```

### Frontend Architecture

```
┌─────────────────────────────────────────┐
│        Components (UI)                  │
├─────────────────────────────────────────┤
│     Context (State Management)          │
├─────────────────────────────────────────┤
│      Services (API Layer)               │
├─────────────────────────────────────────┤
│         Axios (HTTP)                    │
└─────────────────────────────────────────┘
```

---

## Quick Start

### Prerequisites

- **Java 17** or higher
- **Node.js 18** or higher
- **npm** or **yarn**
- **PostgreSQL** (for production) - optional for development

### 1. Clone the Repository

```bash
git clone <repository-url>
cd SprintBoot1
```

### 2. Backend Setup

```bash
cd WebApp

# Build the project
./gradlew build

# Run the application (H2 database)
./gradlew bootRun

# Or run with PostgreSQL
./gradlew bootRun --args='--spring.profiles.active=postgres'
```

The backend server will start at **http://localhost:8080**

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The frontend will start at **http://localhost:5173**

### 4. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8080/api
- **H2 Console**: http://localhost:8080/h2-console

### 5. Login with Default Admin

```
Username: admin
Password: admin123
```

**IMPORTANT**: Change the default admin password immediately!

---

## Configuration

### Backend Configuration

Located in `WebApp/src/main/resources/application.properties`

#### Database Configuration

**H2 (Development - Default)**:
```properties
spring.datasource.url=jdbc:h2:mem:inventorydb
spring.datasource.username=sa
spring.datasource.password=
```

**PostgreSQL (Production)**:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/inventorydb
spring.datasource.username=postgres
spring.datasource.password=yourpassword
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
```

#### Email Configuration

Required for registration verification and password reset:

```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

**For Gmail**: Use [App Passwords](https://support.google.com/accounts/answer/185833)

#### JWT Configuration

```properties
jwt.secret=YourSecretKeyHere
jwt.expiration=86400000  # 24 hours in milliseconds
```

**Production**: Use a strong, randomly generated secret key!

#### CORS Configuration

Update allowed origins in controllers:
```java
@CrossOrigin(origins = "http://localhost:5173")  // Change for production
```

### Frontend Configuration

Located in `frontend/`

#### Environment Variables

Create `.env` file:
```env
VITE_API_BASE_URL=http://localhost:8080/api/inventory
```

#### Vite Proxy

Configured in `vite.config.js`:
```javascript
server: {
  proxy: {
    '/api': 'http://localhost:8080'
  }
}
```

---

## API Documentation

### Base URL
```
http://localhost:8080/api
```

### Authentication Endpoints (Public)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| GET | `/auth/verify-email?token=xxx` | Verify email | No |
| POST | `/auth/login` | Login user | No |
| POST | `/auth/logout` | Logout user | Yes |
| POST | `/auth/forgot-password?email=xxx` | Request password reset | No |
| POST | `/auth/reset-password` | Reset password | No |

### User Management Endpoints (Protected)

| Method | Endpoint | Description | Required Role |
|--------|----------|-------------|---------------|
| GET | `/users` | Get all users | ADMIN |
| GET | `/users/{id}` | Get user by ID | USER, ADMIN |
| GET | `/users/username/{username}` | Get user by username | USER, ADMIN |
| DELETE | `/users/{id}` | Delete user | ADMIN |
| POST | `/users/{id}/promote-to-admin` | Promote to admin | ADMIN |
| POST | `/users/{id}/promote-to-manager` | Promote to manager | ADMIN |
| PUT | `/users/{id}/roles` | Update user roles | ADMIN |

### Inventory Endpoints (Protected)

| Method | Endpoint | Description | Required Role |
|--------|----------|-------------|---------------|
| GET | `/inventory` | Get all items | USER, MANAGER, ADMIN |
| GET | `/inventory/{id}` | Get item by ID | USER, MANAGER, ADMIN |
| GET | `/inventory/sku/{sku}` | Get item by SKU | USER, MANAGER, ADMIN |
| GET | `/inventory/category/{category}` | Filter by category | USER, MANAGER, ADMIN |
| GET | `/inventory/supplier/{supplier}` | Filter by supplier | USER, MANAGER, ADMIN |
| GET | `/inventory/low-stock` | Get low stock items | USER, MANAGER, ADMIN |
| GET | `/inventory/out-of-stock` | Get out of stock items | USER, MANAGER, ADMIN |
| GET | `/inventory/search?name=xxx` | Search by name | USER, MANAGER, ADMIN |
| GET | `/inventory/count` | Get item count | USER, MANAGER, ADMIN |
| POST | `/inventory` | Create new item | MANAGER, ADMIN |
| PUT | `/inventory/{id}` | Update item | MANAGER, ADMIN |
| PATCH | `/inventory/{id}/quantity` | Update quantity | MANAGER, ADMIN |
| DELETE | `/inventory/{id}` | Delete item | ADMIN |

### Request/Response Examples

#### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepassword123"
}

# Response: 201 Created
{
  "message": "User registered successfully. Please check your email to verify your account."
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "username": "john_doe",
  "password": "securepassword123"
}

# Response: 200 OK
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "type": "Bearer",
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "roles": ["ROLE_USER"]
}
```

#### Create Inventory Item
```bash
POST /api/inventory
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "name": "Laptop Dell XPS 15",
  "description": "High-performance laptop",
  "sku": "LAPTOP-001",
  "quantity": 25,
  "price": 1299.99,
  "category": "Electronics",
  "supplier": "Dell Inc.",
  "reorderLevel": 10
}

# Response: 201 Created
{
  "id": 1,
  "name": "Laptop Dell XPS 15",
  ...
}
```

---

## Authentication & Authorization

### Authentication Flow

1. **Registration**
   - User submits registration form
   - Backend creates user account (disabled)
   - Verification email sent with token
   - User clicks verification link
   - Account activated

2. **Login**
   - User submits credentials
   - Backend validates and generates JWT
   - JWT returned to frontend
   - Frontend stores token (localStorage)

3. **Authenticated Requests**
   - Frontend includes JWT in Authorization header
   - Backend validates token on each request
   - Request processed if valid

4. **Token Expiration**
   - JWT expires after 24 hours
   - User must re-login

### JWT Token Structure

```
Authorization: Bearer eyJhbGciOiJIUzUxMiJ9...
```

### Security Features

- **BCrypt Password Hashing**: Strength 10
- **JWT Signing**: HS512 algorithm
- **CSRF Protection**: Disabled (stateless API)
- **CORS**: Configured for specific origins
- **Token Expiration**: 24 hours
- **Email Verification**: Required before login
- **Password Reset**: Time-limited tokens (1 hour)

---

## User Roles

### ROLE_USER (Default)
- View inventory items
- Search and filter inventory
- View analytics dashboard
- **Cannot**: Create, update, or delete items

### ROLE_MANAGER
- All USER permissions
- Create inventory items
- Update inventory items
- Update item quantities
- **Cannot**: Delete items or manage users

### ROLE_ADMIN
- All MANAGER permissions
- Delete inventory items
- View all users
- Delete users
- Promote users to admin/manager
- Full system access

### Creating Admin Users

#### Method 1: Default Admin (Easiest)
Login with pre-created admin account:
```
Username: admin
Password: admin123
```

#### Method 2: Promote Existing User via API
```bash
# Login as admin first
curl -X POST http://localhost:8080/api/users/2/promote-to-admin \
  -H "Authorization: Bearer <admin-jwt-token>"
```

#### Method 3: Database Update
```sql
-- Connect to H2 Console
UPDATE user_roles SET role_id = 2 WHERE user_id = 1;
UPDATE users SET enabled = true WHERE id = 1;
```

---

## Database

### H2 Database (Development)

**Access H2 Console**: http://localhost:8080/h2-console

**Connection Settings**:
- JDBC URL: `jdbc:h2:mem:inventorydb`
- Username: `sa`
- Password: (empty)

**Features**:
- In-memory database
- Auto-creates schema
- Sample data included
- Data lost on restart

### PostgreSQL (Production)

**Setup**:
```bash
# Create database
createdb inventorydb

# Update application.properties
spring.profiles.active=postgres
```

**Connection**:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/inventorydb
spring.datasource.username=postgres
spring.datasource.password=yourpassword
```

### Database Schema

**Tables**:
- `users` - User accounts
- `roles` - Available roles
- `user_roles` - User-role mapping
- `verification_tokens` - Email verification tokens
- `password_reset_tokens` - Password reset tokens
- `inventory_items` - Inventory data

### Sample Data

Located in `WebApp/src/main/resources/data.sql`:
- 3 roles (USER, ADMIN, MANAGER)
- 1 default admin user
- 10 sample inventory items

---

## Frontend

### Project Structure

```
frontend/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── InventoryForm.jsx
│   │   ├── InventoryTable.jsx
│   │   └── DeleteConfirmDialog.jsx
│   ├── context/           # State management
│   │   ├── AuthContext.jsx
│   │   └── InventoryContext.jsx
│   ├── pages/             # Route pages
│   │   ├── Dashboard.jsx
│   │   ├── InventoryList.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── ForgotPassword.jsx
│   │   └── ResetPassword.jsx
│   ├── services/          # API integration
│   │   ├── api.js         # Inventory API
│   │   └── auth.js        # Auth API
│   ├── utils/             # Utilities
│   │   └── export.js      # Export functions
│   ├── App.jsx            # Main app component
│   └── main.jsx           # Entry point
├── package.json
└── vite.config.js
```

### State Management

Uses **React Context API**:

- `AuthContext` - User authentication state
- `InventoryContext` - Inventory data and operations

### Routing

```javascript
/ → Dashboard (analytics)
/inventory → Inventory list (CRUD)
/login → Login page
/register → Registration page
/forgot-password → Password reset request
/reset-password → Password reset form
```

### Protected Routes

All routes except `/login`, `/register`, `/forgot-password`, and `/reset-password` require authentication.

### Material-UI Theming

Custom theme in `App.jsx`:
```javascript
const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    // ... customize colors
  }
});
```

---

## Testing

### Backend Tests

```bash
cd WebApp

# Run all tests
./gradlew test

# Run with coverage
./gradlew test jacocoTestReport
```

### Frontend Tests

```bash
cd frontend

# Run tests (if configured)
npm test

# Lint code
npm run lint
```

### Manual API Testing

#### Using cURL

```bash
# Register
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"password123"}'

# Get inventory (requires JWT)
curl -X GET http://localhost:8080/api/inventory \
  -H "Authorization: Bearer <your-jwt-token>"
```

#### Using Postman

1. Import collection from `docs/postman/` (if available)
2. Set `{{baseUrl}}` variable to `http://localhost:8080`
3. Login to get JWT token
4. Use token in Authorization header for protected requests

---

## Deployment

### Backend Deployment

#### JAR Build
```bash
cd WebApp
./gradlew bootJar

# JAR file created in build/libs/
java -jar build/libs/inventory-management-0.0.1-SNAPSHOT.jar
```

#### Environment Variables
```bash
export SPRING_DATASOURCE_URL=jdbc:postgresql://your-db-host:5432/inventorydb
export SPRING_DATASOURCE_USERNAME=postgres
export SPRING_DATASOURCE_PASSWORD=yourpassword
export JWT_SECRET=your-production-secret-key
export SPRING_MAIL_USERNAME=your-email@gmail.com
export SPRING_MAIL_PASSWORD=your-app-password
```

#### Docker (Optional)
```dockerfile
FROM openjdk:17-jdk-slim
COPY build/libs/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app.jar"]
```

### Frontend Deployment

```bash
cd frontend

# Build for production
npm run build

# Output in dist/ directory
# Deploy dist/ to static hosting (Vercel, Netlify, etc.)
```

#### Update API Base URL
```env
VITE_API_BASE_URL=https://your-backend-domain.com/api/inventory
```

### Production Checklist

- [ ] Change default admin password
- [ ] Update JWT secret to strong random value
- [ ] Configure production database (PostgreSQL)
- [ ] Set up email SMTP credentials
- [ ] Update CORS origins to production domain
- [ ] Enable HTTPS/SSL
- [ ] Set up database backups
- [ ] Configure logging
- [ ] Set up monitoring
- [ ] Update frontend API base URL

---

## Troubleshooting

### Backend Issues

#### Email Not Sending
- **Problem**: Registration email not received
- **Solution**:
  - Verify SMTP credentials in `application.properties`
  - For Gmail, use App Passwords
  - Check firewall allows port 587
  - Registration still succeeds; verify manually via H2 console

#### JWT Token Invalid
- **Problem**: 401 Unauthorized errors
- **Solution**:
  - Check token not expired (24 hours)
  - Verify token in Authorization header format: `Bearer <token>`
  - Ensure JWT secret matches in config

#### Database Connection Error
- **Problem**: Cannot connect to PostgreSQL
- **Solution**:
  - Verify PostgreSQL is running
  - Check connection credentials
  - Ensure database exists
  - Check firewall/network settings

#### Port Already in Use
- **Problem**: Port 8080 already in use
- **Solution**:
  ```properties
  server.port=8081  # Change in application.properties
  ```

### Frontend Issues

#### API Connection Refused
- **Problem**: Frontend cannot reach backend
- **Solution**:
  - Ensure backend is running on port 8080
  - Check CORS configuration
  - Verify proxy settings in `vite.config.js`

#### Build Errors
- **Problem**: `npm run build` fails
- **Solution**:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  npm run build
  ```

#### Module Not Found
- **Problem**: Missing dependencies
- **Solution**:
  ```bash
  npm install
  ```

### Common Errors

#### "Username is already taken"
- User already exists
- Use different username or login

#### "Email is already registered"
- Email already used
- Use different email or reset password

#### "Invalid username or password"
- Credentials incorrect
- Verify email if recently registered

#### "Account not verified"
- Check verification email
- Or verify manually in H2 console

---

## Contributing

### Development Workflow

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

### Code Style

#### Backend (Java)
- Follow Spring Boot conventions
- Use Lombok for boilerplate reduction
- Add JavaDoc for public methods
- Use `@Transactional` for database operations

#### Frontend (JavaScript/React)
- Use ESLint configuration
- Follow React best practices
- Use functional components with hooks
- Add PropTypes for component props

### Commit Messages

```
feat: Add user profile page
fix: Resolve login redirect issue
docs: Update API documentation
style: Format code with prettier
refactor: Simplify inventory service
test: Add unit tests for AuthService
```

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Additional Resources

### Documentation
- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Security Documentation](https://spring.io/projects/spring-security)
- [React Documentation](https://react.dev)
- [Material-UI Documentation](https://mui.com)

### Related Projects
- [Spring Security JWT Tutorial](https://github.com/bezkoder/spring-boot-security-jwt)
- [React Authentication Tutorial](https://github.com/gitdagray/react-jwt-auth)

### Support
For issues, questions, or feature requests, please open an issue on GitHub.

---

## Acknowledgments

- Spring Boot team for the excellent framework
- Material-UI team for the beautiful UI components
- React team for the amazing library
- All contributors to the open-source libraries used

---

**Built with ❤️ using Spring Boot and React**
