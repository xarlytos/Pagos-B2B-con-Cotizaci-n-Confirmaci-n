import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import { Send, Calendar, Users, Shield, Zap, Waves, Palette, Smartphone, BarChart3, Plus, Minus, DollarSign, CreditCard, Wallet, Activity, CheckCircle2, Eye } from 'lucide-react';
import { paymentFormSchema, PaymentFormData } from '../schemas/payment';
import { useQuote } from '../hooks/useQuote';
import { useConfirmPayment } from '../hooks/usePayment';
import { AmountInput } from '@/components/AmountInput';
import { CurrencySelect } from '@/components/CurrencySelect';
import { NetworkSelector } from '@/components/NetworkSelector';
import { PriorityToggle } from '@/components/PriorityToggle';
import { AddressInput } from '@/components/AddressInput';
import { QuoteCard } from '@/components/QuoteCard';
import { ConfirmSheet } from '@/components/ConfirmSheet';
import { Skeleton } from '@/components/Skeleton';
import { saveDraft, loadDraft, clearDraft } from '@/lib/storage';
import { isExpired } from '@/lib/time';

export function NewPaymentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [showConfirmSheet, setShowConfirmSheet] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      paymentType: 'simple',
      amount: '',
      currency: 'EUR',
      network: 'EVM_L2',
      priority: 'COST',
      to: '',
      memo: '',
      isScheduled: false,
      isRecurring: false,
      isBatch: false,
      isEscrow: false,
      isConditional: false,
      isDeFi: false,
      isNFT: false,
      isPhysical: false,
      hasLimits: false,
      enableAlerts: false,
      batchRecipients: [{ address: '', amount: '', memo: '' }],
    },
  });

  const formData = watch();
  const amount = parseFloat(formData.amount) || 0;

  // Load draft on mount
  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      Object.keys(draft).forEach((key) => {
        setValue(key as keyof PaymentFormData, draft[key]);
      });
    }
  }, [setValue]);

  // Save draft on form changes
  useEffect(() => {
    const subscription = watch((data) => {
      saveDraft(data);
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  const {
    data: quote,
    isLoading: isQuoteLoading,
    error: quoteError,
    refetch: refetchQuote,
  } = useQuote({
    amount,
    currency: formData.currency,
    network: formData.network,
    priority: formData.priority,
    enabled: amount > 0,
  });

  const confirmPaymentMutation = useConfirmPayment();

  const handleGetQuote = () => {
    refetchQuote();
  };

  const handleConfirmPayment = async () => {
    if (!quote || isExpired(quote.expiresAt)) return;

    try {
      const payment = await confirmPaymentMutation.mutateAsync({
        quoteId: quote.id,
        to: formData.to,
        memo: formData.memo || undefined,
      });

      clearDraft();
      navigate(`/payments/${payment.id}/track`);
    } catch (error) {
      console.error('Payment confirmation failed:', error);
    }
  };

  const canGetQuote = amount > 0 && formData.to && !errors.amount && !errors.to;
  const canConfirm = quote && !isExpired(quote.expiresAt) && !confirmPaymentMutation.isPending;

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'Enter' && canConfirm) {
        setShowConfirmSheet(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [canConfirm]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-gradient-to-br from-neutral-50 via-white to-neutral-100/50 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900/50"
    >
      {/* Enhanced Header */}
      <div className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl border-b border-neutral-200/50 dark:border-neutral-700/50 sticky top-0 z-40">
        <div className="w-full px-6 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                <Send className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-black text-neutral-900 dark:text-white">
                  Nuevo Pago
                </h1>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm">
                  Sistema avanzado de pagos con múltiples opciones
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 flex-wrap">
              {/* Payment Type Stats */}
              <div className="hidden lg:flex items-center gap-4 px-4 py-2 bg-neutral-100/50 dark:bg-neutral-700/50 rounded-xl">
                <div className="flex items-center gap-2 text-sm">
                  <Send className="w-4 h-4 text-primary-600" />
                  <span className="font-medium text-neutral-700 dark:text-neutral-300">
                    {formData.paymentType === 'simple' ? 'Simple' : 
                     formData.paymentType === 'scheduled' ? 'Programado' :
                     formData.paymentType === 'batch' ? 'Por Lotes' :
                     formData.paymentType === 'escrow' ? 'Escrow' :
                     formData.paymentType === 'conditional' ? 'Condicional' :
                     formData.paymentType === 'defi' ? 'DeFi' :
                     formData.paymentType === 'nft' ? 'NFT' : 'Físico'}
                  </span>
                </div>
                {formData.amount && (
                  <>
                    <div className="w-px h-4 bg-neutral-300 dark:bg-neutral-600"></div>
                    <div className="flex items-center gap-2 text-sm">
                      <BarChart3 className="w-4 h-4 text-green-600" />
                      <span className="font-medium text-neutral-700 dark:text-neutral-300">
                        {formData.amount} {formData.currency}
                      </span>
                    </div>
                  </>
                )}
              </div>
              
              {/* Save Draft Button */}
              <motion.button
                onClick={() => {
                  saveDraft(formData);
                  // Show notification or toast here
                }}
                className="inline-flex items-center gap-2 px-3 py-2 bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 rounded-xl transition-colors text-sm font-medium"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Send className="w-4 h-4" />
                Guardar Borrador
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
          {/* Payment Type Selector */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="mb-8"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-neutral-200/50 dark:border-neutral-700/50 p-6">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-6 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary-600" />
                Tipo de Pago
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                {[
                  { type: 'simple', icon: Send, label: 'Simple' },
                  { type: 'scheduled', icon: Calendar, label: 'Programado' },
                  { type: 'batch', icon: Users, label: 'Lotes' },
                  { type: 'escrow', icon: Shield, label: 'Escrow' },
                  { type: 'conditional', icon: Zap, label: 'Condicional' },
                  { type: 'defi', icon: Waves, label: 'DeFi' },
                  { type: 'nft', icon: Palette, label: 'NFT' },
                  { type: 'physical', icon: Smartphone, label: 'Físico' },
                ].map(({ type, icon: Icon, label }) => (
                  <motion.button
                    key={type}
                    type="button"
                    onClick={() => setValue('paymentType', type as any)}
                    className={clsx(
                      'flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200',
                      formData.paymentType === type
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                        : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-700/50'
                    )}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Icon className="w-6 h-6 mb-2" />
                    <span className="text-sm font-medium">{label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Progress Indicator */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="mb-8"
          >
            <div className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-neutral-200/50 dark:border-neutral-700/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                  Progreso del Formulario
                </h3>
                <span className="text-sm text-neutral-600 dark:text-neutral-400">
                  {Math.round(((formData.amount ? 1 : 0) + (formData.to ? 1 : 0) + (formData.currency ? 1 : 0) + (formData.network ? 1 : 0)) / 4 * 100)}% completado
                </span>
              </div>
              <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2">
                <motion.div
                  className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ 
                    width: `${Math.round(((formData.amount ? 1 : 0) + (formData.to ? 1 : 0) + (formData.currency ? 1 : 0) + (formData.network ? 1 : 0)) / 4 * 100)}%` 
                  }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                {[
                  { label: 'Cantidad', completed: !!formData.amount, icon: DollarSign },
                  { label: 'Dirección', completed: !!formData.to, icon: CreditCard },
                  { label: 'Moneda', completed: !!formData.currency, icon: Wallet },
                  { label: 'Red', completed: !!formData.network, icon: Activity }
                ].map(({ label, completed, icon: Icon }) => (
                  <div key={label} className={`flex items-center gap-2 text-xs ${completed ? 'text-green-600 dark:text-green-400' : 'text-neutral-500 dark:text-neutral-400'}`}>
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                    {completed && <CheckCircle2 className="w-3 h-3" />}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <form onSubmit={handleSubmit(() => setShowConfirmSheet(true))} className="space-y-8">
          {/* Basic Payment Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-neutral-200/50 dark:border-neutral-700/50 p-8 space-y-8"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center">
                <Send className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Información Básica</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <div className="space-y-3">
                <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200 mb-3">
                  {t('payment.amount')}
                </label>
                <AmountInput
                  {...register('amount')}
                  value={formData.amount}
                  onChange={(value) => setValue('amount', value)}
                  currency={formData.currency}
                  error={errors.amount?.message}
                />
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200 mb-3">
                  {t('payment.currency')}
                </label>
                <CurrencySelect
                  {...register('currency')}
                  value={formData.currency}
                  onChange={(currency) => setValue('currency', currency)}
                  error={errors.currency?.message}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <div className="space-y-3">
                <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200 mb-3">
                  {t('payment.network')}
                </label>
                <NetworkSelector
                  {...register('network')}
                  value={formData.network}
                  onChange={(network) => setValue('network', network)}
                  error={errors.network?.message}
                />
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200 mb-3">
                  {t('payment.priority')}
                </label>
                <PriorityToggle
                  value={formData.priority}
                  onChange={(priority) => setValue('priority', priority)}
                  error={errors.priority?.message}
                />
              </div>
            </div>

            <div className="col-span-full space-y-3">
              <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200 mb-3">
                {t('payment.address')}
              </label>
              <AddressInput
                {...register('to')}
                value={formData.to}
                onChange={(value) => setValue('to', value)}
                network={formData.network}
                error={errors.to?.message}
              />
            </div>

            <div className="col-span-full space-y-3">
              <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200 mb-3">
                {t('payment.memo')}
              </label>
              <div className="relative">
                <textarea
                  {...register('memo')}
                  rows={4}
                  className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white transition-all duration-200 resize-none"
                  placeholder="Memo opcional (máximo 140 caracteres)"
                />
                <div className="absolute bottom-3 right-3 text-xs text-neutral-400 dark:text-neutral-500">
                  {formData.memo?.length || 0}/140
                </div>
              </div>
              {errors.memo && (
                <div className="flex items-center space-x-2 mt-2">
                  <div className="w-2 h-2 bg-error-500 rounded-full animate-pulse"></div>
                  <p className="text-sm text-error-600 dark:text-error-400 font-medium">
                    {errors.memo.message}
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Scheduled/Recurring Payments */}
          {(formData.paymentType === 'scheduled' || formData.isScheduled) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-neutral-200/50 dark:border-neutral-700/50 p-8 space-y-6"
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Programación de Pagos</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Fecha de ejecución
                  </label>
                  <input
                    {...register('scheduledDate')}
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Hora de ejecución
                  </label>
                  <input
                    {...register('scheduledTime')}
                    type="time"
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="flex items-center space-x-3">
                  <input
                    {...register('isRecurring')}
                    type="checkbox"
                    className="w-5 h-5 text-primary-600 border-2 border-neutral-300 rounded focus:ring-primary-500 dark:border-neutral-600 dark:bg-neutral-800"
                  />
                  <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    Pago recurrente
                  </span>
                </label>

                {formData.isRecurring && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-8">
                    <div className="space-y-3">
                      <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                        Frecuencia
                      </label>
                      <select
                        {...register('recurringPeriod')}
                        className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                      >
                        <option value="">Seleccionar</option>
                        <option value="daily">Diario</option>
                        <option value="weekly">Semanal</option>
                        <option value="monthly">Mensual</option>
                        <option value="yearly">Anual</option>
                      </select>
                    </div>

                    <div className="space-y-3">
                      <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                        Fecha final
                      </label>
                      <input
                        {...register('recurringEndDate')}
                        type="date"
                        className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                        Máximo de repeticiones
                      </label>
                      <input
                        {...register('maxRecurrences', { valueAsNumber: true })}
                        type="number"
                        min="1"
                        placeholder="Sin límite"
                        className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Batch Payments */}
          {(formData.paymentType === 'batch' || formData.isBatch) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-neutral-200/50 dark:border-neutral-700/50 p-8 space-y-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/50 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Pagos por Lotes</h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const current = formData.batchRecipients || [];
                    setValue('batchRecipients', [...current, { address: '', amount: '', memo: '' }]);
                  }}
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Agregar destinatario
                </button>
              </div>

              <div className="space-y-4">
                {formData.batchRecipients?.map((recipient, index) => (
                  <motion.div 
                    key={index} 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-6 bg-gradient-to-r from-neutral-50/50 to-neutral-100/50 dark:from-neutral-800/30 dark:to-neutral-700/30 rounded-xl border border-neutral-200/50 dark:border-neutral-700/50 hover:shadow-md transition-all"
                  >
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                        Dirección #{index + 1}
                      </label>
                      <input
                        value={recipient.address}
                        onChange={(e) => {
                          const updated = [...(formData.batchRecipients || [])];
                          updated[index] = { ...updated[index], address: e.target.value };
                          setValue('batchRecipients', updated);
                        }}
                        placeholder="0x..."
                        className="block w-full px-3 py-2 border border-neutral-200 dark:border-neutral-700 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 dark:bg-neutral-800/50 dark:text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                        Cantidad
                      </label>
                      <input
                        value={recipient.amount}
                        onChange={(e) => {
                          const updated = [...(formData.batchRecipients || [])];
                          updated[index] = { ...updated[index], amount: e.target.value };
                          setValue('batchRecipients', updated);
                        }}
                        placeholder="0.00"
                        className="block w-full px-3 py-2 border border-neutral-200 dark:border-neutral-700 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 dark:bg-neutral-800/50 dark:text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                        Memo
                      </label>
                      <input
                        value={recipient.memo || ''}
                        onChange={(e) => {
                          const updated = [...(formData.batchRecipients || [])];
                          updated[index] = { ...updated[index], memo: e.target.value };
                          setValue('batchRecipients', updated);
                        }}
                        placeholder="Opcional"
                        className="block w-full px-3 py-2 border border-neutral-200 dark:border-neutral-700 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 dark:bg-neutral-800/50 dark:text-white"
                      />
                    </div>

                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => {
                          const updated = formData.batchRecipients?.filter((_, i) => i !== index) || [];
                          setValue('batchRecipients', updated);
                        }}
                        className="w-full px-3 py-2 text-sm font-medium text-error-600 dark:text-error-400 bg-error-50 dark:bg-error-900/20 rounded-lg hover:bg-error-100 dark:hover:bg-error-900/30"
                      >
                        <Minus className="w-4 h-4 mx-auto" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Escrow Options */}
          {(formData.paymentType === 'escrow' || formData.isEscrow) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl p-8 space-y-6 border border-neutral-200/50 dark:border-neutral-700/50"
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900/50 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Depósito en Garantía</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Tipo de escrow
                  </label>
                  <select
                    {...register('escrowType')}
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  >
                    <option value="">Seleccionar tipo</option>
                    <option value="milestone">Por hitos</option>
                    <option value="time">Por tiempo</option>
                    <option value="conditional">Condicional</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Árbitro (opcional)
                  </label>
                  <input
                    {...register('escrowArbiter')}
                    placeholder="Dirección del árbitro"
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                  Condiciones de liberación
                </label>
                <textarea
                  {...register('escrowConditions')}
                  rows={3}
                  placeholder="Describir las condiciones para liberar los fondos..."
                  className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white resize-none"
                />
              </div>

              {formData.escrowType === 'time' && (
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Fecha de liberación automática
                  </label>
                  <input
                    {...register('escrowReleaseDate')}
                    type="datetime-local"
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  />
                </div>
              )}
            </motion.div>
          )}

          {/* Spending Limits */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl p-8 space-y-6 border border-neutral-200/50 dark:border-neutral-700/50"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/50 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Límites y Alertas</h2>
            </div>

            <div className="space-y-4">
              <label className="flex items-center space-x-3">
                <input
                  {...register('hasLimits')}
                  type="checkbox"
                  className="w-5 h-5 text-primary-600 border-2 border-neutral-300 rounded focus:ring-primary-500 dark:border-neutral-600 dark:bg-neutral-800"
                />
                <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Configurar límites de gasto
                </span>
              </label>

              {formData.hasLimits && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-8">
                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                      Límite diario ({formData.currency})
                    </label>
                    <input
                      {...register('dailyLimit', { valueAsNumber: true })}
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="Sin límite"
                      className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                      Límite mensual ({formData.currency})
                    </label>
                    <input
                      {...register('monthlyLimit', { valueAsNumber: true })}
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="Sin límite"
                      className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                    />
                  </div>
                </div>
              )}

              <label className="flex items-center space-x-3">
                <input
                  {...register('enableAlerts')}
                  type="checkbox"
                  className="w-5 h-5 text-primary-600 border-2 border-neutral-300 rounded focus:ring-primary-500 dark:border-neutral-600 dark:bg-neutral-800"
                />
                <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Activar alertas de gasto
                </span>
              </label>

              {formData.enableAlerts && (
                <div className="space-y-3 pl-8">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Umbral de alerta (% del límite)
                  </label>
                  <input
                    {...register('alertThreshold', { valueAsNumber: true })}
                    type="number"
                    min="1"
                    max="100"
                    defaultValue="80"
                    className="block w-32 px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  />
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Recibirás una alerta cuando alcances este porcentaje del límite
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Conditional Payments & Smart Contracts */}
          {(formData.paymentType === 'conditional' || formData.isConditional) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl p-8 space-y-6 border border-neutral-200/50 dark:border-neutral-700/50">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-900/50 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Pagos Condicionales</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Tipo de condición
                  </label>
                  <select
                    {...register('conditionType')}
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  >
                    <option value="">Seleccionar tipo</option>
                    <option value="oracle">Oráculo de datos</option>
                    <option value="event">Evento on-chain</option>
                    <option value="time">Condición temporal</option>
                    <option value="signature">Multifirma</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Contrato inteligente
                  </label>
                  <input
                    {...register('smartContractAddress')}
                    placeholder="0x... (dirección del contrato)"
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                  Parámetros de la condición
                </label>
                <textarea
                  {...register('conditionData')}
                  rows={3}
                  placeholder="JSON con los parámetros de la condición (ej: precio mínimo, evento específico, etc.)"
                  className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white resize-none font-mono text-sm"
                />
              </div>
            </motion.div>
          )}

          {/* DeFi Integration */}
          {(formData.paymentType === 'defi' || formData.isDeFi) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl p-8 space-y-6 border border-neutral-200/50 dark:border-neutral-700/50">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-cyan-100 dark:bg-cyan-900/50 rounded-lg flex items-center justify-center">
                  <Waves className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                </div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Integración DeFi</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Tipo de operación DeFi
                  </label>
                  <select
                    {...register('defiType')}
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  >
                    <option value="">Seleccionar operación</option>
                    <option value="staking">Staking</option>
                    <option value="yield">Yield Farming</option>
                    <option value="swap">Swap/Intercambio</option>
                    <option value="liquidity">Provisión de liquidez</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Protocolo DeFi
                  </label>
                  <input
                    {...register('defiProtocol')}
                    placeholder="Uniswap, Compound, Aave, etc."
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                  Parámetros adicionales
                </label>
                <textarea
                  {...register('defiParameters')}
                  rows={3}
                  placeholder="Configuración específica del protocolo (slippage, pool, etc.)"
                  className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white resize-none"
                />
              </div>
            </motion.div>
          )}

          {/* NFT & Custom Tokens */}
          {(formData.paymentType === 'nft' || formData.isNFT) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl p-8 space-y-6 border border-neutral-200/50 dark:border-neutral-700/50">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-pink-100 dark:bg-pink-900/50 rounded-lg flex items-center justify-center">
                  <Palette className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                </div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">NFTs y Tokens Personalizados</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Tipo de token
                  </label>
                  <select
                    {...register('tokenType')}
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  >
                    <option value="">Seleccionar estándar</option>
                    <option value="erc20">ERC-20 (Tokens fungibles)</option>
                    <option value="erc721">ERC-721 (NFTs únicos)</option>
                    <option value="erc1155">ERC-1155 (Multi-token)</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Dirección del contrato
                  </label>
                  <input
                    {...register('tokenAddress')}
                    placeholder="0x... (dirección del token/NFT)"
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  />
                </div>
              </div>

              {(formData.tokenType === 'erc721' || formData.tokenType === 'erc1155') && (
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Token ID
                  </label>
                  <input
                    {...register('tokenId')}
                    placeholder="ID específico del NFT"
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  />
                </div>
              )}
            </motion.div>
          )}

          {/* Physical Payments (QR/NFC) */}
          {(formData.paymentType === 'physical' || formData.isPhysical) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl p-8 space-y-6 border border-neutral-200/50 dark:border-neutral-700/50">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Pagos Físicos</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Método de pago físico
                  </label>
                  <select
                    {...register('paymentMethod')}
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  >
                    <option value="">Seleccionar método</option>
                    <option value="qr">Código QR</option>
                    <option value="nfc">NFC (Near Field Communication)</option>
                    <option value="pos">Terminal POS</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-800 dark:text-neutral-200">
                    Datos de ubicación (opcional)
                  </label>
                  <input
                    {...register('locationData')}
                    placeholder="Coordenadas GPS, dirección, etc."
                    className="block w-full px-4 py-3 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800/50 dark:text-white"
                  />
                </div>
              </div>

              {formData.paymentMethod === 'qr' && (
                <div className="bg-neutral-50 dark:bg-neutral-800/30 rounded-xl p-4">
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    Se generará un código QR único para este pago que podrá ser escaneado desde cualquier dispositivo compatible.
                  </p>
                </div>
              )}

              {formData.paymentMethod === 'nfc' && (
                <div className="bg-neutral-50 dark:bg-neutral-800/30 rounded-xl p-4">
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    El pago se iniciará automáticamente al acercar dispositivos NFC compatibles.
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* Payment Preview */}
          {formData.amount && formData.to && formData.currency && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.4 }}
              className="mb-8"
            >
              <div className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-neutral-200/50 dark:border-neutral-700/50 p-6">
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
                  <Eye className="w-5 h-5 text-primary-600" />
                  Vista Previa del Pago
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Cantidad</p>
                    <p className="text-xl font-bold text-neutral-900 dark:text-white">
                      {formData.amount} {formData.currency}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Destinatario</p>
                    <p className="text-sm font-mono text-neutral-900 dark:text-white break-all">
                      {formData.to.length > 20 ? `${formData.to.slice(0, 20)}...` : formData.to}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Red</p>
                    <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                      {formData.network}
                    </p>
                  </div>
                </div>
                {formData.memo && (
                  <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-700">
                    <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-2">Memo</p>
                    <p className="text-sm text-neutral-900 dark:text-white">{formData.memo}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Action Buttons Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.4 }}
            className="pt-8"
          >
            <div className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-neutral-200/50 dark:border-neutral-700/50 p-8">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">
                  ¿Listo para continuar?
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400">
                  {canGetQuote 
                    ? 'Todos los campos requeridos están completos. Obtén una cotización para continuar.'
                    : 'Completa los campos requeridos (cantidad, dirección) para obtener una cotización.'
                  }
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
                {/* Save Draft Button */}
                <motion.button
                  type="button"
                  onClick={() => {
                    saveDraft(formData);
                    // Show notification or toast here
                  }}
                  className="inline-flex items-center px-6 py-3 border-2 border-neutral-300 dark:border-neutral-600 text-base font-semibold rounded-2xl text-neutral-700 dark:text-neutral-300 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Send className="w-5 h-5 mr-3" />
                  Guardar Borrador
                </motion.button>

                {/* Get Quote Button */}
                <motion.button
                  type="button"
                  onClick={handleGetQuote}
                  disabled={!canGetQuote || isQuoteLoading}
                  className="inline-flex items-center px-8 py-3 border border-transparent text-base font-bold rounded-2xl shadow-medium text-white bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  whileHover={{ scale: canGetQuote && !isQuoteLoading ? 1.05 : 1 }}
                  whileTap={{ scale: canGetQuote && !isQuoteLoading ? 0.95 : 1 }}
                >
                  <Send className={clsx('w-5 h-5 mr-3', isQuoteLoading && 'animate-pulse')} />
                  {isQuoteLoading ? 'Obteniendo Cotización...' : 'Obtener Cotización'}
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Quote Section */}
          {isQuoteLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.4 }}
              className="space-y-6"
            >
              <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl p-8 border border-neutral-200/50 dark:border-neutral-700/50">
                <Skeleton className="h-40 rounded-2xl" />
              </motion.div>
            </motion.div>
          )}

          {quoteError && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.4 }}
              className="bg-gradient-to-r from-error-50 via-error-100/50 to-error-50 dark:from-error-900/20 dark:via-error-800/20 dark:to-error-900/20 border-2 border-error-200 dark:border-error-800 rounded-2xl p-6 shadow-medium"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-error-500 rounded-full animate-pulse"></div>
                  <p className="text-base font-semibold text-error-800 dark:text-error-200">
                    {t('quote.error')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGetQuote}
                  className="px-4 py-2 text-sm font-bold text-error-600 dark:text-error-400 hover:text-error-800 dark:hover:text-error-200 bg-error-100 dark:bg-error-800/30 rounded-xl hover:bg-error-200 dark:hover:bg-error-700/30 transition-colors duration-200"
                >
                  Reintentar
                </button>
              </div>
            </motion.div>
          )}

          {quote && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.4 }}
              className="space-y-8"
            >
              <QuoteCard quote={quote} />
              
              <div className="flex justify-center">
                <motion.button
                  type="submit"
                  disabled={!canConfirm}
                  className="inline-flex items-center px-10 py-4 border border-transparent text-lg font-black rounded-2xl shadow-strong text-white bg-gradient-to-r from-success-600 to-success-700 hover:from-success-700 hover:to-success-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-success-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Confirmar Pago
                </motion.button>
              </div>
            </motion.div>
          )}
          </form>

          {/* Enhanced Footer */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.4 }}
            className="mt-12 mb-8"
          >
            <div className="bg-white/60 dark:bg-neutral-800/60 backdrop-blur-xl rounded-2xl p-6 border border-neutral-200/50 dark:border-neutral-700/50">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-6 text-sm text-neutral-600 dark:text-neutral-400">
                  <div className="flex items-center gap-2">
                    <Send className="h-4 w-4" />
                    <span>
                      Formulario de Pago Avanzado
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    <span>
                      Transacciones Seguras
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <motion.span
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300"
                  >
                    <motion.div 
                      className="w-2 h-2 bg-green-500 rounded-full mr-2"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    Sistema Activo
                  </motion.span>
                  
                  <motion.button
                    onClick={() => {
                      saveDraft(formData);
                      // Show notification or toast here
                    }}
                    className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 rounded-lg transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Send className="w-3 h-3 mr-1" />
                    Guardar
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Confirm Sheet */}
      {quote && (
        <ConfirmSheet
          quote={quote}
          to={formData.to}
          memo={formData.memo}
          isOpen={showConfirmSheet}
          onClose={() => setShowConfirmSheet(false)}
          onConfirm={handleConfirmPayment}
          isLoading={confirmPaymentMutation.isPending}
        />
      )}
    </motion.div>
  );
}