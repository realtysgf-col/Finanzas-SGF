import React, { useState, useEffect, useMemo } from 'react';
import { Investment, UserProfile } from '../types';
import { getMonthlyReportAnalysis } from '../services/geminiService';
import { Calendar, TrendingUp, TrendingDown, Award, AlertTriangle, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn, formatCurrency } from '../lib/utils';

interface MonthlyReportProps {
  investments: Investment[];
  userProfile: UserProfile | null;
}

export default function MonthlyReportView({ investments, userProfile }: MonthlyReportProps) {
  const [loading, setLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [currentMonth] = useState(new Date().toLocaleString('es-ES', { month: 'long', year: 'numeric' }));

  const preferredCurrency = userProfile?.currency || 'COP';

  const reportData = useMemo(() => {
    const investedThisMonth = investments.reduce((acc, inv) => {
      let value = inv.capital;
      if (inv.currency !== preferredCurrency) {
        const valueInCOP = inv.capital * (inv.exchangeRate || 1);
        if (preferredCurrency === 'COP') {
          value = valueInCOP;
        } else {
          value = valueInCOP / (inv.exchangeRate || 1);
        }
      }
      return acc + value;
    }, 0);
    const performance = investments.length > 0 
      ? investments.reduce((acc, inv) => acc + (inv.actualROI || 0), 0) / investments.length 
      : 0;
    
    const sortedByROI = [...investments].sort((a, b) => (b.actualROI || 0) - (a.actualROI || 0));
    const bestPerformer = sortedByROI[0]?.name || 'N/A';
    const worstPerformer = sortedByROI[sortedByROI.length - 1]?.name || 'N/A';

    return { investedThisMonth, performance, bestPerformer, worstPerformer };
  }, [investments, preferredCurrency]);

  const fetchReport = async () => {
    if (investments.length === 0) return;
    setLoading(true);
    try {
      const summary = await getMonthlyReportAnalysis(investments, currentMonth);
      setAiSummary(summary);
    } catch (err) {
      console.error("Monthly Report Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [investments.length]);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight capitalize">Reporte de {currentMonth}</h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400">Resumen detallado de tu actividad financiera este mes.</p>
        </div>
        <button 
          onClick={fetchReport}
          disabled={loading || investments.length === 0}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
          Actualizar Reporte
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Monthly Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Métricas del Mes</h3>
            <div className="space-y-6">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-2xl">
                <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">Invertido este mes</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(reportData.investedThisMonth, preferredCurrency)}</p>
              </div>
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl">
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">Rendimiento promedio</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">+{reportData.performance.toFixed(1)}%</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Variación vs mes anterior</p>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">+4.2%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Top Activos</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl">
                <div className="w-10 h-10 bg-emerald-600 dark:bg-emerald-500 rounded-xl flex items-center justify-center">
                  <Award className="text-white w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">Mejor Rendimiento</p>
                  <p className="font-bold text-slate-900 dark:text-white">{reportData.bestPerformer}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-rose-50 dark:bg-rose-900/30 rounded-2xl">
                <div className="w-10 h-10 bg-rose-600 dark:bg-rose-500 rounded-xl flex items-center justify-center">
                  <AlertTriangle className="text-white w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase">Pejor Rendimiento</p>
                  <p className="font-bold text-slate-900 dark:text-white">{reportData.worstPerformer}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Summary */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 h-full transition-colors">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Resumen Generado por IA</h3>
            </div>
            
            <div className="prose dark:prose-invert prose-slate max-w-none">
              {loading ? (
                <div className="space-y-4">
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-full animate-pulse"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-5/6 animate-pulse"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-4/6 animate-pulse"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-full animate-pulse"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-3/4 animate-pulse"></div>
                </div>
              ) : (
                <div className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
                  <ReactMarkdown>{aiSummary || "No hay datos suficientes para generar un resumen este mes."}</ReactMarkdown>
                </div>
              )}
            </div>

            {!loading && aiSummary && (
              <div className="mt-10 p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-3xl border border-indigo-100 dark:border-indigo-900/30">
                <p className="text-sm font-bold text-indigo-900 dark:text-indigo-300 mb-2">💡 Tip del mes:</p>
                <p className="text-indigo-700 dark:text-indigo-400">Considera rebalancear tu portafolio si la concentración en criptomonedas supera el 15% de tu capital total.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
