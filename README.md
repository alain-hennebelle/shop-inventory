# Inventory Management & E-commerce System

Full-stack application with Spring Boot backend and React frontend for inventory management and e-commerce.

## Features

- **Shop Interface**: Product catalog with photos, specifications, category filtering, and search
- **Shopping Cart**: Works for guests (localStorage) and authenticated users (database)
- **Checkout & Orders**: Full checkout flow with shipping addresses and order history
- **Inventory Management**: Stock tracking, low-stock alerts, analytics, and data export
- **Authentication**: JWT-based auth with registration, email verification, and password reset
- **Role-Based Access**: USER, MANAGER, and ADMIN roles with different permissions

## Tech Stack

**Backend**: Spring Boot 3.2, Spring Security, Spring Data JPA, PostgreSQL/H2
**Frontend**: React 19, Vite, Material-UI 7, React Router, Recharts

## Quick Start

### Prerequisites

- Java 17+
- Node.js 18+
- PostgreSQL (optional, H2 used by default)

### Backend

```bash
cd WebApp
./gradlew bootRun
```

Server runs on http://localhost:8080

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Dev server runs on http://localhost:5173

## Default Admin User

- **Username**: admin
- **Password**: admin123

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `/api/auth/*` | Registration, login, password reset |
| `/api/inventory/*` | CRUD operations (protected) |
| `/api/shop/*` | Public product catalog |
| `/api/cart/*` | Shopping cart operations |
| `/api/orders/*` | Order management |

## Database

- **Development**: H2 in-memory (default)
- **Production**: PostgreSQL with `--spring.profiles.active=postgres`

## License

MIT
