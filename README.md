# Review Analytics

Analytics dashboard for tracking Fixium code review metrics, costs, and activity.

## Overview

Review Analytics provides real-time insights into your code review process by collecting data from Fixium and presenting it in an intuitive dashboard. Track Bob AI coin usage, review activity, repository statistics, and more.

## Features

- 📊 **Real-time Analytics** - Live dashboard with key metrics
- 💰 **Cost Tracking** - Monitor Bob AI coin usage and costs
- 📈 **Trend Analysis** - Visualize review activity over time
- 🏢 **Repository Breakdown** - See which repos consume the most resources
- 👥 **Reviewer Activity** - Track team member contributions
- 🔍 **Pull Request History** - Detailed view of recent reviews

## Architecture

```
┌─────────────────┐
│  Fixium (PR)    │
│  Code Reviews   │
└────────┬────────┘
         │ POST /api/v1/analytics
         ▼
┌─────────────────┐
│  Backend API    │
│  (Node.js +     │
│   Express)      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│    MongoDB      │
│   (Docker)      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ React Dashboard │
│  (Frontend)     │
└─────────────────┘
```

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local development)
- Git

### 1. Clone Repository

```bash
git clone <repository-url>
cd review-analytics
```

### 2. Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit .env and set your values
nano .env
```

**Required Configuration:**
- `MONGO_PASSWORD` - MongoDB root password
- `API_KEY` - Secret key for API authentication (used by Fixium)
- `ALLOWED_ORIGINS` - CORS allowed origins (comma-separated)

### 3. Start Services

```bash
# Start MongoDB + Backend API
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f backend
```

### 4. Verify Installation

```bash
# Health check
curl http://localhost:3001/health

