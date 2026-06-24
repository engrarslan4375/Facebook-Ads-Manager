'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter
} from 'recharts';
import {
  TrendingUp, TrendingDown, AlertCircle, CheckCircle, AlertTriangle,
  MessageSquare, Send, Settings, FileText, Plus, Trash2, Edit2,
  RefreshCw, Eye, Download, Filter, Search, X, ChevronDown, ChevronUp,
  BarChart3, PieChart as PieIcon, LineChart as LineIcon, Activity
} from 'lucide-react';

// ==================== TYPE DEFINITIONS ====================
interface Product {
  id: string;
  name: string;
  productCost: number;
  sellingPrice: number;
  shippingCost: number;
  transactionFee: number;
  taxes: number;
  customExpenses: number;
  // Daily metrics
  dailyRevenue: number;
  dailyOrders: number;
  adSpend: number;
  conversionRate: number;
  ctr: number;
  cpc: number;
  cpa: number;
  cpm: number;
  // Calculated metrics
  grossProfit: number;
  netProfit: number;
  profitMargin: number;
  roas: number;
  breakEvenRoas: number;
  healthScore: number;
  status: 'winning' | 'breakeven' | 'losing';
  recommendation: string;
  reason: string;
  lastUpdated: string;
  historicalData: DailyMetric[];
}

interface DailyMetric {
  date: string;
  revenue: number;
  orders: number;
  adSpend: number;
  profit: number;
  roas: number;
}

interface FacebookAccount {
  id: string;
  name: string;
  accountId: string;
  connected: boolean;
  lastSync: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface ForecastData {
  period: string;
  projectedRevenue: number;
  projectedProfit: number;
  projectedAdSpend: number;
}

// ==================== MOCK DATA ====================
const generateMockHistoricalData = (): DailyMetric[] => {
  const data: DailyMetric[] = [];
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toISOString().split('T')[0],
      revenue: 1200 + Math.random() * 800,
      orders: Math.floor(8 + Math.random() * 6),
      adSpend: 150 + Math.random() * 200,
      profit: 600 + Math.random() * 400,
      roas: 3.5 + Math.random() * 2,
    });
  }
  return data;
};

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Smart Water Bottle',
    productCost: 12,
    sellingPrice: 49.99,
    shippingCost: 4,
    transactionFee: 2.5,
    taxes: 3,
    customExpenses: 1,
    dailyRevenue: 1850,
    dailyOrders: 37,
    adSpend: 280,
    conversionRate: 4.2,
    ctr: 2.8,
    cpc: 0.85,
    cpa: 7.57,
    cpm: 30,
    grossProfit: 1200,
    netProfit: 920,
    profitMargin: 49.7,
    roas: 6.6,
    breakEvenRoas: 1.8,
    healthScore: 92,
    status: 'winning',
    recommendation: 'Scale Aggressively',
    reason: 'ROAS is 6.6x with 49% profit margin. Consistent 5+ days of sales. Increase budget by 25-30%.',
    lastUpdated: new Date().toISOString(),
    historicalData: generateMockHistoricalData(),
  },
  {
    id: '2',
    name: 'Wireless Earbuds',
    productCost: 18,
    sellingPrice: 59.99,
    shippingCost: 3,
    transactionFee: 3,
    taxes: 3.5,
    customExpenses: 1.5,
    dailyRevenue: 1420,
    dailyOrders: 18,
    adSpend: 320,
    conversionRate: 2.1,
    ctr: 1.5,
    cpc: 1.2,
    cpa: 17.78,
    cpm: 45,
    grossProfit: 680,
    netProfit: 376,
    profitMargin: 26.5,
    roas: 4.4,
    breakEvenRoas: 2.1,
    healthScore: 68,
    status: 'breakeven',
    recommendation: 'Optimize Creatives',
    reason: 'Conversion rate is declining. CPA at $17.78 is high. Test new ad creatives to improve conversion.',
    lastUpdated: new Date().toISOString(),
    historicalData: generateMockHistoricalData(),
  },
  {
    id: '3',
    name: 'Phone Stand',
    productCost: 5,
    sellingPrice: 19.99,
    shippingCost: 2,
    transactionFee: 1.2,
    taxes: 1.2,
    customExpenses: 0.5,
    dailyRevenue: 580,
    dailyOrders: 29,
    adSpend: 450,
    conversionRate: 0.8,
    ctr: 0.6,
    cpc: 1.8,
    cpa: 15.52,
    cpm: 108,
    grossProfit: 240,
    netProfit: -70,
    profitMargin: -12.1,
    roas: 1.3,
    breakEvenRoas: 1.6,
    healthScore: 28,
    status: 'losing',
    recommendation: 'Kill Product',
    reason: 'Below break-even ROAS of 1.6. Negative profit margin. Daily losses of $70. Not profitable.',
    lastUpdated: new Date().toISOString(),
    historicalData: generateMockHistoricalData(),
  },
  {
    id: '4',
    name: 'Laptop Cooler Pad',
    productCost: 22,
    sellingPrice: 79.99,
    shippingCost: 5,
    transactionFee: 4,
    taxes: 4.5,
    customExpenses: 2,
    dailyRevenue: 720,
    dailyOrders: 9,
    adSpend: 150,
    conversionRate: 1.8,
    ctr: 1.2,
    cpc: 2.1,
    cpa: 16.67,
    cpm: 62,
    grossProfit: 320,
    netProfit: 164,
    profitMargin: 22.8,
    roas: 4.8,
    breakEvenRoas: 1.95,
    healthScore: 72,
    status: 'winning',
    recommendation: 'Scale Slowly',
    reason: 'Solid ROAS of 4.8. Low ad spend with consistent profit. Increase budget gradually by 10%.',
    lastUpdated: new Date().toISOString(),
    historicalData: generateMockHistoricalData(),
  },
];

