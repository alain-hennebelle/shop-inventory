# User Management System - Integration Guide

## Overview
A comprehensive user management system has been integrated into the WebApp inventory management application. This system includes user registration, authentication, email verification, password reset, and role-based access control.

## Features Implemented

### 1. User Registration
- Users can register with username, email, and password
- Passwords are encrypted using BCrypt
- Email verification required before account activation
- Automatic assignment of ROLE_USER upon registration

### 2. Authentication
- JWT (JSON Web Token) based authentication
- Stateless session management
- Token expiration: 24 hours (configurable)
- Spring Security integration

### 3. Email Verification
- Verification email sent upon registration
- Token-based verification (expires in 24 hours)
- Account enabled only after email verification

### 4. Password Reset
- Forgot password functionality
- Reset token sent via email (expires in 1 hour)
- Secure password update process

### 5. Role-Based Access Control (RBAC)
Three roles implemented:
- **ROLE_USER**: Basic authenticated access
- **ROLE_MANAGER**: Can manage inventory (create, update)
- **ROLE_ADMIN**: Full system access including user management and inventory deletion

## API Endpoints

### Authentication Endpoints (Public)

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}

Response: 201 Created
{
  "message": "User registered successfully. Please check your email to verify your account."
}
```

#### Verify Email
```
GET /api/auth/verify-email?token=<verification-token>

Response: 200 OK
{
  "message": "Email verified successfully. You can now login."
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "username": "john_doe",
  "password": "password123"
}

Response: 200 OK
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "type": "Bearer",
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "roles": ["ROLE_USER"]
}
```

#### Logout
```
POST /api/auth/logout
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Logged out successfully"
}
```

#### Forgot Password
```
POST /api/auth/forgot-password?email=john@example.com

Response: 200 OK
{
  "message": "Password reset email sent successfully"
}
```

#### Reset Password
```
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "<reset-token>",
  "newPassword": "newpassword123"
}

Response: 200 OK
{
  "message": "Password reset successfully"
}
```

### User Management Endpoints (Protected)

#### Get All Users (ADMIN only)
```
GET /api/users
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "enabled": true,
    "roles": [...]
  }
]
```

#### Get User by ID (USER, ADMIN)
```
GET /api/users/{id}
Authorization: Bearer <token>
```

#### Get User by Username (USER, ADMIN)
```
GET /api/users/username/{username}
Authorization: Bearer <token>
```

#### Delete User (ADMIN only)
```
DELETE /api/users/{id}
Authorization: Bearer <token>
```

## Inventory Access Control

The existing inventory endpoints now have role-based restrictions:

### Read Operations (USER, ADMIN, MANAGER)
- `GET /api/inventory`
- `GET /api/inventory/{id}`
- `GET /api/inventory/sku/{sku}`
- `GET /api/inventory/category/{category}`
- `GET /api/inventory/supplier/{supplier}`
- `GET /api/inventory/low-stock`
- `GET /api/inventory/out-of-stock`
- `GET /api/inventory/search`
- `GET /api/inventory/count`

### Write Operations (ADMIN, MANAGER)
- `POST /api/inventory` - Create item
- `PUT /api/inventory/{id}` - Update item
- `PATCH /api/inventory/{id}/quantity` - Update quantity

### Delete Operations (ADMIN only)
- `DELETE /api/inventory/{id}` - Delete item

## Configuration

### Email Configuration
Update the following properties in `application.properties`:

```properties
# Email Configuration
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

**Note**: For Gmail, you need to use an App Password, not your regular password.

### JWT Configuration
```properties
# JWT Configuration
jwt.secret=MySecretKeyForJWTTokenGenerationAndValidation2024InventoryManagementSystem
jwt.expiration=86400000
```

### Database Configuration
The system works with both H2 (development) and PostgreSQL (production):

**H2 (default)**:
```properties
spring.datasource.url=jdbc:h2:mem:inventorydb
```

