import React, { useState, useEffect, useMemo } from 'react';
import { Investment, AIRecommendation, PortfolioStats } from '../types';
import { getPortfolioAnalysis } from '../services/geminiService';
import { Sparkles, Loader2, AlertCircle, CheckCircle2, TrendingUp, ShieldAlert, PieChart, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';

interface AIRecommendationsProps {
  investments: Investment[];
}

export default function AIRecommendations({ investments }: AIRecommendationsProps) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<{ recommendations: AIRecommendation[], summary: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const fetchAnalysis = async () => {
    if (investments.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const result = await getPortfolioAnalysis(investments, stats);
      setAnalysis(result);
    } catch (err) {
      console.error("AI Analysis Error:", err);
      setError("No se pudo completar el análisis de IA. Por favor, intente de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, [investments.length]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'diversification': return <PieChart className="w-6 h-6 text-blue-600" />;
      case 'concentration': return <AlertCircle className="w-6 h-6 text-amber-600" />;
      case 'reinvestment': return <TrendingUp className="w-6 h-6 text-emerald-600" />;
      case 'risk': return <ShieldAlert className="w-6 h-6 text-rose-600" />;
      case 'optimization': return <Sparkles className="w-6 h-6 text-indigo-600" />;
      default: return <Sparkles className="w-6 h-6 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Análisis Estratégico IA</h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400">Recomendaciones personalizadas basadas en tu portafolio actual.</p>
        </div>
        <button 
          onClick={fetchAnalysis}
          disabled={loading || investments.length === 0}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
          Actualizar Análisis
        </button>
      </header>

      {investments.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 text-center transition-colors">
          <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <PieChart className="w-10 h-10 text-blue-200 dark:text-blue-800" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Sin datos para analizar</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">Agrega tu primera inversión para que la IA pueda generar recomendaciones estratégicas personalizadas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Summary Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Resumen Ejecutivo</h3>
              <div className="prose dark:prose-invert prose-slate max-w-none">
                {loading ? (
                  <div className="space-y-4">
                    <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-full animate-pulse"></div>
                    <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-5/6 animate-pulse"></div>
                    <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-4/6 animate-pulse"></div>
                  </div>
                ) : (
                  <div className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    <ReactMarkdown>{analysis?.summary || ""}</ReactMarkdown>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-blue-600 p-8 rounded-3xl shadow-xl shadow-blue-100 dark:shadow-none text-white">
              <h4 className="text-lg font-bold mb-2">Score de Salud</h4>
              <div className="flex items-end gap-2 mb-4">
                <span className="text-5xl font-bold">85</span>
                <span className="text-blue-200 text-xl font-medium mb-1">/100</span>
              </div>
              <div className="w-full bg-blue-500/50 h-3 rounded-full overflow-hidden mb-4">
                <div className="bg-white h-full w-[85%]" />
              </div>
              <p className="text-sm text-blue-100">Tu portafolio está bien diversificado, pero hay oportunidades de optimización en el sector cripto.</p>
            </div>
          </div>

          {/* Recommendations List */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Recomendaciones Accionables</h3>
            <div className="grid grid-cols-1 gap-6">
              {loading ? (
                [1, 2, 3].map(i => (
                  <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 animate-pulse flex gap-6">
                    <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-2xl shrink-0"></div>
                    <div className="flex-1 space-y-3">
                      <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded w-1/3"></div>
                      <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-full"></div>
                      <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-2/3"></div>
                    </div>
                  </div>
                ))
              ) : (
                analysis?.recommendations.map((rec, index) => (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    key={index}
                    className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-6 hover:shadow-md transition-all"
                  >
                    <div className={cn(
                      "w-16 h-16 rounded-2xl flex items-center justify-center shrink-0",
                      rec.type === 'diversification' ? "bg-blue-50 dark:bg-blue-900/30" : 
                      rec.type === 'concentration' ? "bg-amber-50 dark:bg-amber-900/30" : 
                      rec.type === 'reinvestment' ? "bg-emerald-50 dark:bg-emerald-900/30" : 
                      rec.type === 'risk' ? "bg-rose-50 dark:bg-rose-900/30" : "bg-indigo-50 dark:bg-indigo-900/30"
                    )}>
                      {getIcon(rec.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-xl font-bold text-slate-900 dark:text-white">{rec.title}</h4>
                        <span className={cn(
                          "px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                          rec.type === 'diversification' ? "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400" : 
                          rec.type === 'concentration' ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400" : 
                          rec.type === 'reinvestment' ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400" : 
                          rec.type === 'risk' ? "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400" : "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400"
                        )}>
                          {rec.type}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">{rec.description}</p>
                      <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <p className="text-sm font-bold text-slate-900 dark:text-white">Acción: <span className="font-medium text-slate-600 dark:text-slate-400">{rec.actionable}</span></p>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
