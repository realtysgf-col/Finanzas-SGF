export type AssetType = 'Acciones' | 'Criptomonedas' | 'Bienes raíces' | 'Fondos de inversión' | 'Negocios' | 'Otros';
export type RiskLevel = 'bajo' | 'medio' | 'alto';
export type InvestmentStatus = 'activa' | 'finalizada';

export interface Investment {
  id?: string;
  userId: string;
  name: string;
  type: AssetType;
  capital: number;
  currentValue?: number;
  startDate: string;
  expectedROI?: number;
  actualROI?: number;
  riskLevel: RiskLevel;
  status: InvestmentStatus;
  notes?: string;
  createdAt: any; // Firestore Timestamp
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  currency?: string;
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
