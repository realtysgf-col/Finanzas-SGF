import React, { useMemo, useState } from 'react';
import { Investment, PortfolioStats, UserProfile } from '../types';
import { TrendingUp, TrendingDown, Wallet, PieChart, ShieldAlert, ChevronRight, Settings, Landmark, Users, MoreHorizontal, PlusCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RePieChart, Pie, Cell } from 'recharts';
import { motion } from 'motion/react';
import { cn, formatCurrency } from '../lib/utils';
import InitialBalanceSettings from './InitialBalanceSettings';

interface DashboardProps {
  investments: Investment[];
  onNavigate: (tab: any) => void;
  isDarkMode?: boolean;
  userProfile: UserProfile | null;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];

export default function Dashboard({ investments, onNavigate, isDarkMode, userProfile }: DashboardProps) {
  const [showSettings, setShowSettings] = useState(false);

  const preferredCurrency = userProfile?.currency || 'COP';

  const stats = useMemo(() => {
    // Convert all investments to preferred currency for totals
    // For now, we'll assume the preferred currency is the base for comparison
    // If an investment is in a different currency, we use its exchangeRate to get COP value
    // and then convert to preferred currency if preferred is not COP.
    // This is a simplification.
    
    const totalInvested = investments.reduce((acc, inv) => {
      let value = inv.capital;
      if (inv.currency !== preferredCurrency) {
        // Convert to COP first
        const valueInCOP = inv.capital * (inv.exchangeRate || 1);
        // If preferred is not COP, we'd need a current rate. 
        // For now, let's just use the investment's rate as a proxy or assume COP base.
        if (preferredCurrency === 'COP') {
          value = valueInCOP;
        } else {
          // This part is tricky without a global rate. 
          // Let's just use the investment's value if it's the same currency, 
          // otherwise convert to COP and then to preferred using a default rate or the investment's rate.
          value = valueInCOP / (inv.exchangeRate || 1); // This just returns inv.capital
        }
      }
      return acc + value;
    }, 0);

    const currentPortfolioValue = investments.reduce((acc, inv) => {
      let value = inv.currentValue || inv.capital;
      if (inv.currency !== preferredCurrency) {
        const valueInCOP = (inv.currentValue || inv.capital) * (inv.exchangeRate || 1);
        if (preferredCurrency === 'COP') {
          value = valueInCOP;
        } else {
          value = valueInCOP / (inv.exchangeRate || 1);
        }
      }
      return acc + value;
    }, 0);

    const totalGainLoss = currentPortfolioValue - totalInvested;
    const overallROI = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;
    
    const riskMap = { 'bajo': 20, 'medio': 50, 'alto': 90 };
    const averageRiskScore = investments.length > 0 
      ? investments.reduce((acc, inv) => acc + riskMap[inv.riskLevel], 0) / investments.length 
      : 0;

    return { totalInvested, currentPortfolioValue, totalGainLoss, overallROI, averageRiskScore };
  }, [investments, preferredCurrency]);

  const distributionData = useMemo(() => {
    const types: Record<string, number> = {};
    investments.forEach(inv => {
      types[inv.type] = (types[inv.type] || 0) + (inv.currentValue || inv.capital);
    });
    return Object.entries(types).map(([name, value]) => ({ name, value }));
  }, [investments]);

  const evolutionData = useMemo(() => {
    // Mock evolution data based on current investments
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
    return months.map((month, i) => ({
      name: month,
      value: stats.totalInvested * (0.8 + (i * 0.05)) + (Math.random() * 500)
    }));
  }, [stats.totalInvested]);

  const StatCard = ({ title, value, icon: Icon, trend, color }: any) => (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between transition-colors"
    >
      <div className="flex justify-between items-start mb-4">
        <div className={cn("p-3 rounded-2xl", color)}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trend !== undefined && (
          <div className={cn(
            "flex items-center gap-1 text-sm font-bold px-2 py-1 rounded-lg",
            trend >= 0 ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400"
          )}>
            {trend >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {Math.abs(trend).toFixed(1)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(value, preferredCurrency)}</h3>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400">Resumen general de tu portafolio de inversiones.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowSettings(true)}
            className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            title="Configurar Balance Inicial"
          >
            <Settings className="w-6 h-6" />
          </button>
          <button 
            onClick={() => onNavigate('add')}
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 dark:shadow-none"
          >
            <PlusCircle className="w-5 h-5" />
            Nueva Inversión
          </button>
        </div>
      </header>

      {/* Initial Balance & Leverage Info */}
      {userProfile?.initialBalance !== undefined && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div className="lg:col-span-2 bg-gradient-to-r from-slate-900 to-slate-800 dark:from-slate-900 dark:to-slate-950 p-8 rounded-3xl text-white flex flex-col md:flex-row items-center justify-between gap-8 border border-slate-800">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center border border-blue-500/30">
                <Wallet className="w-8 h-8 text-blue-400" />
              </div>
              <div>
                <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-1">Balance Inicial</p>
                <h3 className="text-4xl font-bold">{formatCurrency(userProfile.initialBalance, preferredCurrency)}</h3>
                <p className="text-slate-500 text-xs mt-1">Capital total destinado a diversificación</p>
              </div>
            </div>
            <div className="h-full w-px bg-slate-700 hidden md:block" />
            <div className="flex-1 w-full md:w-auto">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">Capital Utilizado</span>
                <span className="font-bold">{userProfile.initialBalance > 0 ? ((stats.totalInvested / userProfile.initialBalance) * 100).toFixed(1) : 0}%</span>
              </div>
              <div className="w-full bg-slate-700 h-3 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-500 h-full transition-all duration-1000" 
                  style={{ width: `${userProfile.initialBalance > 0 ? Math.min((stats.totalInvested / userProfile.initialBalance) * 100, 100) : 0}%` }} 
                />
              </div>
              <p className="text-slate-500 text-[10px] mt-2 text-right">
                Restante: {formatCurrency(userProfile.initialBalance - stats.totalInvested, preferredCurrency)}
              </p>
            </div>
          </div>

          {userProfile.leverageInfo?.isLeveraged ? (
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
                  <Landmark className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Apalancamiento</h4>
                  <p className="text-xs text-slate-500">{userProfile.leverageInfo.sourceName}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">Cuota Mensual</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(userProfile.leverageInfo.installmentValue || 0, preferredCurrency)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">Interés Mensual</span>
                  <span className="font-bold text-blue-600">{userProfile.leverageInfo.monthlyInterestRate}%</span>
                </div>
                <div className="pt-4 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-400 uppercase">Total a Pagar</span>
                  <span className="text-lg font-bold text-slate-900 dark:text-white">{formatCurrency(userProfile.leverageInfo.totalAmountPaid || 0, preferredCurrency)}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-8 rounded-3xl border border-emerald-100 dark:border-emerald-900/30 flex flex-col justify-center items-center text-center">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-2xl flex items-center justify-center mb-4">
                <ShieldAlert className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h4 className="font-bold text-emerald-900 dark:text-emerald-300">Capital Propio</h4>
              <p className="text-xs text-emerald-700 dark:text-emerald-500 mt-1">Tu portafolio no tiene deudas activas.</p>
            </div>
          )}
        </motion.div>
      )}

      {/* Key Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Capital Invertido" value={stats.totalInvested} icon={Wallet} color="bg-blue-600" />
        <StatCard title="Valor Actual" value={stats.currentPortfolioValue} icon={TrendingUp} color="bg-emerald-600" trend={stats.overallROI} />
        <StatCard title="Ganancia/Pérdida" value={stats.totalGainLoss} icon={TrendingUp} color="bg-indigo-600" />
        <StatCard title="Riesgo Promedio" value={stats.averageRiskScore.toFixed(0)} icon={ShieldAlert} color="bg-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Evolution Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Evolución del Capital</h3>
            <select className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white">
              <option>Últimos 6 meses</option>
              <option>Último año</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={evolutionData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#1e293b" : "#f1f5f9"} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: isDarkMode ? '#64748b' : '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: isDarkMode ? '#64748b' : '#94a3b8', fontSize: 12}} tickFormatter={(v) => `$${v}`} />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                    color: isDarkMode ? '#f8fafc' : '#0f172a'
                  }}
                  itemStyle={{ color: isDarkMode ? '#f8fafc' : '#0f172a' }}
                  formatter={(value: any) => [`$${value.toLocaleString()}`, 'Valor']}
                />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution Chart */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col transition-colors">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-8">Distribución por Activo</h3>
          <div className="h-[250px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                    color: isDarkMode ? '#f8fafc' : '#0f172a'
                  }}
                />
              </RePieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-6">
            {distributionData.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-sm text-slate-600 dark:text-slate-400 font-medium">{item.name}</span>
                </div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {((item.value / stats.currentPortfolioValue) * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity / Recommendations Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Inversiones Recientes</h3>
            <button onClick={() => onNavigate('investments')} className="text-blue-600 dark:text-blue-400 text-sm font-bold flex items-center gap-1">
              Ver todas <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-4">
            {investments.slice(0, 3).map((inv) => (
              <div key={inv.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center shadow-sm">
                    <PieChart className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{inv.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{inv.type} • {inv.status}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900 dark:text-white">{formatCurrency(inv.capital, inv.currency)}</p>
                  <p className={cn("text-xs font-bold", (inv.actualROI || 0) >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
                    {(inv.actualROI || 0) >= 0 ? '+' : ''}{inv.actualROI || 0}%
                  </p>
                </div>
              </div>
            ))}
            {investments.length === 0 && (
              <p className="text-center text-slate-500 dark:text-slate-400 py-8">No hay inversiones registradas.</p>
            )}
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl shadow-xl shadow-blue-100 dark:shadow-none text-white flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Análisis de Riesgo con IA</h3>
            <p className="text-blue-100 mb-8">Obtén recomendaciones personalizadas basadas en tu perfil de riesgo y diversificación actual.</p>
          </div>
          <button 
            onClick={() => onNavigate('ai')}
            className="bg-white text-blue-600 py-4 rounded-2xl font-bold hover:bg-blue-50 transition-all active:scale-95"
          >
            Ver Recomendaciones
          </button>
        </div>
      </div>

      {showSettings && userProfile && (
        <InitialBalanceSettings 
          userProfile={userProfile} 
          onClose={() => setShowSettings(false)} 
        />
      )}
    </div>
  );
}
