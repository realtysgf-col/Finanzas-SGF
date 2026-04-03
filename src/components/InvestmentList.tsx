import React, { useState } from 'react';
import { db } from '../firebase';
import { deleteDoc, doc } from 'firebase/firestore';
import { Investment } from '../types';
import { Edit2, Trash2, Calendar, TrendingUp, Shield, MoreVertical, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatCurrency } from '../lib/utils';
import InvestmentForm from './InvestmentForm';

interface InvestmentListProps {
  investments: Investment[];
}

export default function InvestmentList({ investments }: InvestmentListProps) {
  const [editingInvestment, setEditingInvestment] = useState<Investment | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('Todos');

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta inversión?')) {
      try {
        await deleteDoc(doc(db, 'investments', id));
      } catch (err) {
        console.error("Error deleting investment:", err);
      }
    }
  };

  const filteredInvestments = investments.filter(inv => {
    const matchesSearch = inv.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'Todos' || inv.type === filterType;
    return matchesSearch && matchesFilter;
  });

  if (editingInvestment) {
    return <InvestmentForm initialData={editingInvestment} onComplete={() => setEditingInvestment(null)} />;
  }

  const assetTypes = ['Todos', ...Array.from(new Set(investments.map(i => i.type)))];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Mis Inversiones</h1>
          <p className="text-slate-500 dark:text-slate-400">Gestiona y analiza cada uno de tus activos.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
            <input 
              type="text" 
              placeholder="Buscar inversión..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all w-full sm:w-64 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all appearance-none w-full sm:w-48 text-slate-900 dark:text-white"
            >
              {assetTypes.map(type => <option key={type} value={type} className="bg-white dark:bg-slate-900">{type}</option>)}
            </select>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredInvestments.map((inv) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={inv.id}
              className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-md transition-all group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className={cn(
                  "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                  inv.status === 'activa' ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                )}>
                  {inv.status}
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => setEditingInvestment(inv)}
                    className="p-2 text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-all"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(inv.id!)}
                    className="p-2 text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{inv.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{inv.type}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                  <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 mb-1">Invertido</p>
                  <p className="font-bold text-slate-900 dark:text-white">{formatCurrency(inv.capital, inv.currency)}</p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                  <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 mb-1">ROI Actual</p>
                  <p className={cn("font-bold", (inv.actualROI || 0) >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
                    {(inv.actualROI || 0) >= 0 ? '+' : ''}{inv.actualROI || 0}%
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-50 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Calendar className="w-4 h-4" />
                  Desde: {new Date(inv.startDate).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Shield className={cn(
                    "w-4 h-4",
                    inv.riskLevel === 'bajo' ? "text-emerald-500" : inv.riskLevel === 'medio' ? "text-amber-500" : "text-rose-500"
                  )} />
                  Riesgo: <span className="capitalize">{inv.riskLevel}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredInvestments.length === 0 && (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 transition-colors">
          <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-slate-300 dark:text-slate-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No se encontraron inversiones</h3>
          <p className="text-slate-500 dark:text-slate-400">Intenta ajustar tus filtros o agrega una nueva inversión.</p>
        </div>
      )}
    </div>
  );
}
