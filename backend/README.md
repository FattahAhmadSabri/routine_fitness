# Routine Fitness

**A Full-Stack Fitness, Health Tracking & AI Assistance Platform**

Routine Fitness is a web-based fitness and health management application designed to help users track their body measurements, monitor health metrics, generate reports, and access AI-powered health and fitness assistance.

The platform includes user authentication, BMI and body composition tracking, PDF and CSV report generation, AI chat assistance, and premium functionality.

---

## Table of Contents

1. Overview
2. Features
3. Technology Stack
4. Application Architecture
5. Project Structure
6. Prerequisites
7. Installation and Setup
8. Environment Variables
9. Database Configuration
10. API Documentation
11. PDF and CSV Generation
12. AI Health Assistance
13. Authentication and Security
14. Deployment Architecture
15. Production Considerations
16. Future Improvements
17. Author

---

## 1. Overview

Routine Fitness provides users with a centralized platform to manage fitness-related information and access health insights.

The application focuses on:

- Health and body measurement tracking.
- BMI, BMR, and body fat percentage calculations.
- Historical health data management.
- Downloadable health reports.
- AI-powered health and fitness assistance.
- User authentication and premium features.

The application uses a Node.js backend, PostgreSQL database, and a vanilla JavaScript frontend.

## 2. Features

### User Management
- User registration and login.
- JWT-based authentication.
- Protected API endpoints.
- User profile management.
- Password recovery functionality.

### Health and Fitness Tracking
- BMI calculation and tracking.
- BMR calculation.
- Body fat percentage tracking.
- Height and weight management.
- Historical measurement records.
- Health data retrieval and sorting.

### Report Generation
- Download health reports in PDF format.
- Export fitness data into CSV format.
- Generate reports from stored user information.

### AI Health Assistance
- AI-powered conversational assistance.
- Health and fitness-related questions.
- Integration with external AI model APIs.
- Authenticated AI chat endpoint.

*AI-generated information is informational and should not replace professional medical advice.*

### Premium Functionality
- Premium subscription support.
- Payment integration using Cashfree.
- Premium-specific application features.
- PDF download functionality based on subscription eligibility.

### User Interface
- Responsive web interface.
- Dedicated dashboard.
- Fitness-focused interface.
- Multiple application modules.
- Interactive clock and fitness utilities.

---

## 3. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Sequelize |
| Authentication | JSON Web Token (JWT) |
| API Communication | Axios, REST APIs |
| AI Integration | NVIDIA API |
| Payment Gateway | Cashfree |
| PDF Generation | Puppeteer |
| Process Management | PM2 |
| Web Server | Nginx |
| CI/CD | Jenkins |
| Cloud Infrastructure | AWS EC2 |
| Version Control | Git and GitHub |

---

## 4. Application Architecture

The application follows a client-server architecture.

```text
                 USER
                   |
                   v
             FRONTEND
          HTML / CSS / JS
                   |
                   v
              NGINX
             Port 80
                   |
                   v
          EXPRESS BACKEND
             Port 5000
                   |
          +--------+--------+
          |        |        |
          v        v        v
      PostgreSQL   AI     Cashfree
       Database   API    Payments
          |
          v
       Sequelize
```

### Request Flow

1. The user interacts with the frontend.
2. Frontend JavaScript sends HTTP requests to backend APIs.
3. Nginx forwards `/api` requests to the Express server.
4. Authentication middleware validates protected requests.
5. Controllers process incoming requests.
6. Sequelize communicates with PostgreSQL.
7. The backend returns JSON responses to the frontend.

---

## 5. Project Structure

```text
routine_fitness/
│
├── backend/
│   ├── config/
│   ├── controller/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── service/
│   ├── utils/
│   │
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env
│
├── frontend/
│   ├── admin/
│   ├── aiHealthAssistance/
│   ├── clock/
│   ├── config/
│   ├── home/
│   ├── loginAuth/
│   └── payment/
│
├── Jenkinsfile
└── README.md
```

*The structure above represents the main application modules; individual files and additional directories may vary.*

---

