# Dropshipping AI Campaign Manager - Complete Setup Guide

A production-ready SaaS application for managing Facebook Ads campaigns and making data-driven dropshipping decisions.

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Prerequisites](#prerequisites)
4. [Installation](#installation)
5. [Configuration](#configuration)
6. [Features](#features)
7. [API Reference](#api-reference)
8. [Database Schema](#database-schema)
9. [Facebook Ads Integration](#facebook-ads-integration)
10. [OpenAI Integration](#openai-integration)
11. [Deployment](#deployment)
12. [Usage Guide](#usage-guide)

---

## Overview

**Dropshipping AI Campaign Manager** is a comprehensive platform that:

- **Connects to Facebook Ads** to automatically sync campaign data
- **Calculates detailed profitability** metrics for each product
- **Provides AI recommendations** on whether to scale, optimize, or kill products
- **Forecasts revenue** using historical trends
- **Generates automated alerts** when metrics change
- **Includes an AI chat assistant** for data analysis questions
- **Exports reports** in PDF, Excel, and CSV formats

### Key Features

✅ **Real-time Dashboard** - Track all products at a glance
✅ **AI Decision Engine** - Get recommendations based on 20+ metrics
✅ **Product Health Score** - 0-100 score based on profitability
✅ **Facebook Ads Integration** - Auto-sync hourly
✅ **Profit Calculator** - Test product viability
✅ **Revenue Forecasting** - Predict 7-30 day performance
✅ **Automated Alerts** - ROAS, CPA, profitability notifications
✅ **AI Chat Assistant** - Ask questions about your products
✅ **Multi-user Support** - Manage multiple products and accounts
✅ **Mobile Responsive** - Works on all devices

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Dropshipping AI Platform                  │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Frontend (Next.js + React)                                  │
│  ├── Dashboard                                               │
│  ├── Product Management                                      │
│  ├── Analytics & Forecasting                                │
│  ├── AI Chat Assistant                                       │
│  └── Reports                                                 │
│                                                               │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Backend API (Node.js + Express)                            │
│  ├── Product Management API                                  │
│  ├── Facebook Ads Sync                                       │
│  ├── AI Recommendations Engine                               │
│  ├── Chat Assistant API                                      │
│  ├── Analytics & Forecasting                                │
│  ├── Alerts & Notifications                                  │
│  └── Report Generation                                       │
│                                                               │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Database (PostgreSQL)                                       │
│  ├── Users & Authentication                                  │
│  ├── Products & Metrics                                      │
│  ├── Facebook Campaigns Data                                 │
│  ├── Daily Performance Metrics                               │
│  ├── Chat History                                            │
│  ├── Alerts                                                  │
│  └── Reports                                                 │
│                                                               │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  External Services                                           │
│  ├── Facebook Marketing API                                  │
│  ├── OpenAI GPT-4 (Recommendations & Chat)                  │
│  ├── SendGrid (Email Alerts - Optional)                     │
│  └── AWS S3 (File Storage - Optional)                       │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Prerequisites

### System Requirements
- **Node.js** 16.x or higher
- **PostgreSQL** 12.x or higher
- **npm** or **yarn** package manager
- **Git** for version control

### External Accounts
1. **Facebook Business Account** with Ads Manager access
2. **OpenAI API key** (GPT-4 access)
3. **Meta App** (for Ads API access)
4. **SendGrid account** (optional, for email alerts)

### Required API Keys
```
FACEBOOK_APP_ID
FACEBOOK_APP_SECRET
FACEBOOK_BUSINESS_ACCOUNT_ID
OPENAI_API_KEY
DATABASE_URL (PostgreSQL)
JWT_SECRET
SENDGRID_API_KEY (optional)
```

---

## Installation

### Step 1: Clone Repository and Setup

```bash
# Clone the project
git clone https://github.com/yourusername/dropshipping-ai.git
cd dropshipping-ai

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
cd ..
```

### Step 2: Environment Setup

Create `.env` files in both backend and frontend directories:

**backend/.env**
```
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dropshipping_ai
DATABASE_SSL=false

# Facebook
FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret
FACEBOOK_GRAPH_API_VERSION=v17.0

# OpenAI
OPENAI_API_KEY=sk-your-api-key
OPENAI_MODEL=gpt-4

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRY=7d

# Email (Optional)
SENDGRID_API_KEY=SG.your_sendgrid_key
SENDGRID_FROM_EMAIL=noreply@dropshippingai.com

# Server
PORT=5000
NODE_ENV=development

# CORS
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com

# Sync Settings
FACEBOOK_SYNC_INTERVAL=3600000
ALERT_CHECK_INTERVAL=21600000
```

**frontend/.env.local**
```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=Dropshipping AI
NEXT_PUBLIC_FACEBOOK_APP_ID=your_facebook_app_id
```

### Step 3: Database Setup

```bash
# Create PostgreSQL database
createdb dropshipping_ai

# Run migrations
psql -U postgres -d dropshipping_ai -f database-schema.sql

# Verify installation
psql -U postgres -d dropshipping_ai -c "SELECT table_name FROM information_schema.tables WHERE table_schema='public';"
```

### Step 4: Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# App runs on http://localhost:3000
```

---

## Configuration

### Facebook Ads API Setup

1. **Create Meta App**
   - Go to [Meta Developers](https://developers.facebook.com)
   - Create new app → Select "Business" type
   - Name: "Dropshipping AI Campaign Manager"

2. **Configure Products**
   - Add "Facebook Ads API" product
   - Add "Facebook Login" product

3. **Get Credentials**
   - App ID: Settings → Basic
   - App Secret: Settings → Basic
   - Access Token: Generate via FB Login or Ads Insights API

4. **Set Redirect URI**
   - OAuth Redirect URIs: `http://localhost:3000/auth/facebook/callback`
   - For production: `https://yourdomain.com/auth/facebook/callback`

5. **Verify Webhook URL** (Optional, for real-time updates)
   - Webhook URL: `https://yourdomain.com/api/webhooks/facebook`
   - Verify Token: Use JWT_SECRET or create custom token

### OpenAI API Setup

1. Go to [OpenAI Platform](https://platform.openai.com)
2. Create API key in Account → API Keys
3. Set usage limits if needed
4. Store API key in `.env` file

### Email Notifications Setup (Optional)

1. Create SendGrid account
2. Generate API key in Settings → API Keys
3. Verify sender email address
4. Update `.env` with API key

---

## Features

### 1. Product Dashboard

**Shows for each product:**
- Daily Revenue
- Daily Orders
- Ad Spend
- Gross & Net Profit
- Profit Margin %
- ROAS (Return on Ad Spend)
- Break-even ROAS
- CPA (Cost Per Acquisition)
- CPC (Cost Per Click)
- CTR (Click Through Rate)
- CPM (Cost Per Thousand Impressions)
- Conversion Rate
- Health Score (0-100)
- Current Status (Winning/Break-even/Losing)

### 2. AI Recommendation Engine

Analyzes each product and recommends:

| Recommendation | When | Action |
|---|---|---|
| **Scale Aggressively** | ROAS > 3x, Margin > 35% | Increase budget by 25-30% |
| **Scale Slowly** | ROAS > 2x, Margin > 20% | Increase budget by 10-15% |
| **Keep Running** | ROAS > 1.5x, Profitable | Maintain current budget |
| **Optimize Creatives** | Low CTR, Low Conversion | Test new ad creatives |
| **Optimize Landing Page** | High CTR, Low Conversion | Improve page UX |
| **Test New Audience** | High CPA | Try different segments |
| **Reduce Budget** | Low Margin | Optimize efficiency |
| **Kill Product** | Below break-even, Losing | Stop immediately |
| **Test New Creative** | Declining metrics | Refresh ad materials |

### 3. Health Score Calculation

```
Base Score: 50

+ Profitability (25 points)
  - Net Profit > $0: +15
  - Margin > 25%: +10

+ ROAS (25 points)
  - (ROAS / Break-even ROAS) * 8 (max 25)

+ Conversion Rate (20 points)
  - > 2%: +10
  - > 3%: +10

+ CPA (15 points)
  - < $15: +10
  - < $10: +5

+ CTR (10 points)
  - > 1%: +5
  - > 2%: +5

Final: Min(100, Max(0, Total))

Green ≥70, Yellow 50-69, Red <50
```

### 4. Facebook Ads Sync

**Automatic hourly sync includes:**
- Campaign data (name, objective, status, budgets)
- Ad set data (targeting, budgets, status)
- Daily insights (impressions, clicks, spend)
- Conversion actions
- Video views, leads, etc.

**Data mapping:**
```
Facebook Data → Product Metrics
├── Insights.spend → ad_spend
├── Insights.actions → conversions
├── Insights.clicks / Insights.impressions → CTR
├── Insights.spend / Insights.clicks → CPC
├── Custom Fields → product_cost, selling_price
└── Calculated → ROAS, profit, margins
```

### 5. Revenue Forecasting

Uses historical data to project:
- **Tomorrow's Revenue**
- **7-Day Revenue**
- **30-Day Revenue**
- **Expected Profit**
- **Expected Ad Spend**

Algorithm:
```
1. Calculate average metrics from last 30 days
2. Apply growth factor (5% base + variance)
3. Project forward for requested period
4. Account for seasonality (if data available)
5. Show confidence intervals
```

### 6. Alert System

**Automatic alerts sent when:**

| Alert Type | Trigger | Action |
|---|---|---|
| CRITICAL - ROAS Drop | ROAS < Break-even | Review ad performance |
| CRITICAL - Unprofitable | Net Profit < -$100/day | Consider pausing |
| WARNING - High CPA | CPA > $20 (configurable) | Test audience |
| WARNING - Spend Alert | Daily spend > budget | Review campaign |
| SUCCESS - Winning Product | Profit margin > 35% | Consider scaling |

**Delivery Methods:**
- In-app notifications
- Email (optional)
- Webhook (for Slack/Discord integration)

### 7. AI Chat Assistant

Ask natural language questions:

```
Examples:
- "Which products should I scale?"
- "Which product is losing money?"
- "What's my most profitable campaign?"
- "Why is ROAS dropping on Smart Water Bottle?"
- "Compare ROAS of all products"
- "Show me breakdown of costs"
- "Which creatives are performing best?"
- "What's my total profit today?"
```

The AI analyzes:
- Product data
- Historical trends
- Profit margins
- ROAS trends
- CPA analysis
- Audience performance

### 8. Reports Generation

Generate and export:

**Report Types:**
- Daily Report - Previous 24 hours summary
- Weekly Report - Last 7 days analysis
- Monthly Report - Last 30 days detailed

**Export Formats:**
- PDF - Professional formatted
- Excel - Full data with charts
- CSV - Raw data for analysis

**Includes:**
- Revenue summary
- Profit analysis
- Best/worst products
- ROAS trends
- Conversion metrics
- Recommendations

---

## API Reference

### Products API

#### Get All Products
```bash
GET /api/products
Headers: Authorization: Bearer {token}

Response:
{
  "id": "uuid",
  "name": "Smart Water Bottle",
  "daily_revenue": 1850,
  "daily_orders": 37,
  "ad_spend": 280,
  "gross_profit": 1200,
  "net_profit": 920,
  "profit_margin": 49.7,
  "roas": 6.6,
  "break_even_roas": 1.8,
  "health_score": 92,
  "status": "winning",
  "recommendation": "Scale Aggressively",
  "reason": "ROAS is 6.6x while break-even is 1.8x..."
}
```

#### Create Product
```bash
POST /api/products
Headers: Authorization: Bearer {token}
Body: {
  "name": "Product Name",
  "selling_price": 49.99,
  "product_cost": 12,
  "shipping_cost": 4,
  "transaction_fee": 2.5,
  "taxes": 3
}
```

#### Update Product Metrics
```bash
PUT /api/products/{id}
Headers: Authorization: Bearer {token}
Body: {
  "daily_revenue": 1850,
  "daily_orders": 37,
  "ad_spend": 280,
  "conversion_rate": 4.2,
  "ctr": 2.8,
  "cpc": 0.85,
  "cpa": 7.57,
  "cpm": 30
}
```

#### Delete Product
```bash
DELETE /api/products/{id}
Headers: Authorization: Bearer {token}
```

### Recommendations API

#### Get AI Recommendations
```bash
GET /api/recommendations
Headers: Authorization: Bearer {token}

Response:
[
  {
    "id": "uuid",
    "name": "Smart Water Bottle",
    "recommendation": "Scale Aggressively",
    "reason": "ROAS is 6.6x...",
    "health_score": 92,
    "status": "winning",
    "net_profit": 920
  }
]
```

### Chat API

#### Send Message
```bash
POST /api/chat
Headers: Authorization: Bearer {token}
Body: {
  "message": "Which product should I scale?"
}

Response:
{
  "message": "I recommend scaling Smart Water Bottle..."
}
```

### Forecasting API

#### Get Revenue Forecast
```bash
GET /api/forecast?days=30
Headers: Authorization: Bearer {token}

Response:
[
  {
    "day": 1,
    "projectedRevenue": 1950,
    "projectedSpend": 294,
    "projectedProfit": 966
  }
]
```

### Alerts API

#### Get Alerts
```bash
GET /api/alerts
Headers: Authorization: Bearer {token}

Response:
[
  {
    "id": 1,
    "type": "CRITICAL",
    "message": "Product X ROAS dropped below break-even",
    "product_id": "uuid",
    "is_read": false,
    "created_at": "2024-01-15T10:30:00Z"
  }
]
```

#### Mark Alert as Read
```bash
PATCH /api/alerts/{id}/read
Headers: Authorization: Bearer {token}
```

### Reports API

#### Generate Daily Report
```bash
GET /api/reports/daily
Headers: Authorization: Bearer {token}

Response:
{
  "period": "Daily",
  "date": "2024-01-15",
  "total_revenue": 4500,
  "total_spend": 800,
  "total_profit": 2400,
  "avg_roas": 5.6,
  "product_count": 4,
  "roi": "300%"
}
```

#### Export Report
```bash
GET /api/reports/export?type=daily&format=pdf
Headers: Authorization: Bearer {token}

Response: PDF file download
```

---

## Database Schema

### Core Tables

**users** - User accounts and authentication
- id (UUID)
- email (unique)
- password_hash
- facebook_ad_account_id
- facebook_access_token
- Created/updated timestamps

**products** - Product catalog with metrics
- id (UUID)
- user_id (foreign key)
- name, costs, prices
- daily metrics (revenue, orders, spend)
- calculated metrics (ROAS, profit, margins)
- health_score, status, recommendation

**daily_metrics** - Historical daily performance
- user_id, product_id
- date
- revenue, orders, profit, ROAS
- conversion_rate, ctr, cpc, cpa, cpm

**facebook_campaigns** - Synced Facebook campaigns
- facebook_campaign_id (unique)
- name, objective, status, budget
- linked to product_id

**facebook_ad_sets** - Synced Facebook ad sets
- facebook_ad_set_id (unique)
- campaign_id, name, status
- targeting (JSONB)

**facebook_insights** - Daily Facebook analytics
- facebook_campaign_id, date (composite key)
- impressions, clicks, spend
- actions (JSONB)

**chat_history** - AI chat messages
- user_id, user_message, assistant_message
- created_at

**alerts** - System alerts
- user_id, type, message
- product_id (optional), is_read

**reports** - Generated reports
- user_id, report_type
- period_start, period_end
- summary metrics, detailed data (JSONB)

See `database-schema.sql` for complete schema with indexes and functions.

---

## Facebook Ads Integration

### Setup Process

1. **Obtain Access Token**
   ```javascript
   // Get long-lived access token
   GET https://graph.facebook.com/v17.0/oauth/access_token
   ?client_id={app_id}
   &client_secret={app_secret}
   &grant_type=client_credentials
   ```

2. **Get Ad Account Data**
   ```javascript
   // Campaigns
   GET /v17.0/{ad_account_id}/campaigns
   ?fields=id,name,objective,status,daily_budget
   
   // Ad Sets
   GET /v17.0/{ad_account_id}/adsets
   ?fields=id,name,campaign_id,status,targeting,budget
   
   // Daily Insights
   GET /v17.0/{ad_account_id}/insights
   ?fields=campaign_id,impressions,clicks,spend,actions
   &time_range={"since":"2024-01-01","until":"2024-01-31"}
   ```

3. **Auto-Sync Setup**
   - Backend runs sync every hour via `schedule` job
   - Fetches new data from Facebook API
   - Calculates metrics (CTR, CPC, CPA, ROAS)
   - Updates product health scores
   - Checks for alerts

### Field Mapping

```
Facebook API → Application Fields

Insights.impressions → cpm calculation
Insights.clicks → ctr, cpc calculation
Insights.spend → ad_spend
Insights.actions[0].value → conversions
Insights.actions[0].value / clicks → cpa

Custom Fields (from user input):
product_cost
selling_price  
shipping_cost
transaction_fee
taxes

Calculated:
ROAS = revenue / ad_spend
CPC = spend / clicks
CPA = spend / conversions
Profit = (selling_price - total_cost) * units - ad_spend
```

### Error Handling

```javascript
// Handle expired tokens
if (error.code === 190) {
  // Token expired, need re-authentication
  refreshAccessToken(userId);
}

// Handle rate limiting
if (response.status === 429) {
  // Wait and retry with exponential backoff
  await delay(response.headers['retry-after']);
  retryRequest();
}

// Handle invalid permissions
if (error.code === 100) {
  // Missing required permissions
  logAlert(userId, 'Missing Facebook permissions');
}
```

---

## OpenAI Integration

### Usage

The application uses OpenAI GPT-4 for:

1. **Product Recommendations**
   ```javascript
   // Input: Product metrics
   // Output: Recommendation + reasoning
   ```

2. **Chat Assistant**
   ```javascript
   // Input: User question + product data
   // Output: Natural language answer
   ```

### Cost Optimization

```javascript
// Use GPT-3.5-Turbo for simple tasks
if (complexity === 'low') {
  model = 'gpt-3.5-turbo'; // $0.0005 per 1K tokens
} 

// Use GPT-4 for complex analysis
else {
  model = 'gpt-4'; // $0.03 per 1K tokens
}

// Cache recommendations
if (lastRecommendationAge < 3600) {
  useCache(productId);
} else {
  generateNewRecommendation();
}
```

### Prompt Examples

**Recommendation Prompt:**
```
Analyze this dropshipping product:
- Daily Revenue: $1850
- Ad Spend: $280
- ROAS: 6.6x
- Break-even ROAS: 1.8x
- Profit Margin: 49.7%

Provide: recommendation, reason (2-3 sentences), health_score (0-100)
```

**Chat Prompt:**
```
You are a Facebook Ads expert. Based on these products:
[Product list with metrics]

User asked: "Which product should I scale?"

Provide actionable, specific advice based on profitability.
```

---

## Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT secret (min 32 characters)
- [ ] Enable database SSL
- [ ] Set secure CORS origins
- [ ] Configure HTTPS
- [ ] Set up database backups
- [ ] Configure monitoring/logging
- [ ] Test Facebook Ads integration
- [ ] Test email notifications
- [ ] Set up CDN for assets
- [ ] Configure rate limiting
- [ ] Set up error tracking (Sentry)

### Deploy to Heroku

```bash
# Create Heroku app
heroku create dropshipping-ai

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:standard-0

# Set environment variables
heroku config:set \
  OPENAI_API_KEY=sk-... \
  FACEBOOK_APP_ID=... \
  JWT_SECRET=... \
  NODE_ENV=production

# Deploy
git push heroku main

# Run migrations
heroku run "psql < database-schema.sql"
```

### Deploy to AWS EC2

```bash
# SSH into instance
ssh -i key.pem ubuntu@instance-ip

# Install Node & PostgreSQL
sudo apt update
sudo apt install nodejs postgresql postgresql-contrib npm

# Clone repo
git clone https://github.com/yourusername/dropshipping-ai.git
cd dropshipping-ai

# Setup environment
npm install
npm run build

# Start PM2
npm install -g pm2
pm2 start npm --name "dropshipping-ai" -- start

# Setup Nginx reverse proxy
sudo apt install nginx
# Configure /etc/nginx/sites-available/default

# SSL certificate
sudo apt install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d yourdomain.com
```

### Deploy to Vercel (Frontend Only)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel

# Set environment variables in Vercel dashboard
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

---

## Usage Guide

### Getting Started

1. **Sign up** and connect your Facebook Ad Account
2. **Add products** with costs and pricing
3. **View dashboard** - See all metrics at a glance
4. **Check recommendations** - AI suggests actions
5. **Monitor alerts** - Get notifications for important changes

### Daily Workflow

```
Morning:
└── Open dashboard
    ├── Check health scores
    ├── Review critical alerts
    ├── Look at ROAS trends
    └── Check top/bottom products

Afternoon:
└── Implement recommendations
    ├── Scale high ROAS products
    ├── Optimize struggling products
    ├── Pause unprofitable ones
    └── Test new audiences

Evening:
└── Review data & forecast
    ├── Export daily report
    ├── Plan tomorrow's actions
    ├── Set budget adjustments
    └── Review forecast
```

### Key Metrics to Monitor

| Metric | Optimal | Action |
|--------|---------|--------|
| ROAS | > 3x | Highly profitable |
| Profit Margin | > 30% | Healthy product |
| CPA | < $10 | Good acquisition cost |
| Conversion Rate | > 2.5% | Strong performer |
| Health Score | > 70 | Green status |
| Break-even ROAS | < 2x | Safe cushion |

### Common Actions

**When to Scale:**
- ROAS > 3x
- Profit margin > 30%
- Consistent for 5+ days
- Sufficient inventory

**When to Optimize:**
- ROAS declining 10%+
- CTR < 1.5%
- Conversion < 2%
- CPA rising

**When to Kill:**
- ROAS < break-even
- Daily losses
- No sales for 2+ days
- Inventory issues

---

## Troubleshooting

### Facebook Sync Not Working

```bash
# Check token validity
curl -X GET "https://graph.facebook.com/v17.0/me?access_token=TOKEN"

# Check account ID
curl -X GET "https://graph.facebook.com/v17.0/me/adaccounts?access_token=TOKEN"

# Check insights API
curl -X GET "https://graph.facebook.com/v17.0/ACT_ACCOUNT_ID/insights?access_token=TOKEN"
```

### OpenAI API Errors

```bash
# Check API key
curl -X GET "https://api.openai.com/v1/models" \
  -H "Authorization: Bearer sk-..."

# Check rate limits
# Max 3,500 requests/minute, 200,000 tokens/minute

# Reduce if hitting limits
// Use GPT-3.5-turbo instead of GPT-4
// Batch requests
// Implement caching
```

### Database Connection Issues

```bash
# Check connection string
psql postgresql://user:password@localhost:5432/dbname

# Check PostgreSQL is running
sudo systemctl status postgresql

# Check firewall
sudo ufw status

# Test connection
npm run test:db
```

---

## Support & Contributing

For issues, feature requests, or contributions:

1. Check existing GitHub issues
2. Create detailed bug report
3. Submit pull request with tests
4. Join our Discord community

---

## License

MIT License - See LICENSE.md

---

## Quick Start Commands

```bash
# Development
npm run dev

# Testing
npm run test

# Build for production
npm run build

# Start production server
npm start

# Database
npm run db:migrate
npm run db:seed
npm run db:reset

# Linting
npm run lint

# Format code
npm run format
```

---

**Happy scaling! 🚀**