**PostgreSQL**:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/inventorydb
spring.datasource.username=postgres
spring.datasource.password=yourpassword
```

## Running the Application

### 1. Start with H2 Database (Development)
```bash
./gradlew bootRun
```

### 2. Start with PostgreSQL (Production)
```bash
./gradlew bootRun --args='--spring.profiles.active=postgres'
```

### 3. Access H2 Console
```
URL: http://localhost:8080/h2-console
JDBC URL: jdbc:h2:mem:inventorydb
Username: sa
Password: (leave empty)
```

## Initial Setup

### Creating Admin User
Since new users are registered with ROLE_USER by default, you'll need to manually create an admin user:

1. Register a new user via `/api/auth/register`
2. Verify the email
3. Connect to the database and update the user's role:

```sql
-- For H2
INSERT INTO user_roles (user_id, role_id) VALUES (1, 2); -- Add ROLE_ADMIN

-- Or directly update in H2 console
UPDATE user_roles SET role_id = 2 WHERE user_id = 1;
```

## Security Notes

1. **Password Security**: All passwords are encrypted using BCrypt before storage
2. **JWT Security**: Tokens are signed using HS512 algorithm
3. **CORS Configuration**: Currently configured for `http://localhost:5173` (frontend)
4. **Token Expiration**:
   - JWT tokens: 24 hours
   - Email verification tokens: 24 hours
   - Password reset tokens: 1 hour

## Testing the Endpoints

### Using cURL

#### Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
```

#### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

#### Access Protected Endpoint
```bash
curl -X GET http://localhost:8080/api/inventory \
  -H "Authorization: Bearer <your-jwt-token>"
```

## Frontend Integration

When integrating with a frontend application:

1. **Store the JWT token** received from login response
2. **Include the token** in Authorization header for all protected requests:
   ```javascript
   headers: {
     'Authorization': `Bearer ${token}`,
     'Content-Type': 'application/json'
   }
   ```
3. **Handle 401 Unauthorized** responses by redirecting to login
4. **Implement token refresh** or re-login when token expires

## Troubleshooting

### Email Not Sending
- Verify SMTP credentials
- For Gmail, enable "Less secure app access" or use App Passwords
- Check firewall settings for port 587

### JWT Token Invalid
- Ensure token is not expired
- Verify the token is properly included in Authorization header
- Check that the JWT secret matches in configuration

### Database Errors
- Ensure database is running (for PostgreSQL)
- Check connection credentials
- Verify tables are created (should auto-create with `ddl-auto=update`)

## Project Structure

```
com.inventory/
├── config/
│   └── SecurityConfig.java          # Security configuration
├── controller/
│   ├── AuthController.java          # Authentication endpoints
│   ├── UserController.java          # User management
│   └── InventoryItemController.java # Inventory (updated with security)
├── dto/
│   ├── RegisterRequest.java
│   ├── LoginRequest.java
│   ├── AuthResponse.java
│   ├── MessageResponse.java
│   └── ResetPasswordRequest.java
├── exception/
│   ├── UserAlreadyExistsException.java
│   ├── InvalidTokenException.java
│   ├── ResourceNotFoundException.java
│   └── GlobalExceptionHandler.java
├── model/
│   ├── User.java
│   ├── Role.java
│   ├── VerificationToken.java
│   └── PasswordResetToken.java
├── repository/
│   ├── UserRepository.java
│   ├── RoleRepository.java
│   ├── VerificationTokenRepository.java
│   └── PasswordResetTokenRepository.java
├── security/
│   ├── JwtTokenProvider.java
│   ├── JwtAuthenticationFilter.java
│   └── CustomUserDetailsService.java
└── service/
    ├── AuthService.java
    ├── UserService.java
    └── EmailService.java
```

## Next Steps

1. **Configure Email**: Update email credentials in `application.properties`
2. **Create Admin User**: Follow the Initial Setup section
3. **Test Endpoints**: Use Postman or cURL to test all endpoints
4. **Integrate Frontend**: Connect your frontend application
5. **Deploy**: Configure production database and environment variables

## Support

For issues or questions regarding the user management system, refer to:
- Spring Security Documentation: https://spring.io/projects/spring-security
- JWT Documentation: https://jwt.io/
- Spring Boot Documentation: https://spring.io/projects/spring-boot
