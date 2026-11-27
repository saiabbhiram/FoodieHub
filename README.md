# FoodieHub — Full-Stack Food Ordering Platform with DevOps Automation

FoodieHub is a production-style, responsive online food ordering web application built with **React.js + Vite + Tailwind CSS**, **Node.js + Express.js**, **MySQL 8**, **Docker & Nginx**, **Jenkins CI/CD**, **Docker Hub**, and **AWS EC2**.

---

## 1. Features

### Customer Features
- User registration, login, and JWT-based authentication (`bcrypt` password hashing)
- Browse food categories and search dishes with debounced filtering (price, category, vegetarian)
- View partner restaurants, menus, ratings, and submit customer reviews
- Persistent database-backed shopping cart with quantity controls and server-side totals (subtotal, 8% tax, delivery fee, free delivery over `$35`)
- Checkout with saved delivery addresses and **Cash on Delivery (COD)**
- Order confirmation, order history, and live 5-stage order status tracking (`Pending` → `Confirmed` → `Preparing` → `Out for Delivery` → `Delivered` / `Cancelled`)

### Admin Features
- Role-based Admin Dashboard with revenue, order, restaurant, and customer statistics
- Add, update, and deactivate restaurants
- Add, edit, disable, and upload images for food items; manage food categories
- Manage customer orders and update live order statuses
- Activate/deactivate registered customer accounts

---

## 2. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router DOM, Axios, Context API, Lucide React |
| **Backend** | Node.js 20, Express.js, JWT, `bcryptjs`, `express-validator`, `helmet`, `express-rate-limit`, `multer`, `winston` |
| **Database** | MySQL 8.0 (`mysql2/promise` connection pool + SQL transactions) |
| **Testing** | Jest, Supertest, React Testing Library |
| **DevOps & Cloud** | Docker, Docker Compose, Nginx, Jenkins, Docker Hub, GitHub Webhooks, AWS EC2, AWS RDS (optional) |

---

## 3. Architecture Diagram

```mermaid
flowchart LR
    User["Customer / Admin Browser"] -->|"HTTP :80"| Nginx["Nginx Reverse Proxy\n(Frontend Container)"]
    Nginx -->|"/* Static SPA"| React["React + Vite Build"]
    Nginx -->|"/api/* & /uploads/*"| Backend["Node.js + Express API\n(:5000)"]
    Backend -->|"SQL Pool :3306\n(Internal Docker Network)"| MySQL["MySQL 8 Database\n(Persistent Volume)"]
```

### CI/CD Pipeline Diagram

```mermaid
flowchart LR
    Dev["Developer Push"] -->|"GitHub Webhook"| Jenkins["Jenkins Server"]
    Jenkins -->|"1. Checkout & Install"| Lint["2. ESLint"]
    Lint -->|"3. Jest & Supertest"| Build["4. Vite & Node Build"]
    Build -->|"5. Docker Build"| Push["6. Push to Docker Hub"]
    Push -->|"7. SSH + Compose Pull"| EC2["8. AWS EC2 Deployment"]
    EC2 -->|"9. /nginx-health & /api/health"| Notify["10. Status Report"]
```

---

## 4. Folder Structure

