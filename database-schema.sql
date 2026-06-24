/**
 * Dropshipping AI Campaign Manager - PostgreSQL Database Schema
 * 
 * Complete database setup for the application
 * 
 * Run this file with: psql -U postgres -d your_database -f schema.sql
 */

-- ==================== USERS TABLE ====================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  company_name VARCHAR(255),
  
  -- Facebook Integration
  facebook_ad_account_id VARCHAR(255),
  facebook_access_token TEXT,
  facebook_last_sync TIMESTAMP,
  
  -- OpenAI Integration
  openai_api_key TEXT,
  
  -- Settings
  currency VARCHAR(3) DEFAULT 'USD',
  timezone VARCHAR(50) DEFAULT 'UTC',
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_email (email)
);

-- ==================== PRODUCTS TABLE ====================
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Basic Info
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(100),
  description TEXT,
  image_url VARCHAR(500),
  
  -- Costs
  product_cost DECIMAL(10, 2),
  selling_price DECIMAL(10, 2),
  shipping_cost DECIMAL(10, 2),
  transaction_fee DECIMAL(10, 2),
  taxes DECIMAL(10, 2),
  custom_expenses DECIMAL(10, 2) DEFAULT 0,
  
  -- Daily Metrics
  daily_revenue DECIMAL(10, 2) DEFAULT 0,
  daily_orders INTEGER DEFAULT 0,
  ad_spend DECIMAL(10, 2) DEFAULT 0,
  
  -- Performance Metrics
  conversion_rate DECIMAL(5, 2) DEFAULT 0,
  ctr DECIMAL(5, 3) DEFAULT 0,
  cpc DECIMAL(10, 2) DEFAULT 0,
  cpa DECIMAL(10, 2) DEFAULT 0,
  cpm DECIMAL(10, 2) DEFAULT 0,
  
  -- Calculated Metrics
  gross_profit DECIMAL(10, 2) DEFAULT 0,
  net_profit DECIMAL(10, 2) DEFAULT 0,
  profit_margin DECIMAL(5, 2) DEFAULT 0,
  roas DECIMAL(5, 2) DEFAULT 0,
  break_even_roas DECIMAL(5, 2) DEFAULT 0,
  health_score DECIMAL(3, 1) DEFAULT 50,
  
  -- Status
  status VARCHAR(50) DEFAULT 'breakeven', -- winning, breakeven, losing
  recommendation VARCHAR(255),
  reason TEXT,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(user_id, name),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
);

-- ==================== DAILY METRICS TABLE ====================
CREATE TABLE daily_metrics (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  
  revenue DECIMAL(10, 2),
  orders INTEGER,
  ad_spend DECIMAL(10, 2),
  profit DECIMAL(10, 2),
  roas DECIMAL(5, 2),
  conversion_rate DECIMAL(5, 2),
  ctr DECIMAL(5, 3),
  cpc DECIMAL(10, 2),
  cpa DECIMAL(10, 2),
  cpm DECIMAL(10, 2),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(user_id, product_id, date),
  INDEX idx_user_id (user_id),
  INDEX idx_product_id (product_id),
  INDEX idx_date (date)
);

-- ==================== FACEBOOK CAMPAIGNS TABLE ====================
CREATE TABLE facebook_campaigns (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  facebook_campaign_id VARCHAR(255) UNIQUE NOT NULL,
  
  name VARCHAR(255),
  objective VARCHAR(100),
  status VARCHAR(50),
  created_time TIMESTAMP,
  daily_budget DECIMAL(10, 2),
  lifetime_budget DECIMAL(10, 2),
  start_time TIMESTAMP,
  stop_time TIMESTAMP,
  
  -- Link to product
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user_id (user_id),
  INDEX idx_facebook_campaign_id (facebook_campaign_id)
);

