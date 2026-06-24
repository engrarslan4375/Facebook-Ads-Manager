/**
 * Dropshipping AI Campaign Manager - Backend API
 * Node.js + Express + PostgreSQL
 * 
 * Complete backend setup with Facebook Ads API integration
 */

// ==================== DEPENDENCIES ====================
const express = require('express');
const axios = require('axios');
const pg = require('pg');
const { OpenAI } = require('openai');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const cors = require('cors');
const schedule = require('node-schedule');
require('dotenv').config();

// ==================== INITIALIZATION ====================
const app = express();
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
client.connect().catch(err => console.error('Database connection error:', err));

// ==================== FACEBOOK ADS API INTEGRATION ====================

/**
 * Get Facebook Ads Account Data
 */
async function getFacebookAccountData(adAccountId, accessToken) {
  try {
    const campaignsResponse = await axios.get(
      `https://graph.facebook.com/v17.0/${adAccountId}/campaigns`,
      {
        params: {
          access_token: accessToken,
          fields: 'id,name,objective,status,created_time,daily_budget,lifetime_budget,start_time,stop_time'
        }
      }
    );

    const adSetsResponse = await axios.get(
      `https://graph.facebook.com/v17.0/${adAccountId}/adsets`,
      {
        params: {
          access_token: accessToken,
          fields: 'id,name,campaign_id,status,targeting,daily_budget,lifetime_budget,start_time,stop_time'
        }
      }
    );

    const insightsResponse = await axios.get(
      `https://graph.facebook.com/v17.0/${adAccountId}/insights`,
      {
        params: {
          access_token: accessToken,
          fields: 'campaign_id,impressions,clicks,spend,actions,action_values,video_views,lead_generation_leads',
          time_range: JSON.stringify({
            since: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            until: new Date().toISOString().split('T')[0]
          })
        }
      }
    );

    return {
      campaigns: campaignsResponse.data.data,
      adSets: adSetsResponse.data.data,
      insights: insightsResponse.data.data
    };
  } catch (error) {
    console.error('Error fetching Facebook Ads data:', error);
    throw error;
  }
}

/**
 * Sync Facebook Ads Data to Database
 */
