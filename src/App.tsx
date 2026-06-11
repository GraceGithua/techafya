/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import AdminPanel from './components/AdminPanel';
import ReceptionPanel from './components/ReceptionPanel';
import DoctorPanel from './components/DoctorPanel';
import NursePanel from './components/NursePanel';
import PharmacyPanel from './components/PharmacyPanel';
import ReportsCenter from './components/ReportsCenter';

import { loadDatabase, saveDatabase } from './db';
import { 
  handleClockIn, 
  handleClockOut, 
  handleRegisterPatient, 
  handleAdmitPatient, 
  handleAddDiagnosis, 
  handlePrescribeMedication, 
  handleRecordVitals, 
  handleAdministerMedication, 
  handleRestockDrug, 
  handleDispenseDrugDirect, 
  handleUpdateReferralRules,
  handleDischargePatient,
  handleManualSendSms,
  handleTriggerEmergency
} from './db_helpers';
import { UserRole, Patient, Admission, DiseaseCategory, ReferralRule } from './types';

export default function App() {
  const [db, setDb] = useState(loadDatabase());
  const [currentRole, setCurrentRole] = useState<UserRole>('Admin');
  const [activeTab, setActiveTab] = useState('dashboard');

  // Load and sync local state on initialization
  useEffect(() => {
    const loaded = loadDatabase();
    setDb(loaded);
  }, []);

  // Sync state helpers
  const updateDbState = (newDb: any) => {
    setDb(newDb);
    saveDatabase(newDb);
  };

  // Find active profile ID for role
  const activeProfile = db.profiles.find(p => p.role === currentRole) || db.profiles[0];
  const activeProfileId = activeProfile?.id || '';

  // Calculate clock-in status for current user profile
  const clockInRecord = db.staffAttendance.find(
    att => att.staffId === activeProfileId && !att.clockOut && att.status === 'Clocked In'
  );
  const isClockedIn = !!clockInRecord;
  const clockInTime = clockInRecord ? clockInRecord.clockIn : null;

  // Actions trigger list
  const onClockIn = () => {
    const updated = handleClockIn(db, activeProfileId, activeProfile.fullName, currentRole);
    updateDbState(updated);
  };

  const onClockOut = () => {
    const updated = handleClockOut(db, activeProfileId);
    updateDbState(updated);
  };

  const onRegisterPatient = (data: Omit<Patient, 'id' | 'createdAt'>) => {
    const { db: updated, patient } = handleRegisterPatient(db, data);
    updateDbState(updated);
  };

  const onAdmitPatient = (data: Omit<Admission, 'id' | 'status'>, doctorProfileId: string) => {
    const updated = handleAdmitPatient(db, data, doctorProfileId);
    updateDbState(updated);
  };

  const onAddDiagnosis = (
    admissionId: string,
    doctorProfileId: string,
    diagnosisText: string,
    diseaseCategory: DiseaseCategory,
    treatmentPlan: string
  ) => {
    const updated = handleAddDiagnosis(db, admissionId, doctorProfileId, diagnosisText, diseaseCategory, treatmentPlan);
    updateDbState(updated);
  };

  const onPrescribeMedication = (
    admissionId: string,
    doctorProfileId: string,
    drugId: string,
    dosage: string,
    frequency: string,
    durationDays: number,
    instructions: string
  ) => {
    const updated = handlePrescribeMedication(
      db, 
      admissionId, 
      doctorProfileId, 
      drugId, 
      dosage, 
      frequency, 
      durationDays, 
      instructions
    );
    updateDbState(updated);
  };

  const onRecordVitals = (
    admissionId: string,
    nurseProfileId: string,
    temperature: number,
    bloodPressure: string,
    pulseRate: number,
    weight: number,
    oxygenSaturation: number
  ) => {
    const updated = handleRecordVitals(
      db,
      admissionId,
      nurseProfileId,
      temperature,
      bloodPressure,
      pulseRate,
      weight,
      oxygenSaturation
    );
    updateDbState(updated);
  };

  const onAdministerMedication = (scheduleId: string, nurseProfileId: string) => {
    const updated = handleAdministerMedication(db, scheduleId, nurseProfileId);
    updateDbState(updated);
  };

  const onRestockDrug = (drugId: string, amount: number) => {
    const updated = handleRestockDrug(db, drugId, amount);
    updateDbState(updated);
  };

  const onDispenseDrugDirect = (drugId: string, patientId: string, quantity: number) => {
    const updated = handleDispenseDrugDirect(db, drugId, patientId, quantity);
    updateDbState(updated);
  };

  const onUpdateReferralRules = (updatedRules: ReferralRule[]) => {
    const updated = handleUpdateReferralRules(db, updatedRules);
    updateDbState(updated);
  };

  const onDischargePatient = (admissionId: string) => {
    const updated = handleDischargePatient(db, admissionId);
    updateDbState(updated);
  };

  const onSendSms = (patientId: string, diseaseCategory: DiseaseCategory, language: 'English' | 'Swahili') => {
    const updated = handleManualSendSms(db, patientId, diseaseCategory, language);
    updateDbState(updated);
  };

  const onTriggerEmergency = (message: string) => {
    const activeProfile = db.profiles.find(p => p.role === currentRole) || db.profiles[0];
    const updated = handleTriggerEmergency(db, activeProfile?.fullName || 'Staff Member', currentRole, message);
    updateDbState(updated);
  };

  // Mark all notifications for current role as read
  const onMarkAllRead = () => {
    const updatedNotifs = db.notifications.map(n => {
      if (n.userRole === currentRole || n.userRole === 'All') {
        return { ...n, isRead: true };
      }
      return n;
    });
    updateDbState({ ...db, notifications: updatedNotifs });
  };

  // Clear single notifications from array
  const onClearNotification = (id: string) => {
    const updatedNotifs = db.notifications.filter(n => n.id !== id);
    updateDbState({ ...db, notifications: updatedNotifs });
  };

  // Switch views by active navigation tabs
  const renderTabContent = () => {
    if (activeTab === 'reports') {
      return <ReportsCenter db={db} />;
    }

    // Default dashboard roles logic
    switch (currentRole) {
      case 'Admin':
        return <AdminPanel db={db} onUpdateRule={onUpdateReferralRules} onSendSms={onSendSms} />;
      case 'Receptionist':
        return (
          <ReceptionPanel
            db={db}
            onRegisterPatient={onRegisterPatient}
            onAdmitPatient={onAdmitPatient}
            onDischargePatient={onDischargePatient}
          />
        );
      case 'Doctor':
        return (
          <DoctorPanel
            db={db}
            activeDoctorProfileId={activeProfileId}
            onAddDiagnosis={onAddDiagnosis}
            onPrescribeMedication={onPrescribeMedication}
          />
        );
      case 'Nurse':
        return (
          <NursePanel
            db={db}
            activeNurseProfileId={activeProfileId}
            onRecordVitals={onRecordVitals}
            onAdministerMedication={onAdministerMedication}
          />
        );
      case 'Pharmacist':
        return (
          <PharmacyPanel
            db={db}
            onRestockDrug={onRestockDrug}
            onDispenseDrugDirect={onDispenseDrugDirect}
          />
        );
      default:
        return <AdminPanel db={db} onUpdateRule={onUpdateReferralRules} />;
    }
  };

  return (
    <Layout
      currentRole={currentRole}
      onChangeRole={setCurrentRole}
      profiles={db.profiles}
      notifications={db.notifications}
      onMarkAllRead={onMarkAllRead}
      onClearNotification={onClearNotification}
      onClockIn={onClockIn}
      onClockOut={onClockOut}
      isClockedIn={isClockedIn}
      clockInTime={clockInTime}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onTriggerEmergency={onTriggerEmergency}
    >
      {renderTabContent()}
    </Layout>
  );
}