## 6. Prerequisites

Install the following before running the application:

- Node.js (compatible with the backend dependencies).
- npm.
- PostgreSQL.
- Git.
- A modern web browser.

Optional production infrastructure:

- AWS EC2.
- Nginx.
- PM2.
- Jenkins.

---

## 7. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/FattahAhmadSabri/routine_fitness.git

cd routine_fitness
```

### Step 2: Install Backend Dependencies

```bash
cd backend

npm install
```

For reproducible production installations:

```bash
npm ci
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the backend directory.

```bash
touch .env
```

Configure the required database, authentication, and integration credentials.

Refer to the Environment Variables section below.

### Step 4: Configure PostgreSQL

Create a PostgreSQL database and configure the database credentials in the backend environment file.

### Step 5: Start the Backend

```bash
npm start
```

If no start script is configured, use:

```bash
node server.js
```

### Step 6: Run the Frontend

Open the frontend login page using a local development server.

For example, using VS Code Live Server:

```text
http://localhost:5500
```

Ensure the frontend API configuration points to the correct backend URL.

---

## 8. Environment Variables

Create `backend/.env` and configure the required values.

```env
PORT=5000

DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password

JWT_SECRET=your_secure_jwt_secret

FRONTEND_URL=http://localhost:5500
BACKEND_URL=http://localhost:5000
FRONTEND_ORIGIN=http://localhost:5500

NVIDIA_API_KEY=your_nvidia_api_key

CASHFREE_APP_ID=your_cashfree_app_id
CASHFREE_SECRET_KEY=your_cashfree_secret_key
```

Additional environment variables may be required by individual services, including email and payment integrations. Check the actual backend configuration before deployment.

**Security requirements:**

- Never commit `.env` files to GitHub.
- Never expose API keys or database credentials in frontend JavaScript.
- Use strong JWT secrets.
- Use separate sandbox and production payment credentials.
- Rotate credentials if they are accidentally exposed.

---

## 9. Database Configuration

Routine Fitness uses PostgreSQL as its relational database.

Sequelize acts as the ORM layer between the Express backend and PostgreSQL.

The application uses database models and associations to manage user information and fitness records.

### Database Responsibilities

- User information.
- BMI and health measurement records.
- Payment information.
- Password recovery records.
- Other application-related data.

### Database Connection

The backend uses Sequelize authentication to verify database connectivity.

Database synchronization is performed during application startup.

**Production recommendation:** Use controlled database migrations instead of relying on automatic schema synchronization for production schema changes.

---

## 10. API Documentation

Base API URL:

```text
/api
```

The following endpoints are based on the current BMI and AI router definitions.

### BMI APIs

| Method | Endpoint | Authentication |
|---|---|---|
| POST | `/api/bmi/create` | Required |
| GET | `/api/all` | Required |
| GET | `/api/:id` | Required |
| POST | `/api/sort` | Not applied in current router |
| POST | `/api/sort-value` | Not applied in current router |
| POST | `/api/bmi/generate-pdf` | Required |
| POST | `/api/generate-csv` | Not applied in current router |

### AI Assistance API

| Method | Endpoint | Authentication |
|---|---|---|
| POST | `/api/chat` | Required |

### Health Check API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/check` | Backend health check |

Example:

```bash
curl http://localhost:5000/check
```

Expected response:

```text
health care server working
```

### Authentication

Protected endpoints require a valid JWT token.

Example request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

*Note: The authentication status above reflects the supplied router code. Review the sorting and CSV endpoints before exposing them publicly. Their lack of authentication middleware does not necessarily mean they are safe for unrestricted access.*

---

## 11. PDF and CSV Generation

Routine Fitness supports downloadable fitness reports.

### PDF Generation

The backend exposes a PDF generation endpoint:

```http
POST /api/bmi/generate-pdf
```

PDF generation uses Puppeteer.

### CSV Generation

The backend exposes a CSV generation endpoint:

```http
POST /api/generate-csv
```

CSV reports allow fitness-related data to be exported for external analysis.

---

## 12. AI Health Assistance

