/**
 * Dropshipping AI Campaign Manager - Integration Examples & Quick Start
 * 
 * This file demonstrates how to integrate and use the various components
 */

// ==================== EXAMPLE 1: Frontend Integration ====================

/**
 * Example: Using the Campaign Manager Dashboard Component
 * 
 * File: pages/dashboard.tsx
 */

import CampaignManager from '@/components/CampaignManager';
import { useAuth } from '@/hooks/useAuth';

export default function DashboardPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <CampaignManager />
    </div>
  );
}

// ==================== EXAMPLE 2: Backend Setup ====================

/**
 * File: src/index.js
 */

const express = require('express');
const cors = require('cors');
require('express-async-errors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/facebook', require('./routes/facebook'));
app.use('/api/recommendations', require('./routes/recommendations'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/forecast', require('./routes/forecast'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/reports', require('./routes/reports'));

// Error Handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.message,
    code: err.code
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// ==================== EXAMPLE 3: Database Connection ====================

/**
 * File: src/config/database.js
 */

const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

module.exports = pool;

// ==================== EXAMPLE 4: Authentication Setup ====================

/**
 * File: src/middleware/auth.js
 */

const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = authMiddleware;

// ==================== EXAMPLE 5: Product Controller ====================

/**
 * File: src/controllers/productController.js
 */

const pool = require('../config/database');
const { calculateMetrics, generateRecommendation } = require('../services/metricsService');

class ProductController {
  // Get all products
  async getAll(req, res) {
    const { userId } = req.user;
    const result = await pool.query(
      'SELECT * FROM products WHERE user_id = $1 ORDER BY health_score DESC',
      [userId]
    );
    res.json(result.rows);
  }

  // Create product
  async create(req, res) {
    const { userId } = req.user;
    const {
      name,
      productCost,
      sellingPrice,
      shippingCost,
      transactionFee,
      taxes
    } = req.body;

    const result = await pool.query(
      `INSERT INTO products 
       (user_id, name, product_cost, selling_price, shipping_cost, transaction_fee, taxes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [userId, name, productCost, sellingPrice, shippingCost, transactionFee, taxes]
    );

    res.status(201).json(result.rows[0]);
  }

  // Update product with daily metrics
  async updateMetrics(req, res) {
    const { userId } = req.user;
    const { id } = req.params;
    const {
      dailyRevenue,
      dailyOrders,
      adSpend,
      conversionRate,
      ctr,
      cpc,
      cpa,
      cpm
    } = req.body;

    // Get product details
    const productResult = await pool.query(
      'SELECT * FROM products WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = productResult.rows[0];

    // Calculate metrics
    const metrics = calculateMetrics({
      sellingPrice: product.selling_price,
      productCost: product.product_cost,
      shippingCost: product.shipping_cost,
      transactionFee: product.transaction_fee,
      taxes: product.taxes,
      customExpenses: product.custom_expenses,
      dailyOrders,
      adSpend
    });

    // Get AI recommendation
    const { recommendation, reason, healthScore } = await generateRecommendation({
      ...metrics,
      name: product.name,
      dailyOrders,
      adSpend,
      conversionRate,
      ctr,
      cpc,
      cpa,
      cpm
    });

    // Update product
    const result = await pool.query(
      `UPDATE products 
       SET daily_revenue = $1, daily_orders = $2, ad_spend = $3,
           conversion_rate = $4, ctr = $5, cpc = $6, cpa = $7, cpm = $8,
           gross_profit = $9, net_profit = $10, profit_margin = $11,
           roas = $12, break_even_roas = $13, health_score = $14,
           recommendation = $15, reason = $16, updated_at = NOW()
       WHERE id = $17 AND user_id = $18
       RETURNING *`,
      [
        dailyRevenue || 0,
        dailyOrders || 0,
        adSpend || 0,
        conversionRate || 0,
        ctr || 0,
        cpc || 0,
        cpa || 0,
        cpm || 0,
        metrics.grossProfit,
        metrics.netProfit,
        metrics.profitMargin,
        metrics.roas,
        metrics.breakEvenRoas,
        healthScore,
        recommendation,
        reason,
        id,
        userId
      ]
    );

    res.json(result.rows[0]);
  }

  // Delete product
  async delete(req, res) {
    const { userId } = req.user;
    const { id } = req.params;

    await pool.query(
      'DELETE FROM products WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    res.status(204).send();
  }
}

module.exports = new ProductController();

// ==================== EXAMPLE 6: Facebook Ads Sync ====================

/**
 * File: src/services/facebookService.js
 */

const axios = require('axios');
const pool = require('../config/database');

class FacebookService {
  async syncCampaigns(userId) {
    // Get user's Facebook credentials
    const userResult = await pool.query(
      'SELECT facebook_ad_account_id, facebook_access_token FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      throw new Error('User not found');
    }

    const { facebook_ad_account_id, facebook_access_token } = userResult.rows[0];

    // Fetch campaigns from Facebook
    const campaignsResponse = await axios.get(
      `https://graph.facebook.com/v17.0/${facebook_ad_account_id}/campaigns`,
      {
        params: {
          access_token: facebook_access_token,
          fields: 'id,name,objective,status,created_time,daily_budget,lifetime_budget'
        }
      }
    );

    // Store campaigns
    for (const campaign of campaignsResponse.data.data) {
      await pool.query(
        `INSERT INTO facebook_campaigns 
         (user_id, facebook_campaign_id, name, objective, status)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (facebook_campaign_id) 
         DO UPDATE SET name = $3, status = $5, updated_at = NOW()`,
        [userId, campaign.id, campaign.name, campaign.objective, campaign.status]
      );
    }

    // Fetch insights
    const insightsResponse = await axios.get(
      `https://graph.facebook.com/v17.0/${facebook_ad_account_id}/insights`,
      {
        params: {
          access_token: facebook_access_token,
          fields: 'campaign_id,impressions,clicks,spend,actions',
          time_range: JSON.stringify({
            since: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            until: new Date().toISOString().split('T')[0]
          })
        }
      }
    );

    // Store insights
    for (const insight of insightsResponse.data.data) {
      await pool.query(
        `INSERT INTO facebook_insights 
         (user_id, facebook_campaign_id, date, impressions, clicks, spend, actions)
         VALUES ($1, $2, NOW()::date, $3, $4, $5, $6)
         ON CONFLICT (user_id, facebook_campaign_id, date)
         DO UPDATE SET impressions = $3, clicks = $4, spend = $5, actions = $6`,
        [
          userId,
          insight.campaign_id,
          insight.impressions || 0,
          insight.clicks || 0,
          insight.spend || 0,
          insight.actions ? JSON.stringify(insight.actions) : null
        ]
      );
    }

    return {
      campaignsCount: campaignsResponse.data.data.length,
      insightsCount: insightsResponse.data.data.length
    };
  }
}

module.exports = new FacebookService();

// ==================== EXAMPLE 7: AI Recommendations ====================

/**
 * File: src/services/openaiService.js
 */

const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

class OpenAIService {
  async generateProductRecommendation(product) {
    const prompt = `
    Analyze this dropshipping product and provide a recommendation:
    
    Product: ${product.name}
    Daily Revenue: $${product.daily_revenue}
    Daily Orders: ${product.daily_orders}
    Ad Spend: $${product.ad_spend}
    ROAS: ${product.roas}x
    Break-even ROAS: ${product.break_even_roas}x
    Net Profit: $${product.net_profit}
    Profit Margin: ${product.profit_margin}%
    Conversion Rate: ${product.conversion_rate}%
    CPA: $${product.cpa}
    
    Based on this data, provide:
    1. One clear recommendation
    2. A brief explanation (2-3 sentences max)
    3. A health score from 0-100
    
    Respond with JSON: {"recommendation": "...", "reason": "...", "healthScore": ...}
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 200
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content);
  }

  async answerProductQuestion(question, productsContext) {
    const prompt = `
    You are an expert Facebook Ads and dropshipping analyst.
    
    User's Products:
    ${productsContext}
    
    User Question: ${question}
    
    Provide actionable insights based on the product data. Be concise but specific.
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500
    });

    return response.choices[0].message.content;
  }
}