// ==================== UTILITY FUNCTIONS ====================
const calculateMetrics = (product: Product) => {
  const costPerUnit = product.productCost + product.shippingCost + product.transactionFee + product.taxes + product.customExpenses;
  const grossProfit = (product.sellingPrice - product.productCost) * product.dailyOrders;
  const netProfit = (product.sellingPrice - costPerUnit) * product.dailyOrders - product.adSpend;
  const profitMargin = product.dailyRevenue > 0 ? (netProfit / product.dailyRevenue) * 100 : 0;
  const roas = product.adSpend > 0 ? product.dailyRevenue / product.adSpend : 0;
  const breakEvenRoas = product.adSpend > 0 ? costPerUnit / (product.sellingPrice - product.productCost) : 0;

  return { grossProfit, netProfit, profitMargin, roas, breakEvenRoas };
};

const generateHealthScore = (product: Product): number => {
  let score = 50; // Base score

  // Profitability (25 points)
  if (product.netProfit > 0) score += 15;
  if (product.profitMargin > 25) score += 10;

  // ROAS (25 points)
  if (product.roas > product.breakEvenRoas) {
    const roasMultiple = product.roas / product.breakEvenRoas;
    score += Math.min(25, roasMultiple * 8);
  }

  // Conversion rate (20 points)
  if (product.conversionRate > 2) score += 10;
  if (product.conversionRate > 3) score += 10;

  // CPA (15 points)
  if (product.cpa < 15) score += 10;
  if (product.cpa < 10) score += 5;

  // CTR (10 points)
  if (product.ctr > 1) score += 5;
  if (product.ctr > 2) score += 5;

  return Math.min(100, Math.max(0, score));
};