async function syncFacebookAdsData(userId) {
  try {
    // Get user's Facebook credentials
    const userResult = await client.query(
      'SELECT facebook_ad_account_id, facebook_access_token FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) return;

    const { facebook_ad_account_id, facebook_access_token } = userResult.rows[0];

    // Fetch data
    const facebookData = await getFacebookAccountData(facebook_ad_account_id, facebook_access_token);

    // Store campaigns
    for (const campaign of facebookData.campaigns) {
      await client.query(
        `INSERT INTO facebook_campaigns (user_id, facebook_campaign_id, name, objective, status)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (facebook_campaign_id) DO UPDATE SET
         name = $3, status = $5, updated_at = NOW()`,
        [userId, campaign.id, campaign.name, campaign.objective, campaign.status]
      );
    }

    // Store ad sets
    for (const adSet of facebookData.adSets) {
      await client.query(
        `INSERT INTO facebook_ad_sets (user_id, facebook_ad_set_id, facebook_campaign_id, name, status)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (facebook_ad_set_id) DO UPDATE SET
         status = $5, updated_at = NOW()`,
        [userId, adSet.id, adSet.campaign_id, adSet.name, adSet.status]
      );
    }

    // Store insights
    for (const insight of facebookData.insights) {
      const actions = insight.actions ? JSON.stringify(insight.actions) : null;
      await client.query(
        `INSERT INTO facebook_insights (user_id, facebook_campaign_id, date, impressions, clicks, spend, actions)
         VALUES ($1, $2, NOW()::date, $3, $4, $5, $6)
         ON CONFLICT (user_id, facebook_campaign_id, date) DO UPDATE SET
         impressions = $3, clicks = $4, spend = $5, actions = $6`,
        [userId, insight.campaign_id, insight.impressions, insight.clicks, insight.spend, actions]
      );
    }

    console.log(`Facebook data synced for user ${userId}`);
  } catch (error) {
    console.error('Error syncing Facebook Ads data:', error);
  }
}

// ==================== PRODUCT MANAGEMENT ====================

/**
 * GET /api/products - Get all products for user
 */
app.get('/api/products', async (req, res) => {
  try {
    const { userId } = req.user;
    const result = await client.query(
      `SELECT * FROM products WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/products - Create new product
 */
app.post('/api/products', async (req, res) => {
  try {
    const { userId } = req.user;
    const {
      name,
      productCost,
      sellingPrice,
      shippingCost,
      transactionFee,
      taxes,
      customExpenses
    } = req.body;

    const result = await client.query(
      `INSERT INTO products (user_id, name, product_cost, selling_price, shipping_cost, transaction_fee, taxes, custom_expenses)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [userId, name, productCost, sellingPrice, shippingCost, transactionFee, taxes, customExpenses]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/products/:id - Update product
 */
app.put('/api/products/:id', async (req, res) => {
  try {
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

    // Calculate metrics
    const metrics = calculateProductMetrics({
      sellingPrice: req.body.sellingPrice,
      productCost: req.body.productCost,
      shippingCost: req.body.shippingCost,
      transactionFee: req.body.transactionFee,
      taxes: req.body.taxes,
      customExpenses: req.body.customExpenses,
      dailyOrders,
      adSpend
    });

    const result = await client.query(
      `UPDATE products 
       SET daily_revenue = $1, daily_orders = $2, ad_spend = $3, 
           conversion_rate = $4, ctr = $5, cpc = $6, cpa = $7, cpm = $8,
           gross_profit = $9, net_profit = $10, profit_margin = $11,
           roas = $12, break_even_roas = $13, updated_at = NOW()
       WHERE id = $14 AND user_id = $15
       RETURNING *`,
      [
        dailyRevenue,
        dailyOrders,
        adSpend,
        conversionRate,
        ctr,
        cpc,
        cpa,
        cpm,
        metrics.grossProfit,
        metrics.netProfit,
        metrics.profitMargin,
        metrics.roas,
        metrics.breakEvenRoas,
        id,
        userId
      ]
    );

    // Get AI recommendation
    const recommendation = await getAIRecommendation(result.rows[0]);
    
    res.json({ ...result.rows[0], ...recommendation });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/products/:id - Delete product
 */
app.delete('/api/products/:id', async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;

    await client.query(
      'DELETE FROM products WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== AI RECOMMENDATIONS ====================

/**
 * Generate AI Recommendation using OpenAI
 */
async function getAIRecommendation(product) {
  try {
    const prompt = `
    Analyze this dropshipping product and provide a recommendation:
    
    Product: ${product.name}
    Daily Revenue: $${product.daily_revenue}
    Daily Orders: ${product.daily_orders}
    Ad Spend: $${product.ad_spend}
    Conversion Rate: ${product.conversion_rate}%
    CTR: ${product.ctr}%
    CPA: $${product.cpa}
    ROAS: ${product.roas}x
    Break-even ROAS: ${product.break_even_roas}x
    Net Profit: $${product.net_profit}
    Profit Margin: ${product.profit_margin}%
    
    Based on this data, provide:
    1. One clear recommendation (Scale Aggressively, Scale Slowly, Keep Running, Optimize Creatives, Optimize Landing Page, Reduce Budget, Kill Product, Test New Audience, or Test New Creative)
    2. A brief explanation (2-3 sentences max)
    3. A health score from 0-100
    
    Format your response as JSON: {"recommendation": "...", "reason": "...", "healthScore": ...}
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 200
    });

    const content = response.choices[0].message.content;
    const parsed = JSON.parse(content);
    
    return parsed;
  } catch (error) {
    console.error('Error generating AI recommendation:', error);
    return {
      recommendation: 'Keep Running',
      reason: 'Data analysis pending',
      healthScore: 50
    };
  }
}

/**
 * GET /api/recommendations - Get all recommendations
 */
app.get('/api/recommendations', async (req, res) => {
  try {
    const { userId } = req.user;
    const result = await client.query(
      `SELECT id, name, recommendation, reason, health_score, status, net_profit
       FROM products WHERE user_id = $1 ORDER BY health_score DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== AI CHAT ASSISTANT ====================

/**
 * POST /api/chat - Chat with AI assistant
 */
app.post('/api/chat', async (req, res) => {
  try {
    const { userId } = req.user;
    const { message } = req.body;

    // Get user's products data for context
    const productsResult = await client.query(
      `SELECT name, daily_revenue, daily_orders, ad_spend, roas, profit_margin, net_profit, status
       FROM products WHERE user_id = $1`,
      [userId]
    );

    const productsContext = productsResult.rows.map(p => 
      `${p.name}: Revenue $${p.daily_revenue}, Orders ${p.daily_orders}, ROAS ${p.roas}x, Profit $${p.net_profit}`
    ).join('\n');

    const prompt = `You are an expert Facebook Ads and dropshipping analyst. 
    
    User's Products:
    ${productsContext}
    
    User Question: ${message}
    
    Provide actionable insights based on the product data. Be concise but specific.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500
    });

    const assistantMessage = response.choices[0].message.content;

    // Save chat history
    await client.query(
      `INSERT INTO chat_history (user_id, user_message, assistant_message)
       VALUES ($1, $2, $3)`,
      [userId, message, assistantMessage]
    );

    res.json({ message: assistantMessage });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== FORECASTING ====================

/**
 * GET /api/forecast - Revenue forecast
 */
app.get('/api/forecast', async (req, res) => {
  try {
    const { userId } = req.user;
    const { days = 30 } = req.query;

    const result = await client.query(
      `SELECT 
        CAST(daily_revenue AS NUMERIC) as avg_revenue,
        CAST(ad_spend AS NUMERIC) as avg_spend,
        CAST(net_profit AS NUMERIC) as avg_profit,
        COUNT(*) as data_points
       FROM daily_metrics
       WHERE user_id = $1 AND date >= NOW() - INTERVAL '30 days'`,
      [userId]
    );

    const { avg_revenue, avg_spend, avg_profit } = result.rows[0] || {
      avg_revenue: 0,
      avg_spend: 0,
      avg_profit: 0
    };

    const forecast = [];
    for (let i = 1; i <= Math.min(parseInt(days), 30); i++) {
      const growthFactor = 1 + (0.05 * (i / 30)); // 5% growth over period
      forecast.push({
        day: i,
        projectedRevenue: avg_revenue * i * growthFactor,
        projectedSpend: avg_spend * i * growthFactor,
        projectedProfit: avg_profit * i * growthFactor
      });
    }

    res.json(forecast);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ALERTS ====================

/**
 * Check for alerts and send notifications
 */
async function checkProductAlerts(userId) {
  try {
    const result = await client.query(
      `SELECT id, name, roas, break_even_roas, cpa, net_profit, daily_revenue
       FROM products WHERE user_id = $1`,
      [userId]
    );

    const alerts = [];

    for (const product of result.rows) {
      // ROAS below break-even
      if (product.roas < product.break_even_roas) {
        alerts.push({
          type: 'CRITICAL',
          message: `Product "${product.name}" ROAS is below break-even (${product.roas.toFixed(2)}x)`
        });
      }

      // High CPA
      if (product.cpa > 20) {
        alerts.push({
          type: 'WARNING',
          message: `Product "${product.name}" has high CPA of $${product.cpa.toFixed(2)}`
        });
      }

      // Unprofitable
      if (product.net_profit < -100) {
        alerts.push({
          type: 'CRITICAL',
          message: `Product "${product.name}" is losing $${Math.abs(product.net_profit).toFixed(0)}/day`
        });
      }

      // Highly profitable
      if (product.net_profit > product.daily_revenue * 0.35) {
        alerts.push({
          type: 'SUCCESS',
          message: `Product "${product.name}" is a winner! Net profit $${product.net_profit.toFixed(0)}/day`
        });
      }
    }

    // Store alerts
    for (const alert of alerts) {
      await client.query(
        `INSERT INTO alerts (user_id, type, message) VALUES ($1, $2, $3)`,
        [userId, alert.type, alert.message]
      );
    }

    return alerts;
  } catch (error) {
    console.error('Error checking alerts:', error);
  }
}

/**
 * GET /api/alerts - Get user alerts
 */
app.get('/api/alerts', async (req, res) => {
  try {
    const { userId } = req.user;
    const result = await client.query(
      `SELECT * FROM alerts WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '24 hours'
       ORDER BY created_at DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== REPORTS ====================

/**
 * GET /api/reports/daily - Generate daily report
 */
app.get('/api/reports/daily', async (req, res) => {
  try {
    const { userId } = req.user;
    
    const result = await client.query(
      `SELECT 
        SUM(daily_revenue) as total_revenue,
        SUM(ad_spend) as total_spend,
        SUM(net_profit) as total_profit,
        AVG(roas) as avg_roas,
        COUNT(*) as product_count
       FROM products WHERE user_id = $1`,
      [userId]
    );

    const report = result.rows[0];

    res.json({
      period: 'Daily',
      date: new Date().toISOString().split('T')[0],
      ...report,
      roi: ((report.total_profit / report.total_spend) * 100).toFixed(2) + '%'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== HELPER FUNCTIONS ====================

/**
 * Calculate product metrics
 */
function calculateProductMetrics({
  sellingPrice,
  productCost,
  shippingCost,
  transactionFee,
  taxes,
  customExpenses,
  dailyOrders,
  adSpend
}) {
  const costPerUnit = productCost + shippingCost + transactionFee + taxes + customExpenses;
  const dailyRevenue = sellingPrice * dailyOrders;
  const grossProfit = (sellingPrice - productCost) * dailyOrders;
  const netProfit = (sellingPrice - costPerUnit) * dailyOrders - adSpend;
  const profitMargin = dailyRevenue > 0 ? (netProfit / dailyRevenue) * 100 : 0;
  const roas = adSpend > 0 ? dailyRevenue / adSpend : 0;
  const breakEvenRoas = costPerUnit / (sellingPrice - productCost);

  return {
    dailyRevenue,
    grossProfit,
    netProfit,
    profitMargin,
    roas,
    breakEvenRoas
  };
}

// ==================== SCHEDULED TASKS ====================

// Sync Facebook Ads data every hour
schedule.scheduleJob('0 * * * *', async () => {
  console.log('Starting scheduled Facebook Ads sync...');
  const usersResult = await client.query('SELECT id FROM users WHERE facebook_access_token IS NOT NULL');
  
  for (const user of usersResult.rows) {
    await syncFacebookAdsData(user.id);
  }
});

// Check alerts every 6 hours
schedule.scheduleJob('0 */6 * * *', async () => {
  console.log('Checking product alerts...');
  const usersResult = await client.query('SELECT id FROM users');
  
  for (const user of usersResult.rows) {
    await checkProductAlerts(user.id);
  }
});

// ==================== SERVER ====================

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