```text
foodiehub-fullstack-devops/
├── backend/
│   ├── src/
│   │   ├── config/          # env, db pool, winston logger
│   │   ├── controllers/     # auth, users, restaurants, categories, foods, cart, orders, reviews, admin
│   │   ├── middleware/      # JWT auth, RBAC, validation, multer upload, error handler
│   │   ├── routes/          # modular Express routers + /api/health
│   │   ├── utils/           # custom errors, server-side pricing calculator
│   │   ├── validators/      # express-validator schemas
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/               # Jest + Supertest suites
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, Cards, CartDrawer, OrderStatusTracker, AdminSidebar, etc.
│   │   ├── contexts/        # AuthContext, CartContext, ToastContext
│   │   ├── hooks/           # useDebounce
│   │   ├── pages/           # 16 customer & admin pages
│   │   ├── services/        # Axios instance with JWT interceptor
│   │   ├── utils/           # formatters & status helpers
│   │   └── __tests__/       # React Testing Library tests
│   ├── Dockerfile
│   └── package.json
├── database/
│   ├── schema.sql           # Normalized MySQL 8 schema (13 tables)
│   ├── seed.sql             # Sample admin, customer, restaurants, categories, foods, reviews
│   └── migrations/          # Versioned SQL migrations
├── nginx/
│   └── nginx.conf           # Reverse proxy (/api -> backend, /* -> frontend)
├── docker-compose.yml       # Local & full-stack container orchestration
├── docker-compose.prod.yml  # EC2 production override pulling Docker Hub images
├── Jenkinsfile              # Declarative 10-stage CI/CD pipeline
├── .env.example
├── CONTRIBUTING.md
└── LICENSE
```

---

## 5. Database Design

Normalized MySQL 8 schema in [database/schema.sql](database/schema.sql):

- `roles`, `users`, `addresses`
- `restaurants`, `categories`, `food_items`, `food_images`
- `carts`, `cart_items`
- `orders`, `order_items`, `payments`
- `reviews`

### Default Seed Accounts (`database/seed.sql`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@foodiehub.com` | `Admin@123` |
| **Customer** | `customer@foodiehub.com` | `Customer@123` |

> **Security Note:** Change default passwords immediately in any shared or production environment.

---

## 6. REST API Documentation

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health & MySQL connectivity check |
| `POST` | `/api/auth/register` | Public | Register a new customer |
| `POST` | `/api/auth/login` | Public | Authenticate & receive JWT |
| `GET` | `/api/auth/me` | Bearer | Current user profile |
| `PUT` | `/api/users/profile` | Bearer | Update user name/phone |
| `GET/POST/PUT/DELETE` | `/api/users/addresses` | Bearer | Manage delivery addresses |
| `GET` | `/api/restaurants` | Public | List/search restaurants |
| `GET` | `/api/restaurants/:id` | Public | Restaurant details, menu & reviews |
| `POST/PUT/DELETE` | `/api/restaurants` | Admin | Manage restaurants |
| `GET` | `/api/categories` | Public | List food categories |
| `POST/PUT/DELETE` | `/api/categories` | Admin | Manage categories |
| `GET` | `/api/foods` | Public | Search & filter food items |
| `POST/PUT/DELETE` | `/api/foods` | Admin | Manage food items |
| `POST` | `/api/foods/upload-image` | Admin | Upload food image (`multipart/form-data`) |
| `GET/POST/PUT/DELETE` | `/api/cart` | Bearer | Manage shopping cart & server-side totals |
| `POST` | `/api/orders` | Bearer | Place order inside SQL transaction |
| `GET` | `/api/orders` | Bearer | Customer's orders (or all orders for Admin) |
| `GET` | `/api/orders/:id` | Bearer | Order details & line items |
| `PATCH` | `/api/orders/:id/status` | Admin | Update order status |
| `GET/POST` | `/api/reviews` | Public/Bearer | View & submit restaurant/food reviews |
| `GET` | `/api/admin/stats` | Admin | Dashboard KPIs & revenue summary |
| `GET/PATCH` | `/api/admin/customers` | Admin | List & toggle customer status |

---

## 7. Local Development Setup

1. Copy `.env.example` to `.env` and update values:
   ```bash
   cp .env.example .env
   ```
2. Start MySQL 8 locally (or via Docker) and import `database/schema.sql` and `database/seed.sql`.
3. Start the backend:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
4. Start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. Run tests & linting:
   ```bash
   cd backend && npm run lint && npm test
   cd ../frontend && npm run lint && npm test
   ```

---

## 8. Docker Deployment

Build and start all containers (`mysql`, `backend`, `frontend` with Nginx):