# Expected response:
# {"status":"healthy","timestamp":"...","database":"connected"}
```

## API Endpoints

### Analytics Ingestion

**POST /api/v1/analytics**

Submit analytics events from Fixium.

**Headers:**
```
Authorization: Bearer <API_KEY>
Content-Type: application/json
```

**Request Body:**
```json
{
  "eventType": "review",
  "github": {
    "type": "pr",
    "number": 123,
    "title": "Add new feature",
    "url": "https://github.com/owner/repo/pull/123",
    "repository": "owner/repo",
    "author": "john.doe"
  },
  "cost": {
    "coinsUsed": 42.5,
    "dollarsUsed": 0.0425,
    "operation": "code review"
  },
  "review": {
    "totalFindings": 10,
    "critical": 0,
    "high": 2,
    "medium": 5,
    "low": 3,
    "filesReviewed": 8,
    "linesReviewed": 450
  },
  "metadata": {
    "triggeredBy": "alice.dev",
    "duration": 120,
    "status": "success"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "eventId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Analytics event recorded successfully",
  "timestamp": "2024-06-11T10:24:05.000Z"
}
```

### Dashboard Data

**GET /api/v1/dashboard/summary**

Get summary statistics for the dashboard.

**Query Parameters:**
- `startDate` (optional) - ISO date string
- `endDate` (optional) - ISO date string
- `repository` (optional) - Filter by repository

**Response:**
```json
{
  "success": true,
  "data": {
    "period": {
      "start": "2024-05-12T00:00:00.000Z",
      "end": "2024-06-11T23:59:59.999Z"
    },
    "metrics": {
      "totalPRsReviewed": 128,
      "totalCoinsUsed": 4856,
      "avgCoinsPerPR": 37.94,
      "activeReviewers": 24
    }
  }
}
```

**GET /api/v1/dashboard/timeline**

Get time-series data for charts.

**Query Parameters:**
- `startDate`, `endDate`, `repository` (same as summary)
- `granularity` - `daily` | `weekly` | `monthly` (default: daily)

**GET /api/v1/dashboard/repositories**

Get repository breakdown with coin usage.

**GET /api/v1/dashboard/pull-requests**

Get recent pull requests with review details.

**Query Parameters:**
- `limit` (default: 10)
- `offset` (default: 0)
- `repository` (optional)

## Fixium Integration

### Configure Fixium

Add these environment variables to your Fixium GitHub Actions workflow:

```yaml
env:
  REVIEW_ANALYTICS_API_URL: https://your-analytics-api.com
  REVIEW_ANALYTICS_API_KEY: ${{ secrets.REVIEW_ANALYTICS_API_KEY }}
```

### GitHub Secrets

Set in your repository settings:
- `REVIEW_ANALYTICS_API_KEY` - Your API key from `.env`

### Automatic Reporting

Fixium will automatically send analytics data after each review. No additional configuration needed!

## Development

### Backend Development

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start MongoDB (via Docker Compose from root)
cd ..
docker-compose up -d mongodb

# Start backend in development mode
cd backend
npm run dev
```

### Frontend Development

```bash
cd client

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will be available at http://localhost:3000

### Running Tests

```bash
cd backend
npm test

# With coverage
npm run test:coverage
```

## Docker Commands

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild after code changes
docker-compose up -d --build

# Remove volumes (⚠️ deletes data)
docker-compose down -v
```

## Database Management

### Access MongoDB

```bash
# Connect to MongoDB container
docker exec -it review-analytics-db mongosh -u admin -p <MONGO_PASSWORD>

# Use database
use review_analytics

# View collections
show collections

# Query events
db.analytics_events.find().limit(5)

# Count events
db.analytics_events.countDocuments()
```

### Backup Database

```bash
# Backup
docker exec review-analytics-db mongodump \
  --username admin \
  --password <MONGO_PASSWORD> \
  --authenticationDatabase admin \
  --db review_analytics \
  --out /data/backup

# Copy backup to host
docker cp review-analytics-db:/data/backup ./backup

# Restore
docker exec -i review-analytics-db mongorestore \
  --username admin \
  --password <MONGO_PASSWORD> \
  --authenticationDatabase admin \
  --db review_analytics \
  /data/backup/review_analytics
```

## Troubleshooting

### Backend won't start

```bash
# Check logs
docker-compose logs backend

# Common issues:
# 1. MongoDB not ready - wait a few seconds and retry
# 2. Port 3001 in use - change PORT in .env
# 3. Invalid MONGO_URI - check connection string
```

### Database connection failed

```bash
# Check MongoDB is running
docker-compose ps mongodb

# Check MongoDB logs
docker-compose logs mongodb

# Restart MongoDB
docker-compose restart mongodb
```

### API returns 401 Unauthorized

- Verify `API_KEY` matches in both `.env` and Fixium configuration
- Check `Authorization` header format: `Bearer <API_KEY>`

### CORS errors

- Add your frontend URL to `ALLOWED_ORIGINS` in `.env`
- Format: `http://localhost:3000,https://your-domain.com`

## Production Deployment

### Security Checklist

- [ ] Change default `MONGO_PASSWORD`
- [ ] Generate strong `API_KEY` (32+ characters)
- [ ] Use HTTPS for API endpoint
- [ ] Restrict `ALLOWED_ORIGINS` to your domain
- [ ] Enable MongoDB authentication
- [ ] Use environment-specific `.env` files
- [ ] Set `NODE_ENV=production`
- [ ] Configure firewall rules
- [ ] Set up monitoring and alerts
- [ ] Regular database backups

### Recommended Setup

- **Database**: MongoDB Atlas (managed)
- **Backend**: AWS ECS, Google Cloud Run, or DigitalOcean App Platform
- **Frontend**: Vercel, Netlify, or Cloudflare Pages
- **Monitoring**: Datadog, New Relic, or Prometheus

## Project Structure

```
review-analytics/
├── backend/                    # Node.js/Express API
│   ├── src/
│   │   ├── config/            # Database configuration
│   │   ├── middleware/        # Auth, validation
│   │   ├── models/            # (Future: Mongoose models)
│   │   ├── routes/            # API endpoints
│   │   ├── services/          # Business logic
│   │   ├── types/             # TypeScript types
│   │   ├── utils/             # Logger, helpers
│   │   └── server.ts          # Express app
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── client/                     # React dashboard
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── services/          # API client
│   │   └── types/             # TypeScript types
│   └── package.json
├── docker-compose.yml          # Docker orchestration
├── .env.example                # Environment template
├── INTEGRATION-PLAN.md         # Integration guide
└── README.md                   # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

[Your License Here]

## Support

For issues or questions:
1. Check this documentation
2. Review logs: `docker-compose logs`
3. Check GitHub Issues
4. Contact maintainers

---

**Made with ❤️ for better code reviews**