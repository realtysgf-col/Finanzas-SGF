import React, { useMemo } from 'react';
import { Investment, PortfolioStats } from '../types';
import { TrendingUp, TrendingDown, Wallet, PieChart, ShieldAlert, ChevronRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RePieChart, Pie, Cell } from 'recharts';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface DashboardProps {
  investments: Investment[];
  onNavigate: (tab: any) => void;
  isDarkMode?: boolean;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];

export default function Dashboard({ investments, onNavigate, isDarkMode }: DashboardProps) {
  const stats = useMemo(() => {
    const totalInvested = investments.reduce((acc, inv) => acc + inv.capital, 0);
    const currentPortfolioValue = investments.reduce((acc, inv) => acc + (inv.currentValue || inv.capital), 0);
    const totalGainLoss = currentPortfolioValue - totalInvested;
    const overallROI = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;
    
    const riskMap = { 'bajo': 20, 'medio': 50, 'alto': 90 };
    const averageRiskScore = investments.length > 0 
      ? investments.reduce((acc, inv) => acc + riskMap[inv.riskLevel], 0) / investments.length 
      : 0;

    return { totalInvested, currentPortfolioValue, totalGainLoss, overallROI, averageRiskScore };
  }, [investments]);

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
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">${value.toLocaleString()}</h3>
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
        <button 
          onClick={() => onNavigate('add')}
          className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 dark:shadow-none"
        >
          <PlusCircle className="w-5 h-5" />
          Nueva Inversión
        </button>
      </header>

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
                  <p className="font-bold text-slate-900 dark:text-white">${inv.capital.toLocaleString()}</p>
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
    </div>
  );
}

function PlusCircle(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8" />
      <path d="M8 12h8" />
    </svg>
  );
}
