import React, { lazy, Suspense } from 'react';

const AdminFleetRadar = lazy(() => import('./AdminFleetRadar'));
const AdminStudentDirectory = lazy(() => import('./AdminStudentDirectory'));
const AdminDutyView = lazy(() => import('./AdminDutyView'));

export default function AdminView({ page = 'fleet', onNavigate }) {
  return (
    <Suspense fallback={<div style={{ padding: '32px', textAlign: 'center', color: '#787670', fontSize: '13px' }}>Loading view…</div>}>
      {page === 'fleet' ? (
        <AdminFleetRadar />
      ) : page === 'roster' ? (
        <AdminStudentDirectory onNavigate={onNavigate} />
      ) : (
        <AdminDutyView onNavigate={onNavigate} />
      )}
    </Suspense>
  );
}