module.exports = new OpenAIService();

// ==================== EXAMPLE 8: API Usage Examples ====================

/**
 * Frontend Usage - Using the API
 */

// axios-instance.js
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

// hooks/useProducts.js
import { useState, useEffect } from 'react';
import api from '@/lib/axios-instance';

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const createProduct = async (data) => {
    const response = await api.post('/products', data);
    setProducts([...products, response.data]);
    return response.data;
  };

  const updateProduct = async (id, data) => {
    const response = await api.put(`/products/${id}`, data);
    setProducts(products.map(p => p.id === id ? response.data : p));
    return response.data;
  };

  const deleteProduct = async (id) => {
    await api.delete(`/products/${id}`);
    setProducts(products.filter(p => p.id !== id));
  };

  return {
    products,
    loading,
    createProduct,
    updateProduct,
    deleteProduct,
    refetch: fetchProducts
  };
}

// Component Usage
import { useProducts } from '@/hooks/useProducts';

function ProductForm() {
  const { createProduct } = useProducts();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newProduct = await createProduct({
      name: 'New Product',
      sellingPrice: 49.99,
      productCost: 12,
      shippingCost: 4,
      transactionFee: 2.5,
      taxes: 3
    });

    console.log('Created:', newProduct);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit">Create Product</button>
    </form>
  );
}