-- ==================== FACEBOOK AD SETS TABLE ====================
CREATE TABLE facebook_ad_sets (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  facebook_ad_set_id VARCHAR(255) UNIQUE NOT NULL,
  facebook_campaign_id VARCHAR(255),
  
  name VARCHAR(255),
  status VARCHAR(50),
  targeting JSONB,
  daily_budget DECIMAL(10, 2),
  lifetime_budget DECIMAL(10, 2),
  start_time TIMESTAMP,
  stop_time TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user_id (user_id),
  INDEX idx_facebook_ad_set_id (facebook_ad_set_id)
);

-- ==================== FACEBOOK INSIGHTS TABLE ====================
CREATE TABLE facebook_insights (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  facebook_campaign_id VARCHAR(255),
  date DATE NOT NULL,
  
  impressions INTEGER,
  clicks INTEGER,
  spend DECIMAL(10, 2),
  actions JSONB,
  action_values JSONB,
  video_views INTEGER,
  leads INTEGER,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(user_id, facebook_campaign_id, date),
  INDEX idx_user_id (user_id),
  INDEX idx_date (date)
);

-- ==================== CHAT HISTORY TABLE ====================
CREATE TABLE chat_history (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  user_message TEXT NOT NULL,
  assistant_message TEXT NOT NULL,
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
);

-- ==================== ALERTS TABLE ====================
CREATE TABLE alerts (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  type VARCHAR(50) NOT NULL, -- CRITICAL, WARNING, INFO, SUCCESS
  message TEXT NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  is_read BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user_id (user_id),
  INDEX idx_type (type),
  INDEX idx_is_read (is_read)
);

-- ==================== REPORTS TABLE ====================
CREATE TABLE reports (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  report_type VARCHAR(50) NOT NULL, -- DAILY, WEEKLY, MONTHLY
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  
  total_revenue DECIMAL(12, 2),
  total_ad_spend DECIMAL(12, 2),
  total_profit DECIMAL(12, 2),
  avg_roas DECIMAL(5, 2),
  avg_conversion_rate DECIMAL(5, 2),
  product_count INTEGER,
  
  data JSONB,
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user_id (user_id),
  INDEX idx_report_type (report_type)
);

-- ==================== API KEYS TABLE ====================
CREATE TABLE api_keys (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  key_name VARCHAR(255),
  api_key VARCHAR(255) UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMP DEFAULT NOW(),
  last_used TIMESTAMP,
  
  INDEX idx_user_id (user_id)
);

-- ==================== AUDIT LOG TABLE ====================
CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  action VARCHAR(255) NOT NULL,
  entity_type VARCHAR(100),
  entity_id VARCHAR(255),
  changes JSONB,
  ip_address VARCHAR(45),
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
);

-- ==================== VIEWS ====================

-- View: Product Performance Summary
CREATE VIEW product_performance_summary AS
SELECT 
  p.id,
  p.user_id,
  p.name,
  p.daily_revenue,
  p.daily_orders,
  p.ad_spend,
  p.net_profit,
  p.roas,
  p.profit_margin,
  p.status,
  p.health_score,
  COUNT(DISTINCT dm.date) as days_tracked,
  AVG(dm.profit) as avg_daily_profit,
  MAX(dm.profit) as best_day_profit,
  MIN(dm.profit) as worst_day_profit
FROM products p
LEFT JOIN daily_metrics dm ON p.id = dm.product_id
GROUP BY p.id, p.user_id, p.name, p.daily_revenue, p.daily_orders, p.ad_spend, 
  p.net_profit, p.roas, p.profit_margin, p.status, p.health_score;

-- View: User Dashboard Stats
CREATE VIEW user_dashboard_stats AS
SELECT 
  u.id as user_id,
  COUNT(DISTINCT p.id) as total_products,
  COUNT(DISTINCT CASE WHEN p.status = 'winning' THEN p.id END) as winning_count,
  COUNT(DISTINCT CASE WHEN p.status = 'breakeven' THEN p.id END) as breakeven_count,
  COUNT(DISTINCT CASE WHEN p.status = 'losing' THEN p.id END) as losing_count,
  COALESCE(SUM(p.daily_revenue), 0) as total_revenue,
  COALESCE(SUM(p.ad_spend), 0) as total_ad_spend,
  COALESCE(SUM(p.net_profit), 0) as total_profit,
  CASE 
    WHEN SUM(p.ad_spend) > 0 THEN SUM(p.daily_revenue) / SUM(p.ad_spend)
    ELSE 0
  END as overall_roas,
  AVG(p.health_score) as avg_health_score
