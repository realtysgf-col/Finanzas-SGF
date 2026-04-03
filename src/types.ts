export type AssetType = 'Acciones' | 'Criptomonedas' | 'Bienes raíces' | 'Fondos de inversión' | 'Negocios' | 'Otros';
export type RiskLevel = 'bajo' | 'medio' | 'alto';
export type InvestmentStatus = 'activa' | 'finalizada';
export type DurationUnit = 'días' | 'meses';
export type Currency = 'COP' | 'USD' | 'EUR';

export interface Investment {
  id?: string;
  userId: string;
  name: string;
  type: AssetType;
  capital: number;
  currency: Currency;
  exchangeRate?: number; // TRM at the time of investment
  currentValue?: number;
  startDate: string;
  duration?: number;
  durationUnit?: DurationUnit;
  monthlyInterest?: number;
  expectedROI?: number; // Keep for compatibility or rename to totalROI
  actualROI?: number;
  riskLevel: RiskLevel;
  status: InvestmentStatus;
  notes?: string;
  createdAt: any; // Firestore Timestamp
}

export type LeverageSource = 'banco' | 'terceros' | 'otro';

export interface LeverageInfo {
  isLeveraged: boolean;
  source?: LeverageSource;
  sourceName?: string;
  installmentValue?: number;
  paymentDate?: string;
  durationMonths?: number;
  monthlyInterestRate?: number;
  totalAmountPaid?: number;
  annualInterestRate?: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  currency?: string;
  initialBalance?: number;
  leverageInfo?: LeverageInfo;
}

export interface PortfolioStats {
  totalInvested: number;
  currentPortfolioValue: number;
  totalGainLoss: number;
  overallROI: number;
  averageRiskScore: number;
}

export interface MonthlyReport {
  month: string;
  investedThisMonth: number;
  performance: number;
  percentageVariation: number;
  bestPerformer: string;
  worstPerformer: string;
  aiSummary: string;
}

export interface AIRecommendation {
  type: 'diversification' | 'concentration' | 'reinvestment' | 'risk' | 'optimization';
  title: string;
  description: string;
  actionable: string;
}