```bash
cp .env.example .env
# Edit .env with strong DB_PASSWORD, MYSQL_ROOT_PASSWORD, and JWT_SECRET
docker compose up -d --build
```

Useful container management commands:

```bash
# Check container health & status
docker compose ps

# Follow logs
docker compose logs -f backend frontend mysql

# Stop containers (preserves MySQL volume)
docker compose down

# Stop and remove volumes (destructive!)
docker compose down -v
```

Access the application at `http://localhost` (port 80). MySQL is isolated on the internal `foodiehub-net` bridge network and is **not** exposed to the public internet.

---

## 9. Jenkins CI/CD, Docker Hub & GitHub Webhook Setup

### Required Jenkins Plugins
- **Pipeline**
- **Git** & **GitHub Integration Plugin**
- **SSH Agent Plugin**
- **JUnit Plugin**
- **Docker Pipeline**

### Required Jenkins Credentials (`Manage Jenkins → Credentials`)
1. `dockerhub-credentials` (Username with password — use a Docker Hub Access Token as the password)
2. `ec2-ssh-key` (SSH Username with private key — `.pem` key for the deployment EC2 instance)
3. `ec2-host` (Secret text — public IP or DNS of deployment EC2)
4. `ec2-user` (Secret text — e.g. `ubuntu`)

### GitHub Webhook Configuration
1. Open your GitHub repository (`foodiehub-fullstack-devops`) → **Settings → Webhooks → Add webhook**.
2. **Payload URL:** `http://<JENKINS_PUBLIC_IP>:8080/github-webhook/`
3. **Content type:** `application/json`
4. **Trigger:** Just the `push` event.
5. In your Jenkins Pipeline job, enable **GitHub hook trigger for GITScm polling** and set the branch specifier to `*/main`.

---

## 10. AWS EC2 & Optional RDS Deployment Guide

1. **Provision EC2 Instances (Ubuntu 22.04/24.04 LTS):**
   - **Jenkins Host (`t3.medium` recommended):** Open ports `22` (SSH from your IP) and `8080` (Jenkins UI).
   - **App Deployment Host (`t3.small` or `t3.medium`):** Open ports `22` (SSH from Jenkins IP/your IP), `80` (HTTP), and `443` (HTTPS).
2. **Install Docker & Docker Compose on EC2:**
   ```bash
   sudo apt-get update && sudo apt-get install -y ca-certificates curl gnupg
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker ubuntu
   ```
3. **Prepare `/opt/foodiehub/.env` on Deployment EC2:**
   Create `/opt/foodiehub/.env` with production `DB_PASSWORD`, `MYSQL_ROOT_PASSWORD`, `JWT_SECRET`, and `FRONTEND_URL=http://<EC2_PUBLIC_IP>`.
4. **Optional AWS RDS MySQL 8:**
   - Launch an RDS MySQL 8 instance in a **private subnet** (`Publicly accessible: No`).
   - Allow inbound port `3306` **only** from the EC2 Application Security Group.
   - Set `DB_HOST=<rds-endpoint>` in `/opt/foodiehub/.env` and omit the local `mysql` container when running `docker compose up -d backend frontend`.

---

## 11. Troubleshooting

- **Backend fails `/api/health` (`database: disconnected`):** Verify `DB_HOST`, `DB_USER`, and `DB_PASSWORD` in `.env`, and check `docker compose logs mysql`.
- **Nginx returns `502 Bad Gateway`:** Backend container may still be starting; check `docker compose ps` and `docker compose logs backend`.
- **GitHub Webhook returns `403` or timeout:** Ensure Jenkins Security Group allows port `8080` from GitHub webhook IPs and the trailing slash `/github-webhook/` is included.

---

## 12. Future Improvements

- Online payment gateway integration (Stripe) with PCI-compliant hosted checkout
- WebSocket / Server-Sent Events (SSE) for instant order status push updates
- Prometheus + Grafana monitoring stack for API latency and container metrics
- HTTPS/TLS termination with Let's Encrypt Certbot or AWS ACM + ALB