FROM users u
LEFT JOIN products p ON u.id = p.user_id
GROUP BY u.id;

-- ==================== INDEXES ====================

-- Performance indexes
CREATE INDEX idx_products_user_status ON products(user_id, status);
CREATE INDEX idx_products_user_created ON products(user_id, created_at);
CREATE INDEX idx_daily_metrics_user_date ON daily_metrics(user_id, date);
CREATE INDEX idx_facebook_campaigns_user ON facebook_campaigns(user_id);
CREATE INDEX idx_chat_history_user_date ON chat_history(user_id, created_at);
CREATE INDEX idx_alerts_user_unread ON alerts(user_id, is_read);

-- ==================== FUNCTIONS ====================

-- Function: Update product health score
CREATE OR REPLACE FUNCTION update_product_health_score()
RETURNS TRIGGER AS $$
BEGIN
  NEW.health_score := LEAST(100, GREATEST(0,
    CASE 
      WHEN NEW.net_profit > 0 THEN 50
      ELSE 40
    END +
    CASE 
      WHEN NEW.roas > NEW.break_even_roas * 3 THEN 25
      WHEN NEW.roas > NEW.break_even_roas * 2 THEN 15
      WHEN NEW.roas > NEW.break_even_roas THEN 5
      ELSE 0
    END +
    CASE 
      WHEN NEW.profit_margin > 35 THEN 15
      WHEN NEW.profit_margin > 20 THEN 10
      WHEN NEW.profit_margin > 0 THEN 5
      ELSE 0
    END +
    CASE 
      WHEN NEW.conversion_rate > 3 THEN 10
      WHEN NEW.conversion_rate > 2 THEN 5
      ELSE 0
    END
  ));
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Update health score before insert/update
CREATE TRIGGER trigger_update_health_score
BEFORE INSERT OR UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION update_product_health_score();

-- Function: Auto-generate daily reports
CREATE OR REPLACE FUNCTION generate_daily_report()
RETURNS void AS $$
DECLARE
  v_user RECORD;
BEGIN
  FOR v_user IN SELECT DISTINCT user_id FROM products
  LOOP
    INSERT INTO reports (user_id, report_type, period_start, period_end, total_revenue, total_ad_spend, total_profit, avg_roas, product_count)
    SELECT 
      user_id,
      'DAILY',
      CURRENT_DATE,
      CURRENT_DATE,
      COALESCE(SUM(daily_revenue), 0),
      COALESCE(SUM(ad_spend), 0),
      COALESCE(SUM(net_profit), 0),
      CASE WHEN SUM(ad_spend) > 0 THEN AVG(roas) ELSE 0 END,
      COUNT(*)
    FROM products
    WHERE user_id = v_user.user_id
    GROUP BY user_id;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- ==================== SAMPLE DATA ====================
-- Uncomment to add test data

/*
INSERT INTO users (email, password_hash, first_name, last_name, company_name)
VALUES (
  'demo@dropshippingai.com',
  '$2b$10$...',  -- Replace with hashed password
  'Demo',
  'User',
  'My Dropshipping Business'
);

INSERT INTO products (user_id, name, product_cost, selling_price, shipping_cost, transaction_fee, taxes)
SELECT id, 'Smart Water Bottle', 12, 49.99, 4, 2.5, 3
FROM users WHERE email = 'demo@dropshippingai.com';
*/

-- ==================== PERMISSIONS ====================
-- Grant appropriate permissions to application user

-- Create application user (uncomment and run separately)
/*
CREATE USER app_user WITH PASSWORD 'secure_password';

GRANT CONNECT ON DATABASE your_database TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO app_user;
*/
