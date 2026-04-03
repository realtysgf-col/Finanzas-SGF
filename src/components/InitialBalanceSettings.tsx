import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { UserProfile, LeverageInfo, LeverageSource } from '../types';
import { Wallet, Landmark, Users, MoreHorizontal, Calendar, Info, Sparkles, Loader2, Save, X, User as UserIcon, Globe } from 'lucide-react';
import { cn, formatNumberWithDots, parseNumberFromDots } from '../lib/utils';
import { getLeverageAdvice } from '../services/geminiService';
import { motion } from 'motion/react';

interface InitialBalanceSettingsProps {
  userProfile: UserProfile;
  onClose: () => void;
}

const COLOMBIAN_BANKS = [
  'Bancolombia', 'Banco de Bogotá', 'Davivienda', 'BBVA Colombia', 
  'Banco de Occidente', 'Banco Popular', 'Banco AV Villas', 'Scotiabank Colpatria',
  'Itaú', 'GNB Sudameris', 'Banco Caja Social', 'Banco Agrario', 'Nu Bank', 'Lulo Bank'
];

const CURRENCIES = ['COP', 'USD', 'EUR'];

export default function InitialBalanceSettings({ userProfile, onClose }: InitialBalanceSettingsProps) {
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'balance'>('profile');
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    displayName: userProfile.displayName || '',
    currency: userProfile.currency || 'COP',
    initialBalance: userProfile.initialBalance || 0,
    leverageInfo: userProfile.leverageInfo || {
      isLeveraged: false,
      source: 'banco',
      sourceName: '',
      installmentValue: 0,
      paymentDate: '',
      durationMonths: 1,
      monthlyInterestRate: 0,
      totalAmountPaid: 0,
      annualInterestRate: 0
    }
  });

  useEffect(() => {
    if (formData.leverageInfo?.isLeveraged && formData.leverageInfo.source === 'banco') {
      const { installmentValue, durationMonths } = formData.leverageInfo;
      const loanAmount = formData.initialBalance || 0;
      
      if (installmentValue && durationMonths && loanAmount > 0) {
        const totalPaid = installmentValue * durationMonths;
        const totalInterest = totalPaid - loanAmount;
        
        // Simple interest approximation for display if complex amortization isn't needed
        // Or use a more accurate formula if possible. 
        // Let's use a simple monthly rate approximation: (TotalPaid / LoanAmount)^(1/n) - 1
        const monthlyRate = (Math.pow(totalPaid / loanAmount, 1 / durationMonths) - 1) * 100;
        const annualRate = monthlyRate * 12;

        setFormData(prev => ({
          ...prev,
          leverageInfo: {
            ...prev.leverageInfo!,
            totalAmountPaid: totalPaid,
            monthlyInterestRate: Number(monthlyRate.toFixed(2)),
            annualInterestRate: Number(annualRate.toFixed(2))
          }
        }));
      }
    }
  }, [
    formData.leverageInfo?.installmentValue, 
    formData.leverageInfo?.durationMonths, 
    formData.initialBalance,
    formData.leverageInfo?.isLeveraged,
    formData.leverageInfo?.source
  ]);

  const handleSave = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userRef, {
        displayName: formData.displayName,
        currency: formData.currency,
        initialBalance: formData.initialBalance,
        leverageInfo: formData.leverageInfo
      });
      onClose();
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const getAIAdvice = async () => {
    setAiLoading(true);
    try {
      const advice = await getLeverageAdvice(formData.initialBalance || 0, formData.leverageInfo as LeverageInfo);
      setAiAdvice(advice);
    } catch (error) {
      console.error("AI Advice Error:", error);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <UserIcon className="text-white w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Configuración de Usuario</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Gestiona tu perfil y capital inicial.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="flex border-b border-slate-100 dark:border-slate-800">
          <button 
            onClick={() => setActiveTab('profile')}
            className={cn(
              "flex-1 py-4 text-sm font-bold transition-all border-b-2",
              activeTab === 'profile' ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            Perfil
          </button>
          <button 
            onClick={() => setActiveTab('balance')}
            className={cn(
              "flex-1 py-4 text-sm font-bold transition-all border-b-2",
              activeTab === 'balance' ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            Balance y Crédito
          </button>
        </div>

        <div className="p-6 md:p-8 overflow-y-auto space-y-8">
          {activeTab === 'profile' ? (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Nombre Público</label>
                <input 
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="Tu nombre"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Moneda Preferida</label>
                <div className="grid grid-cols-3 gap-3">
                  {CURRENCIES.map(curr => (
                    <button
                      key={curr}
                      onClick={() => setFormData({ ...formData, currency: curr })}
                      className={cn(
                        "py-3 rounded-xl text-sm font-bold transition-all border-2",
                        formData.currency === curr 
                          ? "border-blue-600 bg-blue-50 dark:bg-blue-600/10 text-blue-600" 
                          : "border-slate-100 dark:border-slate-800 text-slate-500"
                      )}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Esta moneda se usará por defecto en tus reportes.</p>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              {/* Initial Balance */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  Balance Inicial para Inversiones ($)
                  <Info className="w-4 h-4 text-slate-400" />
                </label>
                <input 
                  type="text"
                  value={formatNumberWithDots(formData.initialBalance || '')}
                  onChange={(e) => setFormData({ ...formData, initialBalance: parseNumberFromDots(e.target.value) })}
                  className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-2xl font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="0"
                />
              </div>

              {/* Leverage Toggle */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Tipo de Capital</label>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setFormData({ ...formData, leverageInfo: { ...formData.leverageInfo!, isLeveraged: false } })}
                    className={cn(
                      "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2",
                      !formData.leverageInfo?.isLeveraged 
                        ? "border-blue-600 bg-blue-50 dark:bg-blue-600/10 text-blue-600 dark:text-blue-400" 
                        : "border-slate-100 dark:border-slate-800 text-slate-400"
                    )}
                  >
                    <Wallet className="w-6 h-6" />
                    <span className="font-bold">Capital Propio</span>
                  </button>
                  <button 
                    onClick={() => setFormData({ ...formData, leverageInfo: { ...formData.leverageInfo!, isLeveraged: true } })}
                    className={cn(
                      "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2",
                      formData.leverageInfo?.isLeveraged 
                        ? "border-blue-600 bg-blue-50 dark:bg-blue-600/10 text-blue-600 dark:text-blue-400" 
                        : "border-slate-100 dark:border-slate-800 text-slate-400"
                    )}
                  >
                    <Landmark className="w-6 h-6" />
                    <span className="font-bold">Apalancado</span>
                  </button>
                </div>
              </div>

              {/* Leverage Details */}
              {formData.leverageInfo?.isLeveraged && (
                <div className="space-y-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button 
                      onClick={() => setFormData({ ...formData, leverageInfo: { ...formData.leverageInfo!, source: 'banco', sourceName: COLOMBIAN_BANKS[0] } })}
                      className={cn(
                        "p-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all",
                        formData.leverageInfo.source === 'banco' ? "bg-slate-900 text-white border-slate-900" : "bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800"
                      )}
                    >
                      <Landmark className="w-4 h-4" /> Banco
                    </button>
                    <button 
                      onClick={() => setFormData({ ...formData, leverageInfo: { ...formData.leverageInfo!, source: 'terceros', sourceName: '' } })}
                      className={cn(
                        "p-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all",
                        formData.leverageInfo.source === 'terceros' ? "bg-slate-900 text-white border-slate-900" : "bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800"
                      )}
                    >
                      <Users className="w-4 h-4" /> Terceros
                    </button>
                    <button 
                      onClick={() => setFormData({ ...formData, leverageInfo: { ...formData.leverageInfo!, source: 'otro', sourceName: '' } })}
                      className={cn(
                        "p-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all",
                        formData.leverageInfo.source === 'otro' ? "bg-slate-900 text-white border-slate-900" : "bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800"
                      )}
                    >
                      <MoreHorizontal className="w-4 h-4" /> Otro
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {formData.leverageInfo.source === 'banco' ? (
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Selecciona el Banco</label>
                        <select 
                          value={formData.leverageInfo.sourceName}
                          onChange={(e) => setFormData({ ...formData, leverageInfo: { ...formData.leverageInfo!, sourceName: e.target.value } })}
                          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-slate-900 dark:text-white"
                        >
                          {COLOMBIAN_BANKS.map(bank => <option key={bank} value={bank}>{bank}</option>)}
                        </select>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">
                          {formData.leverageInfo.source === 'terceros' ? 'Nombre del Tercero' : 'Especificar Origen'}
                        </label>
                        <input 
                          type="text"
                          value={formData.leverageInfo.sourceName}
                          onChange={(e) => setFormData({ ...formData, leverageInfo: { ...formData.leverageInfo!, sourceName: e.target.value } })}
                          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-slate-900 dark:text-white"
                          placeholder="Ej: Juan Perez, Prestamista Particular"
                        />
                      </div>
                    )}

                    {formData.leverageInfo.source === 'banco' && (
                      <>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Valor de Cuota ($)</label>
                          <input 
                            type="text"
                            value={formatNumberWithDots(formData.leverageInfo.installmentValue || '')}
                            onChange={(e) => setFormData({ ...formData, leverageInfo: { ...formData.leverageInfo!, installmentValue: parseNumberFromDots(e.target.value) } })}
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-slate-900 dark:text-white"
                            placeholder="0"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Fecha de Pago</label>
                          <input 
                            type="date"
                            value={formData.leverageInfo.paymentDate}
                            onChange={(e) => setFormData({ ...formData, leverageInfo: { ...formData.leverageInfo!, paymentDate: e.target.value } })}
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Plazo (Meses)</label>
                          <input 
                            type="number"
                            value={formData.leverageInfo.durationMonths}
                            onChange={(e) => setFormData({ ...formData, leverageInfo: { ...formData.leverageInfo!, durationMonths: Number(e.target.value) } })}
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-slate-900 dark:text-white"
                            min="1"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {formData.leverageInfo.source === 'banco' && formData.leverageInfo.installmentValue! > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Interés Mensual</p>
                        <p className="text-lg font-bold text-blue-600">{formData.leverageInfo.monthlyInterestRate}%</p>
                      </div>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Total a Pagar</p>
                        <p className="text-lg font-bold text-slate-900 dark:text-white">${formData.leverageInfo.totalAmountPaid?.toLocaleString()}</p>
                      </div>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">E.A. (Anual)</p>
                        <p className="text-lg font-bold text-indigo-600">{formData.leverageInfo.annualInterestRate}%</p>
                      </div>
                    </div>
                  )}

                  {/* AI Advice Section */}
                  <div className="mt-6">
                    <button 
                      onClick={getAIAdvice}
                      disabled={aiLoading || !formData.leverageInfo.isLeveraged}
                      className="w-full py-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-all disabled:opacity-50"
                    >
                      {aiLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                      Obtener Sugerencia de la IA para este Crédito
                    </button>

                    {aiAdvice && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 p-6 bg-indigo-600 rounded-2xl text-white text-sm leading-relaxed shadow-lg shadow-indigo-100 dark:shadow-none"
                      >
                        <p className="font-bold mb-2 flex items-center gap-2">
                          <Sparkles className="w-4 h-4" /> Estrategia de Pago:
                        </p>
                        {aiAdvice}
                      </motion.div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>

        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex gap-4">
          <button 
            onClick={onClose}
            className="flex-1 py-4 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 rounded-2xl font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all border border-slate-200 dark:border-slate-700"
          >
            Cancelar
          </button>
          <button 
            onClick={handleSave}
            disabled={loading}
            className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 dark:shadow-none flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Guardar Configuración
          </button>
        </div>
      </div>
    </div>
  );
}