The AI assistance module allows authenticated users to interact with an external AI model through the backend.

### Request Endpoint

```http
POST /api/chat
```

### Architecture

```text
Frontend Chat Interface
          |
          v
    Express Backend
          |
          v
 Authentication
          |
          v
    AI Controller
          |
          v
    External AI API
          |
          v
    AI Response
          |
          v
    Frontend Chat
```

The AI API key must remain on the backend.

AI responses should be treated as general informational guidance rather than medical diagnoses or treatment recommendations.

---

## 13. Authentication and Security

The application uses JWT-based authentication to secure protected backend routes.

### Implemented Security Mechanisms

- JWT authentication middleware.
- Protected API routes.
- Backend environment variables.
- Database credentials stored outside frontend code.
- Nginx reverse proxy.
- Restricted database network access.

### Recommended Production Security

- Enforce HTTPS using an SSL certificate.
- Apply rate limiting to authentication and AI endpoints.
- Validate and sanitize incoming request data.
- Apply authentication and authorization consistently.
- Restrict access to sensitive user records.
- Implement secure password hashing.
- Configure secure cookie policies if cookies are used.
- Avoid logging passwords, tokens, or API secrets.
- Configure backups and database recovery procedures.

---

## 14. Deployment Architecture

Routine Fitness is deployed on AWS EC2.

### Production Infrastructure

| Component | Responsibility |
|---|---|
| AWS EC2 | Application hosting |
| Ubuntu | Server operating system |
| Nginx | Reverse proxy and frontend delivery |
| PM2 | Node.js process management |
| PostgreSQL | Persistent database |
| Jenkins | CI/CD automation |
| GitHub | Source code repository |

### Deployment Flow

```text
Developer
    |
    v
GitHub Repository
    |
    v
Jenkins Pipeline
    |
    v
Checkout Source Code
    |
    v
Install Dependencies
    |
    v
Deploy Backend
    |
    v
Restart PM2
    |
    v
Health Check
    |
    v
Deployment Result
```

### PM2 Commands

Check application status:

```bash
pm2 status
```

Restart the backend:

```bash
pm2 restart routine-api --update-env
```

View logs:

```bash
pm2 logs routine-api
```

Save the process list:

```bash
pm2 save
```

### Nginx Commands

Check Nginx status:

```bash
sudo systemctl status nginx
```

Test configuration:

```bash
sudo nginx -t
```

Reload Nginx:

```bash
sudo systemctl reload nginx
```

### Jenkins

Jenkins is configured to retrieve source code from GitHub and execute the deployment pipeline.

The current pipeline deploys the backend and performs a backend health check.

Frontend deployment should also be included in the pipeline whenever frontend files are updated.

---

## 15. Production Considerations

Before using the application with real users, verify the following:

- [ ] HTTPS is enabled.
- [ ] Production payment credentials are configured.
- [ ] Payment webhook signatures are verified.
- [ ] Database backups are configured and tested.
- [ ] Authentication is applied to sensitive endpoints.
- [ ] API rate limiting is enabled.
- [ ] Environment variables are secured.
- [ ] PDF generation is tested under production resource limits.
- [ ] Application logs and monitoring are configured.
- [ ] Database migrations are managed safely.
- [ ] Jenkins deployment failure and rollback procedures are tested.
- [ ] Frontend and backend deployments are both automated.

---

## 16. Future Improvements

Potential improvements to the platform include:

- Advanced fitness analytics and progress visualization.
- Personalized fitness recommendations.
- Nutrition and calorie tracking.
- Workout planning and activity tracking.
- Improved AI personalization.
- Automated fitness progress reports.
- Advanced subscription management.
- Application monitoring and alerting.
- Automated database backups.
- Improved deployment and rollback automation.

---

## 17. Author

**Fattah Ahmad Sabri**

Full-Stack Developer

GitHub: [FattahAhmadSabri](https://github.com/FattahAhmadSabri)

Project Repository: [Routine Fitness](https://github.com/FattahAhmadSabri/routine_fitness)

---

## License

Add the appropriate license information before distributing or making the project available for reuse.