// ==================== EXAMPLE 9: Scheduled Tasks ====================

/**
 * File: src/jobs/scheduledJobs.js
 */

const schedule = require('node-schedule');
const pool = require('../config/database');
const FacebookService = require('../services/facebookService');
const AlertService = require('../services/alertService');

// Sync Facebook data every hour
schedule.scheduleJob('0 * * * *', async () => {
  console.log('Starting Facebook Ads sync...');
  
  const usersResult = await pool.query(
    'SELECT id FROM users WHERE facebook_access_token IS NOT NULL'
  );

  for (const user of usersResult.rows) {
    try {
      const facebookService = new FacebookService();
      const result = await facebookService.syncCampaigns(user.id);
      console.log(`Synced ${result.campaignsCount} campaigns for user ${user.id}`);
    } catch (error) {
      console.error(`Error syncing for user ${user.id}:`, error);
    }
  }
});

// Check alerts every 6 hours
schedule.scheduleJob('0 */6 * * *', async () => {
  console.log('Checking product alerts...');
  
  const usersResult = await pool.query('SELECT id FROM users');

  for (const user of usersResult.rows) {
    try {
      const alertService = new AlertService();
      await alertService.checkProductAlerts(user.id);
    } catch (error) {
      console.error(`Error checking alerts for user ${user.id}:`, error);
    }
  }
});

// Generate daily reports at midnight
schedule.scheduleJob('0 0 * * *', async () => {
  console.log('Generating daily reports...');
  
  const usersResult = await pool.query('SELECT id FROM users');

  for (const user of usersResult.rows) {
    try {
      const reportService = new ReportService();
      await reportService.generateDailyReport(user.id);
    } catch (error) {
      console.error(`Error generating report for user ${user.id}:`, error);
    }
  }
});

module.exports = {};

// ==================== EXAMPLE 10: Error Handling ====================

/**
 * File: src/utils/errorHandler.js
 */

class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_SERVER_ERROR';

  res.status(statusCode).json({
    error: {
      message: err.message,
      code: code,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
};

// Usage
try {
  // Some operation
} catch (error) {
  throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
}

module.exports = { AppError, errorHandler };

// ==================== RUNNING THE APPLICATION ====================

/**
 * Start Development Environment
 */

/*
# Terminal 1: Backend
cd backend
npm install
npm run db:migrate
npm run dev
# Output: Server running on port 5000

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
# Output: ▲ Next.js 14.0.0
#         - Local: http://localhost:3000

# Open http://localhost:3000 in your browser
# Log in with demo credentials
# See dashboard with mock products
*/

// ==================== TESTING THE API ====================

/**
 * Test with cURL or Postman
 */

/*
# 1. Create a product
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "name": "Smart Water Bottle",
    "sellingPrice": 49.99,
    "productCost": 12,
    "shippingCost": 4,
    "transactionFee": 2.5,
    "taxes": 3
  }'

# 2. Update product metrics
curl -X PUT http://localhost:5000/api/products/{id} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "dailyRevenue": 1850,
    "dailyOrders": 37,
    "adSpend": 280,
    "conversionRate": 4.2,
    "ctr": 2.8,
    "cpc": 0.85,
    "cpa": 7.57,
    "cpm": 30
  }'

# 3. Get AI recommendation
curl -X GET http://localhost:5000/api/recommendations \
  -H "Authorization: Bearer {token}"

# 4. Chat with AI
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "message": "Which product should I scale?"
  }'

# 5. Get forecast
curl -X GET "http://localhost:5000/api/forecast?days=30" \
  -H "Authorization: Bearer {token}"
*/

export {};