const getAIRecommendation = (product: Product): { recommendation: string; reason: string } => {
  const { roas, breakEvenRoas, profitMargin, netProfit } = product;

  // Kill Product
  if (roas < breakEvenRoas || netProfit < -100) {
    return {
      recommendation: 'Kill Product',
      reason: `ROAS is ${roas.toFixed(2)}x while break-even is ${breakEvenRoas.toFixed(2)}x. Daily losses of $${Math.abs(netProfit).toFixed(0)}. Product is not profitable.`
    };
  }

  // Scale Aggressively
  if (roas > breakEvenRoas * 3 && profitMargin > 35 && product.healthScore > 80) {
    return {
      recommendation: 'Scale Aggressively',
      reason: `ROAS is ${roas.toFixed(2)}x while break-even is ${breakEvenRoas.toFixed(2)}x. Net profit margin is ${profitMargin.toFixed(1)}%. Increase budget by 25-30%.`
    };
  }

  // Scale Slowly
  if (roas > breakEvenRoas * 2 && profitMargin > 20) {
    return {
      recommendation: 'Scale Slowly',
      reason: `Solid ROAS of ${roas.toFixed(2)}x with ${profitMargin.toFixed(1)}% profit margin. Increase budget gradually by 10-15%.`
    };
  }

  // Optimize Creatives
  if (product.conversionRate < 2.5 && product.ctr < 1.5) {
    return {
      recommendation: 'Optimize Creatives',
      reason: `Low conversion rate (${product.conversionRate.toFixed(1)}%) and CTR (${product.ctr.toFixed(2)}%). Test new ad creatives to improve performance.`
    };
  }

  // Optimize Landing Page
  if (product.ctr > 2.5 && product.conversionRate < 2) {
    return {
      recommendation: 'Optimize Landing Page',
      reason: `High CTR (${product.ctr.toFixed(2)}%) but low conversion (${product.conversionRate.toFixed(1)}%). Improve landing page UX.`
    };
  }

  // Test New Audience
  if (product.cpa > 20 && roas > breakEvenRoas) {
    return {
      recommendation: 'Test New Audience',
      reason: `CPA is high at $${product.cpa.toFixed(2)}. Try different audience segments to find lower-cost customers.`
    };
  }

  // Reduce Budget
  if (profitMargin < 15 && roas > breakEvenRoas) {
    return {
      recommendation: 'Reduce Budget',
      reason: `Low profit margin of ${profitMargin.toFixed(1)}%. Reduce ad spend to optimize efficiency.`
    };
  }

  // Keep Running
  return {
    recommendation: 'Keep Running',
    reason: `Product is stable with ROAS of ${roas.toFixed(2)}x and ${profitMargin.toFixed(1)}% profit margin. Maintain current strategy.`
  };
};

const getProductStatus = (product: Product): 'winning' | 'breakeven' | 'losing' => {
  if (product.netProfit < -50) return 'losing';
  if (product.netProfit > 200) return 'winning';
  return 'breakeven';
};

const getHealthColor = (score: number): string => {
  if (score >= 70) return 'text-green-600';
  if (score >= 50) return 'text-yellow-600';
  return 'text-red-600';
};

const getHealthBgColor = (score: number): string => {
  if (score >= 70) return 'bg-green-100';
  if (score >= 50) return 'bg-yellow-100';
  return 'bg-red-100';
};

// ==================== COMPONENTS ====================

interface DashboardHeaderProps {
  totalRevenue: number;
  totalAdSpend: number;
  totalProfit: number;
  overallRoas: number;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  totalRevenue,
  totalAdSpend,
  totalProfit,
  overallRoas,
}) => {
  return (
    <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 text-white p-8 rounded-lg shadow-lg mb-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div>
          <p className="text-indigo-200 text-sm font-medium mb-2">Total Revenue</p>
          <p className="text-4xl font-bold">${totalRevenue.toFixed(0)}</p>
          <p className="text-indigo-200 text-xs mt-1">Last 24 hours</p>
        </div>
        <div>
          <p className="text-indigo-200 text-sm font-medium mb-2">Total Ad Spend</p>
          <p className="text-4xl font-bold">${totalAdSpend.toFixed(0)}</p>
          <p className="text-indigo-200 text-xs mt-1">Invested today</p>
        </div>
        <div>
          <p className="text-indigo-200 text-sm font-medium mb-2">Total Profit</p>
          <div className="flex items-center gap-2">
            <p className={`text-4xl font-bold ${totalProfit > 0 ? 'text-green-300' : 'text-red-300'}`}>
              ${totalProfit.toFixed(0)}
            </p>
            {totalProfit > 0 ? <TrendingUp size={32} /> : <TrendingDown size={32} />}
          </div>
          <p className="text-indigo-200 text-xs mt-1">Net profit</p>
        </div>
        <div>
          <p className="text-indigo-200 text-sm font-medium mb-2">Overall ROAS</p>
          <p className="text-4xl font-bold text-green-300">{overallRoas.toFixed(2)}x</p>
          <p className="text-indigo-200 text-xs mt-1">Return on ad spend</p>
        </div>
      </div>
    </div>
  );
};

