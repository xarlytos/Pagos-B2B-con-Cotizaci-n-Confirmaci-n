import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { NewPaymentPage } from '@/features/payments/pages/NewPaymentPage';
import { TrackPaymentPage } from '@/features/payments/pages/TrackPaymentPage';
import { HistoryPage } from '@/features/payments/pages/HistoryPage';
import { ReceiptPage } from '@/features/payments/pages/ReceiptPage';
import { DashboardPage } from '@/pages/DashboardPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/payments/new" element={<NewPaymentPage />} />
      <Route path="/payments/:id/track" element={<TrackPaymentPage />} />
      <Route path="/payments/history" element={<HistoryPage />} />
      <Route path="/payments/:id/receipt" element={<ReceiptPage />} />
    </Routes>
  );
}