import React, { useState } from 'react';
import { auth, db } from '../firebase';
import { collection, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { Investment, AssetType, RiskLevel, InvestmentStatus, DurationUnit, Currency } from '../types';
import { X, Save, Plus, AlertCircle, Calendar, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { cn, formatNumberWithDots, parseNumberFromDots } from '../lib/utils';

interface InvestmentFormProps {
  onComplete: () => void;
  initialData?: Investment;
}

const ASSET_TYPES: AssetType[] = ['Acciones', 'Criptomonedas', 'Bienes raíces', 'Fondos de inversión', 'Negocios', 'Otros'];
const RISK_LEVELS: RiskLevel[] = ['bajo', 'medio', 'alto'];
const CURRENCIES: Currency[] = ['COP', 'USD', 'EUR'];

export default function InvestmentForm({ onComplete, initialData }: InvestmentFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Investment>>(initialData || {
    name: '',
    type: 'Acciones',
    capital: 0,
    currency: 'COP',
    exchangeRate: 1,
    currentValue: 0,
    startDate: new Date().toISOString().split('T')[0],
    duration: 1,
    durationUnit: 'meses',
    monthlyInterest: 0,
    expectedROI: 0,
    actualROI: 0,
    riskLevel: 'medio',
    status: 'activa',
    notes: ''
  });

  React.useEffect(() => {
    if (formData.monthlyInterest !== undefined && formData.duration !== undefined) {
      const duration = Number(formData.duration);
      const monthlyInterest = Number(formData.monthlyInterest);
      let totalROI = 0;
      if (formData.durationUnit === 'meses') {
        totalROI = monthlyInterest * duration;
      } else {
        totalROI = (monthlyInterest / 30) * duration;
      }
      setFormData(prev => ({ ...prev, expectedROI: Number(totalROI.toFixed(2)) }));
    }
  }, [formData.monthlyInterest, formData.duration, formData.durationUnit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    setError(null);

    try {
      const data = {
        ...formData,
        userId: auth.currentUser.uid,
        capital: Number(formData.capital),
        currentValue: Number(formData.currentValue || formData.capital),
        expectedROI: Number(formData.expectedROI),
        actualROI: Number(formData.actualROI),
        createdAt: initialData ? initialData.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      if (initialData?.id) {
        await updateDoc(doc(db, 'investments', initialData.id), data);
      } else {
        await addDoc(collection(db, 'investments'), data);
      }
      onComplete();
    } catch (err) {
      console.error("Error saving investment:", err);
      setError("Error al guardar la inversión. Por favor, intente de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{initialData ? 'Editar Inversión' : 'Nueva Inversión'}</h2>
        <button onClick={onComplete} className="p-2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-all">
          <X className="w-6 h-6" />
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center gap-3 text-sm font-medium">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Nombre de la Inversión</label>
            <input 
              required
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              placeholder="Ej: Apple Stock, Bitcoin, Local Comercial"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Tipo de Activo</label>
            <select 
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as AssetType })}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
            >
              {ASSET_TYPES.map(type => <option key={type} value={type} className="bg-white dark:bg-slate-900">{type}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Moneda</label>
            <div className="flex gap-2">
              {CURRENCIES.map(curr => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setFormData({ ...formData, currency: curr, exchangeRate: curr === 'COP' ? 1 : formData.exchangeRate })}
                  className={cn(
                    "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
                    formData.currency === curr 
                      ? "bg-blue-600 text-white shadow-md shadow-blue-100 dark:shadow-none"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                  )}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>

          {formData.currency !== 'COP' && (
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                TRM del Día ($)
                <Globe className="w-4 h-4 text-slate-400" />
              </label>
              <input 
                required
                type="text" 
                value={formatNumberWithDots(formData.exchangeRate || '')}
                onChange={(e) => setFormData({ ...formData, exchangeRate: parseNumberFromDots(e.target.value) })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
                placeholder="Ej: 4.000"
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Capital Invertido ({formData.currency})</label>
            <input 
              required
              type="text" 
              value={formatNumberWithDots(formData.capital || '')}
              onChange={(e) => setFormData({ ...formData, capital: parseNumberFromDots(e.target.value) })}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
              placeholder="0"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Valor Actual ({formData.currency})</label>
            <input 
              type="text" 
              value={formatNumberWithDots(formData.currentValue || '')}
              onChange={(e) => setFormData({ ...formData, currentValue: parseNumberFromDots(e.target.value) })}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
              placeholder="0"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Fecha de Inversión</label>
            <input 
              required
              type="date" 
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Duración de la Inversión</label>
            <div className="flex gap-2">
              <input 
                required
                type="number" 
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
                min="1"
              />
              <select 
                value={formData.durationUnit}
                onChange={(e) => setFormData({ ...formData, durationUnit: e.target.value as DurationUnit })}
                className="w-32 px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
              >
                <option value="días">Días</option>
                <option value="meses">Meses</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Interés Mensual (%)</label>
            <input 
              type="number" 
              step="0.01"
              value={formData.monthlyInterest}
              onChange={(e) => setFormData({ ...formData, monthlyInterest: Number(e.target.value) })}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">ROI Real Esperado (%)</label>
            <input 
              type="number" 
              readOnly
              value={formData.expectedROI}
              className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800/50 border-none rounded-xl text-slate-500 dark:text-slate-400 cursor-not-allowed"
            />
            <p className="text-[10px] text-slate-400">Calculado automáticamente al finalizar la inversión.</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Nivel de Riesgo</label>
            <div className="flex gap-2">
              {RISK_LEVELS.map(level => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFormData({ ...formData, riskLevel: level })}
                  className={cn(
                    "flex-1 py-3 rounded-xl text-sm font-bold capitalize transition-all",
                    formData.riskLevel === level 
                      ? (level === 'bajo' ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400" : level === 'medio' ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400" : "bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400")
                      : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">ROI Real Alcanzado (%)</label>
            <input 
              type="number" 
              step="0.01"
              value={formData.actualROI}
              onChange={(e) => setFormData({ ...formData, actualROI: Number(e.target.value) })}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Estado</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="status" 
                checked={formData.status === 'activa'} 
                onChange={() => setFormData({ ...formData, status: 'activa' })}
                className="w-4 h-4 text-blue-600 dark:text-blue-400"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Activa</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="status" 
                checked={formData.status === 'finalizada'} 
                onChange={() => setFormData({ ...formData, status: 'finalizada' })}
                className="w-4 h-4 text-blue-600 dark:text-blue-400"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Finalizada</span>
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Notas Opcionales</label>
          <textarea 
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all h-24 resize-none text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
            placeholder="Detalles adicionales sobre la inversión..."
          />
        </div>

        <div className="pt-4 flex gap-4">
          <button 
            type="button"
            onClick={onComplete}
            className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-2xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
          >
            Cancelar
          </button>
          <button 
            disabled={loading}
            type="submit"
            className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 dark:shadow-none flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? 'Guardando...' : (initialData ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />)}
            {initialData ? 'Actualizar' : 'Crear Inversión'}
          </button>
        </div>
      </form>
    </div>
  );
}