interface ProductCardProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  onViewDetails: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onEdit, onDelete, onViewDetails }) => {
  const healthColor = getHealthColor(product.healthScore);
  const healthBgColor = getHealthBgColor(product.healthScore);

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900">{product.name}</h3>
          <p className="text-sm text-gray-500">{product.dailyOrders} orders today</p>
        </div>
        <div className={`${healthBgColor} ${healthColor} px-3 py-1 rounded-full font-bold text-sm`}>
          {product.healthScore}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Daily Revenue</p>
          <p className="text-2xl font-bold text-gray-900">${product.dailyRevenue.toFixed(0)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Net Profit</p>
          <p className={`text-2xl font-bold ${product.netProfit > 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${product.netProfit.toFixed(0)}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide">ROAS</p>
          <p className="text-xl font-bold text-indigo-600">{product.roas.toFixed(2)}x</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Profit Margin</p>
          <p className={`text-xl font-bold ${product.profitMargin > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {product.profitMargin.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
        <p className="text-xs font-semibold text-blue-900 mb-1">AI Recommendation</p>
        <p className="text-sm font-bold text-blue-900 mb-2">{product.recommendation}</p>
        <p className="text-xs text-blue-700 leading-relaxed">{product.reason}</p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onViewDetails(product)}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-medium transition-colors text-sm flex items-center justify-center gap-2"
        >
          <Eye size={16} /> Details
        </button>
        <button
          onClick={() => onEdit(product)}
          className="px-3 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <Edit2 size={16} />
        </button>
        <button
          onClick={() => onDelete(product.id)}
          className="px-3 py-2 border border-red-300 hover:bg-red-50 rounded-lg transition-colors text-red-600"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};

interface DetailsPanelProps {
  product: Product;
  onClose: () => void;
}

const DetailsPanel: React.FC<DetailsPanelProps> = ({ product, onClose }) => {
  const tabs = ['Overview', 'Metrics', 'History', 'Analysis'];
  const [activeTab, setActiveTab] = useState('Overview');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
            <p className="text-gray-600 text-sm mt-1">Product Performance Analysis</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        <div className="flex gap-4 border-b border-gray-200 px-6 bg-gray-50">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-medium transition-colors ${
                activeTab === tab
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'Overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Daily Orders</p>
                  <p className="text-3xl font-bold text-gray-900">{product.dailyOrders}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Daily Revenue</p>
                  <p className="text-3xl font-bold text-gray-900">${product.dailyRevenue.toFixed(0)}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Ad Spend</p>
                  <p className="text-3xl font-bold text-red-600">${product.adSpend.toFixed(0)}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <p className="text-xs text-green-700 uppercase tracking-wide mb-1">Gross Profit</p>
                  <p className="text-3xl font-bold text-green-700">${product.grossProfit.toFixed(0)}</p>
                </div>
                <div className={`p-4 rounded-lg border ${product.netProfit > 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <p className={`text-xs uppercase tracking-wide mb-1 ${product.netProfit > 0 ? 'text-green-700' : 'text-red-700'}`}>Net Profit</p>
                  <p className={`text-3xl font-bold ${product.netProfit > 0 ? 'text-green-700' : 'text-red-700'}`}>
                    ${product.netProfit.toFixed(0)}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Profit Margin</p>
                  <p className={`text-3xl font-bold ${product.profitMargin > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {product.profitMargin.toFixed(1)}%
                  </p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-bold text-blue-900 mb-2">AI Recommendation</h3>
                <p className="text-2xl font-bold text-blue-900 mb-2">{product.recommendation}</p>
                <p className="text-blue-800">{product.reason}</p>
              </div>
            </div>
          )}

          {activeTab === 'Metrics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
                  <p className="text-sm text-indigo-700 font-medium mb-1">ROAS</p>
                  <p className="text-2xl font-bold text-indigo-900">{product.roas.toFixed(2)}x</p>
                  <p className="text-xs text-indigo-600 mt-1">Break-even: {product.breakEvenRoas.toFixed(2)}x</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <p className="text-sm text-purple-700 font-medium mb-1">Conversion Rate</p>
                  <p className="text-2xl font-bold text-purple-900">{product.conversionRate.toFixed(2)}%</p>
                </div>
                <div className="bg-pink-50 p-4 rounded-lg border border-pink-200">
                  <p className="text-sm text-pink-700 font-medium mb-1">CPA</p>
                  <p className="text-2xl font-bold text-pink-900">${product.cpa.toFixed(2)}</p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <p className="text-sm text-orange-700 font-medium mb-1">CPC</p>
                  <p className="text-2xl font-bold text-orange-900">${product.cpc.toFixed(2)}</p>
                </div>
                <div className="bg-cyan-50 p-4 rounded-lg border border-cyan-200">
                  <p className="text-sm text-cyan-700 font-medium mb-1">CTR</p>
                  <p className="text-2xl font-bold text-cyan-900">{product.ctr.toFixed(2)}%</p>
                </div>
                <div className="bg-teal-50 p-4 rounded-lg border border-teal-200">
                  <p className="text-sm text-teal-700 font-medium mb-1">CPM</p>
                  <p className="text-2xl font-bold text-teal-900">${product.cpm.toFixed(2)}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'History' && (
            <div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={product.historicalData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    interval={Math.floor(product.historicalData.length / 6)}
                  />
                  <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="revenue"
                    stroke="#4f46e5"
                    name="Revenue"
                    strokeWidth={2}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="roas"
                    stroke="#10b981"
                    name="ROAS"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {activeTab === 'Analysis' && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-bold text-gray-900 mb-2">Cost Breakdown</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Product Cost</span>
                    <span className="font-medium text-gray-900">${product.productCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-medium text-gray-900">${product.shippingCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Transaction Fee</span>
                    <span className="font-medium text-gray-900">${product.transactionFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Taxes</span>
                    <span className="font-medium text-gray-900">${product.taxes.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-2">
                    <span className="text-gray-900 font-semibold">Total Cost per Unit</span>
                    <span className="font-bold text-gray-900">
                      ${(product.productCost + product.shippingCost + product.transactionFee + product.taxes + product.customExpenses).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface FormModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Product) => void;
}

const FormModal: React.FC<FormModalProps> = ({ product, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState<Product>(
    product || {
      id: Math.random().toString(),
      name: '',
      productCost: 0,
      sellingPrice: 0,
      shippingCost: 0,
      transactionFee: 0,
      taxes: 0,
      customExpenses: 0,
      dailyRevenue: 0,
      dailyOrders: 0,
      adSpend: 0,
      conversionRate: 0,
      ctr: 0,
      cpc: 0,
      cpa: 0,
      cpm: 0,
      grossProfit: 0,
      netProfit: 0,
      profitMargin: 0,
      roas: 0,
      breakEvenRoas: 0,
      healthScore: 0,
      status: 'breakeven',
      recommendation: '',
      reason: '',
      lastUpdated: new Date().toISOString(),
      historicalData: [],
    }
  );

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: parseFloat(value) || value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const metrics = calculateMetrics(formData);
    const healthScore = generateHealthScore({ ...formData, ...metrics });
    const { recommendation, reason } = getAIRecommendation({ ...formData, ...metrics, healthScore });
    const status = getProductStatus({ ...formData, ...metrics });

    const updatedProduct = {
      ...formData,
      ...metrics,
      healthScore,
      recommendation,
      reason,
      status,
      lastUpdated: new Date().toISOString(),
    };

    onSave(updatedProduct);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Selling Price</label>
              <input
                type="number"
                name="sellingPrice"
                value={formData.sellingPrice}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Product Cost</label>
              <input
                type="number"
                name="productCost"
                value={formData.productCost}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Shipping Cost</label>
              <input
                type="number"
                name="shippingCost"
                value={formData.shippingCost}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Transaction Fee</label>
              <input
                type="number"
                name="transactionFee"
                value={formData.transactionFee}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Taxes</label>
              <input
                type="number"
                name="taxes"
                value={formData.taxes}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Daily Orders</label>
              <input
                type="number"
                name="dailyOrders"
                value={formData.dailyOrders}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Ad Spend</label>
              <input
                type="number"
                name="adSpend"
                value={formData.adSpend}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Conversion Rate %</label>
              <input
                type="number"
                name="conversionRate"
                value={formData.conversionRate}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">CTR %</label>
              <input
                type="number"
                name="ctr"
                value={formData.ctr}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">CPM</label>
              <input
                type="number"
                name="cpm"
                value={formData.cpm}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-lg transition-colors"
            >
              Save Product
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-3 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ChatBoxProps {
  products: Product[];
}

const ChatBox: React.FC<ChatBoxProps> = ({ products }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hi! I\'m your AI Campaign Manager. Ask me about your products, profitability, or recommendations. Try questions like: "Which product should I scale?" or "What\'s my most profitable campaign?"',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const generateAIResponse = (query: string): string => {
    const lowerQuery = query.toLowerCase();

    // Winning products
    if (lowerQuery.includes('scale')) {
      const winning = products.filter((p) => p.status === 'winning');
      if (winning.length === 0) return 'No winning products to scale yet.';
      return `I recommend scaling: ${winning.map((p) => p.name).join(', ')}. These have ROAS above 3x with solid profit margins.`;
    }

    // Losing money
    if (lowerQuery.includes('losing') || lowerQuery.includes('unprofitable')) {
      const losing = products.filter((p) => p.status === 'losing');
      if (losing.length === 0) return 'Great news! No losing products right now.';
      return `These products are losing money: ${losing.map((p) => `${p.name} (-$${Math.abs(p.netProfit).toFixed(0)}/day)`).join(', ')}. Consider pausing them.`;
    }

    // Most profitable
    if (lowerQuery.includes('profitable')) {
      const best = products.reduce((prev, current) => (prev.netProfit > current.netProfit ? prev : current));
      return `Your most profitable product is "${best.name}" with $${best.netProfit.toFixed(0)} net profit daily, ROAS of ${best.roas.toFixed(2)}x, and ${best.profitMargin.toFixed(1)}% margin.`;
    }

    // All recommendations
    if (lowerQuery.includes('recommend')) {
      return products.map((p) => `${p.name}: ${p.recommendation}`).join('\n');
    }

    // Best performing
    if (lowerQuery.includes('best')) {
      const best = products.reduce((prev, current) => (prev.roas > current.roas ? prev : current));
      return `Best performing product is "${best.name}" with ROAS of ${best.roas.toFixed(2)}x and ${best.dailyOrders} orders today.`;
    }

    return `I analyzed your ${products.length} products. The average ROAS is ${(products.reduce((sum, p) => sum + p.roas, 0) / products.length).toFixed(2)}x. Ask me about specific products or strategies!`;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: Math.random().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: ChatMessage = {
        id: Math.random().toString(),
        role: 'assistant',
        content: generateAIResponse(input),
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiResponse]);
      setIsLoading(false);
    }, 800);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col h-[500px]">
      <div className="flex items-center gap-2 p-4 border-b border-gray-200">
        <MessageSquare size={20} className="text-indigo-600" />
        <h3 className="font-bold text-gray-900">AI Campaign Manager</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none'
                  : 'bg-gray-100 text-gray-900 rounded-bl-none'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg rounded-bl-none">
              <p className="text-sm">Thinking...</p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="border-t border-gray-200 p-4 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your products..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};

interface ForecastPanelProps {
  products: Product[];
}

const ForecastPanel: React.FC<ForecastPanelProps> = ({ products }) => {
  const generateForecast = (): ForecastData[] => {
    const avgRevenue = products.reduce((sum, p) => sum + p.dailyRevenue, 0) / products.length;
    const avgAdSpend = products.reduce((sum, p) => sum + p.adSpend, 0) / products.length;
    const avgProfit = products.reduce((sum, p) => sum + p.netProfit, 0) / products.length;

    return [
      {
        period: 'Tomorrow',
        projectedRevenue: avgRevenue * 1.05,
        projectedProfit: avgProfit * 1.05,
        projectedAdSpend: avgAdSpend * 1.05,
      },
      {
        period: '7 Days',
        projectedRevenue: avgRevenue * 7 * 1.1,
        projectedProfit: avgProfit * 7 * 1.1,
        projectedAdSpend: avgAdSpend * 7 * 1.1,
      },
      {
        period: '30 Days',
        projectedRevenue: avgRevenue * 30 * 1.15,
        projectedProfit: avgProfit * 30 * 1.15,
        projectedAdSpend: avgAdSpend * 30 * 1.15,
      },
    ];
  };

  const forecast = generateForecast();

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
        <TrendingUp size={20} className="text-indigo-600" />
        Revenue Forecast
      </h3>

      <div className="space-y-4">
        {forecast.map((item) => (
          <div key={item.period} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <p className="text-sm font-semibold text-gray-600 mb-3">{item.period}</p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Revenue</p>
                <p className="text-lg font-bold text-indigo-600">${item.projectedRevenue.toFixed(0)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Ad Spend</p>
                <p className="text-lg font-bold text-red-600">${item.projectedAdSpend.toFixed(0)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Profit</p>
                <p className={`text-lg font-bold ${item.projectedProfit > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${item.projectedProfit.toFixed(0)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==================== MAIN APP ====================

const CampaignManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalRevenue = products.reduce((sum, p) => sum + p.dailyRevenue, 0);
  const totalAdSpend = products.reduce((sum, p) => sum + p.adSpend, 0);
  const totalProfit = products.reduce((sum, p) => sum + p.netProfit, 0);
  const overallRoas = totalAdSpend > 0 ? totalRevenue / totalAdSpend : 0;

  const winningProducts = products.filter((p) => p.status === 'winning');
  const breakEvenProducts = products.filter((p) => p.status === 'breakeven');
  const losingProducts = products.filter((p) => p.status === 'losing');

  const handleSaveProduct = (product: Product) => {
    if (editingProduct) {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
      setEditingProduct(null);
    } else {
      setProducts((prev) => [...prev, product]);
    }
    setIsFormOpen(false);
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailsOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dropshipping AI</h1>
              <p className="text-gray-600 text-sm mt-1">Campaign Manager & Profit Analyzer</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setIsFormOpen(true);
                }}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                <Plus size={18} /> Add Product
              </button>
              <button className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors">
                <RefreshCw size={18} /> Sync
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <DashboardHeader
          totalRevenue={totalRevenue}
          totalAdSpend={totalAdSpend}
          totalProfit={totalProfit}
          overallRoas={overallRoas}
        />

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          {['Dashboard', 'Analysis', 'Forecasting', 'Reports', 'Settings'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'Dashboard' && (
          <div className="space-y-8">
            {/* Product Status Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-gray-900">Winning Products</h3>
                  <CheckCircle className="text-green-600" size={20} />
                </div>
                <p className="text-4xl font-bold text-green-600">{winningProducts.length}</p>
                <p className="text-sm text-gray-600 mt-2">
                  ${winningProducts.reduce((sum, p) => sum + p.netProfit, 0).toFixed(0)} daily profit
                </p>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-gray-900">Break-even</h3>
                  <AlertTriangle className="text-yellow-600" size={20} />
                </div>
                <p className="text-4xl font-bold text-yellow-600">{breakEvenProducts.length}</p>
                <p className="text-sm text-gray-600 mt-2">Needs optimization</p>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-gray-900">Losing Products</h3>
                  <AlertCircle className="text-red-600" size={20} />
                </div>
                <p className="text-4xl font-bold text-red-600">{losingProducts.length}</p>
                <p className="text-sm text-gray-600 mt-2">
                  ${Math.abs(losingProducts.reduce((sum, p) => sum + p.netProfit, 0)).toFixed(0)} daily loss
                </p>
              </div>
            </div>

            {/* Search and Filter */}
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <button className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors">
                <Filter size={18} /> Filter
              </button>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onEdit={handleEditProduct}
                  onDelete={handleDeleteProduct}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChatBox products={products} />
              <ForecastPanel products={products} />
            </div>
          </div>
        )}

        {activeTab === 'Analysis' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-900">Performance Analysis</h2>

            {/* ROAS Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">ROAS Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={products}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="roas" fill="#4f46e5" name="ROAS" />
                    <Bar dataKey="breakEvenRoas" fill="#ef4444" name="Break-even ROAS" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Profit Margin by Product</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={products}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="profitMargin" fill="#10b981" name="Profit Margin %" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">CPA vs Conversion Rate</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      dataKey="conversionRate"
                      label={{ value: 'Conversion Rate %', position: 'bottom', offset: 10 }}
                    />
                    <YAxis
                      type="number"
                      dataKey="cpa"
                      label={{ value: 'CPA ($)', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter
                      name="Products"
                      data={products}
                      fill="#4f46e5"
                      onClick={(data) => {
                        const product = products.find((p) => p.cpa === data.cpa);
                        if (product) handleViewDetails(product);
                      }}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Revenue vs Ad Spend</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={products}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="dailyRevenue" fill="#4f46e5" name="Revenue" />
                    <Bar yAxisId="right" dataKey="adSpend" fill="#ef4444" name="Ad Spend" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Forecasting' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-900">Revenue Forecasting</h2>
            <ForecastPanel products={products} />

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">AI Profit Calculator</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Product Cost</label>
                  <input type="number" placeholder="$25.00" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Selling Price</label>
                  <input type="number" placeholder="$79.99" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Expected Conversion Rate %</label>
                  <input type="number" placeholder="2.5" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Expected CPA</label>
                  <input type="number" placeholder="$8.50" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
              </div>
              <button className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                Calculate Profitability
              </button>
            </div>
          </div>
        )}

        {activeTab === 'Reports' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-900">Reports</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['Daily', 'Weekly', 'Monthly'].map((period) => (
                <div key={period} className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">{period} Report</h3>
                  <p className="text-gray-600 mb-4">
                    Get detailed {period.toLowerCase()} performance metrics
                  </p>
                  <div className="space-y-2">
                    <button className="w-full flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors">
                      <Download size={16} /> Export PDF
                    </button>
                    <button className="w-full flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors">
                      <Download size={16} /> Export Excel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Settings' && (
          <div className="max-w-2xl space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Facebook Ads Integration</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div>
                    <p className="font-medium text-gray-900">Primary Ad Account</p>
                    <p className="text-sm text-gray-600">ID: 123456789</p>
                  </div>
                  <CheckCircle className="text-green-600" size={24} />
                </div>
                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                  Add Another Account
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Sync Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="mr-3" />
                    <span className="font-medium text-gray-700">Auto-sync every hour</span>
                  </label>
                </div>
                <div>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="mr-3" />
                    <span className="font-medium text-gray-700">Enable notifications</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {isDetailsOpen && selectedProduct && (
        <DetailsPanel product={selectedProduct} onClose={() => setIsDetailsOpen(false)} />
      )}
      <FormModal
        product={editingProduct}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
      />
    </div>
  );
};

export default CampaignManager;
