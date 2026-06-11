/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { DatabaseState, saveDatabase } from './db';
import {
  Admission,
  Diagnosis,
  DiseaseCategory,
  DispensedDrug,
  DoctorAssignment,
  DrugInventory,
  Medication,
  MedicationSchedule,
  OutpatientSmsLog,
  Patient,
  Referral,
  StaffAttendance,
  SystemNotification,
  UserRole,
  VitalRecord,
  ReferralRule
} from './types';

// Fast helper to generate random IDs
const genId = () => Math.random().toString(36).substring(2, 11);

// Standard frequency parsing to counts per day
function getFrequencyCountPerDay(frequency: string): number {
  const norm = frequency.toLowerCase();
  if (norm.includes('3 times') || norm.includes('tds') || norm.includes('three')) return 3;
  if (norm.includes('2 times') || norm.includes('bd') || norm.includes('twice') || norm.includes('double')) return 2;
  if (norm.includes('once') || norm.includes('daily') || norm.includes('od')) return 1;
  if (norm.includes('4 times') || norm.includes('qds')) return 4;
  return 1;
}

export function handleClockIn(db: DatabaseState, staffId: string, fullName: string, role: string): DatabaseState {
  const dateStr = new Date().toISOString().split('T')[0];
  const timeStr = new Date().toISOString();

  // Create attendance record
  const newAttendance: StaffAttendance = {
    id: genId(),
    staffId,
    fullName,
    role: role as any,
    clockIn: timeStr,
    clockOut: null,
    date: dateStr,
    status: 'Clocked In'
  };

  const updated = {
    ...db,
    staffAttendance: [newAttendance, ...db.staffAttendance]
  };

  saveDatabase(updated);
  return updated;
}

export function handleClockOut(db: DatabaseState, staffId: string): DatabaseState {
  const timeStr = new Date().toISOString();
  let found = false;

  const attendance = db.staffAttendance.map(item => {
    if (item.staffId === staffId && !item.clockOut && item.status === 'Clocked In') {
      found = true;
      return {
        ...item,
        clockOut: timeStr,
        status: 'Clocked Out' as const
      };
    }
    return item;
  });

  // If none active, add a completed clock in/out for demo purposes
  const finalAttendance = found ? attendance : [
    {
      id: genId(),
      staffId,
      fullName: db.profiles.find(p => p.id === staffId)?.fullName || 'Staff Member',
      role: (db.profiles.find(p => p.id === staffId)?.role || 'Nurse') as any,
      clockIn: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
      clockOut: timeStr,
      date: new Date().toISOString().split('T')[0],
      status: 'Clocked Out' as const
    },
    ...db.staffAttendance
  ];

  const updated = {
    ...db,
    staffAttendance: finalAttendance
  };

  saveDatabase(updated);
  return updated;
}

export function handleRegisterPatient(
  db: DatabaseState,
  data: Omit<Patient, 'id' | 'createdAt'>
): { db: DatabaseState; patient: Patient } {
  const year = new Date().getFullYear();
  // Find max format: AFYA-YYYY-XXXXXX
  const patientPrefix = `AFYA-${year}-`;
  const existingNumbers = db.patients
    .filter(p => p.id.startsWith(patientPrefix))
    .map(p => {
      const parts = p.id.split('-');
      const numStr = parts[parts.length - 1];
      return parseInt(numStr, 10);
    })
    .filter(n => !isNaN(n));

  const maxNum = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0;
  const nextNum = maxNum + 1;
  const nextId = `${patientPrefix}${String(nextNum).padStart(6, '0')}`;

  const newPatient: Patient = {
    ...data,
    id: nextId,
    createdAt: new Date().toISOString()
  };

  const updatedDb = {
    ...db,
    patients: [newPatient, ...db.patients]
  };

  saveDatabase(updatedDb);

  return { db: updatedDb, patient: newPatient };
}

export function handleAdmitPatient(
  db: DatabaseState,
  data: Omit<Admission, 'id' | 'status'>,
  doctorProfileId: string
): DatabaseState {
  const adId = 'adm-' + genId();

  // Find next queue sequence selection
  const existingQueueNums = db.admissions
    .map(a => a.queueNumber || 0)
    .filter(n => n > 0);
  const maxQueueNum = existingQueueNums.length > 0 ? Math.max(...existingQueueNums) : 100;
  const nextQueueNum = maxQueueNum + 1;
  const nextQueueToken = `Q-${nextQueueNum}`;

  const newAdmission: Admission = {
    ...data,
    id: adId,
    status: 'Admitted',
    queueToken: nextQueueToken,
    queueNumber: nextQueueNum
  };

  // Find nurse default in department
  const dept = db.departments.find(d => d.id === data.departmentId);
  const matchedNurse = db.nurses.find(n => n.departmentId === data.departmentId) || db.nurses[0];
  const matchedNurseProfile = db.profiles.find(p => p.id === matchedNurse?.profileId);

  // Find doctor specialist in department or specific selected doctor
  const doc = db.doctors.find(d => d.profileId === doctorProfileId) || db.doctors[0];
  const docProfile = db.profiles.find(p => p.id === doc?.profileId);

  // Create Assignment
  const newAssignment: DoctorAssignment = {
    id: 'asg-' + genId(),
    admissionId: adId,
    doctorId: doc.id,
    assignedAt: new Date().toISOString(),
    notes: `Initial triage entry. Ward: ${data.ward}, Bed: ${data.bedNumber}, Queue: ${nextQueueToken}. Reason: ${data.reason}`
  };

  // Create notifications
  const notifNurse: SystemNotification = {
    id: genId(),
    userRole: 'Nurse',
    message: `New Admission (${nextQueueToken}): Patient admitted in ${data.ward} (${data.bedNumber}) for ${dept?.name || 'General Medicine'}. Vitals monitoring needed. Priority Sequence #${nextQueueNum}.`,
    type: 'Assignment',
    isRead: false,
    createdAt: new Date().toISOString()
  };

  const notifDoctor: SystemNotification = {
    id: genId(),
    userRole: 'Doctor',
    message: `Patient Assigned (${nextQueueToken}): You are assigned to newly admitted patient in ${data.ward}, Bed ${data.bedNumber} with priority sequence #${nextQueueNum}.`,
    type: 'Assignment',
    isRead: false,
    createdAt: new Date().toISOString()
  };

  const updated = {
    ...db,
    admissions: [newAdmission, ...db.admissions],
    doctorAssignments: [newAssignment, ...db.doctorAssignments],
    notifications: [notifNurse, notifDoctor, ...db.notifications]
  };

  saveDatabase(updated);
  return updated;
}

export function handleAddDiagnosis(
  db: DatabaseState,
  admissionId: string,
  doctorProfileId: string,
  diagnosisText: string,
  diseaseCategory: DiseaseCategory,
  treatmentPlan: string
): DatabaseState {
  const diagId = 'diag-' + genId();
  const doc = db.doctors.find(d => d.profileId === doctorProfileId) || db.doctors[0];
  const admission = db.admissions.find(a => a.id === admissionId);
  const patient = db.patients.find(p => p.id === admission?.patientId);

  const newDiagnosis: Diagnosis = {
    id: diagId,
    admissionId,
    doctorId: doc.id,
    diagnosisText,
    diseaseCategory,
    treatmentPlan,
    diagnosedAt: new Date().toISOString()
  };

  let updatedNotifications = [...db.notifications];
  let updatedReferrals = [...db.referrals];
  let updatedSmsLogs = [...db.smsLogs];

  // 1. Process Referral Rules (Feature 6)
  const rule = db.referralRules.find(r => r.diseaseCategory === diseaseCategory && r.enabled);
  if (rule) {
    // Determine Target Dept
    const targetDept = db.departments.find(d => d.id === rule.departmentId);
    
    // Assign Oncologist / Specialist (Feature 6)
    // Find a doctor in that department
    const targetDoc = db.doctors.find(d => d.departmentId === rule.departmentId) || db.doctors[0];
    const targetNurse = db.nurses.find(n => n.departmentId === rule.departmentId) || db.nurses[0];

    const targetDocProfile = db.profiles.find(p => p.id === targetDoc?.profileId);
    const targetNurseProfile = db.profiles.find(p => p.id === targetNurse?.profileId);

    const refId = 'ref-' + genId();
    const newReferral: Referral = {
      id: refId,
      admissionId,
      sourceDepartmentId: admission?.departmentId || 'dept-gen',
      targetDepartmentId: rule.departmentId,
      assignedDoctorId: targetDoc.id,
      assignedNurseId: targetNurse.id,
      reason: `Auto-Referral triggered for Diagnosis: ${diagnosisText}. ${rule.ruleDescription}`,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    updatedReferrals.unshift(newReferral);

    // Nurse Alert & Doctor Alert (Feature 9)
    updatedNotifications.unshift({
      id: genId(),
      userRole: 'Nurse',
      message: `Referral Created: Patient ${patient?.fullName || 'Patient'} auto-referred to ${targetDept?.name || 'Specialty Wing'}. Please coordinate bed handover.`,
      type: 'Referral',
      isRead: false,
      createdAt: new Date().toISOString()
    });

    updatedNotifications.unshift({
      id: genId(),
      userRole: 'Doctor',
      message: `Referral Transfer: Patient ${patient?.fullName || 'Patient'} auto-referred to Dept ${targetDept?.name || 'Oncology'}. Assigned specialist: ${targetDocProfile?.fullName || 'Doctor'}.`,
      type: 'Referral',
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  // 2. Process SMS reminders for chronic disease classifications (Feature 5)
  const chronicDiseases: DiseaseCategory[] = ['Cancer', 'HIV/AIDS', 'Diabetes', 'Cardiology', 'Maternity'];
  if (chronicDiseases.includes(diseaseCategory) && patient) {
    const reminderDate = new Date();
    reminderDate.setDate(reminderDate.getDate() + 14); // 2 weeks appointment
    const dateStr = reminderDate.toISOString().split('T')[0];

    const lang = patient.preferredLanguage || 'English';
    let smsMessage = '';

    if (lang === 'Swahili') {
      const swahiliDiseaseMap: Record<string, string> = {
        'Cancer': 'Saratani',
        'HIV/AIDS': 'VVU/UKIMWI',
        'Diabetes': 'Kisukari',
        'Cardiology': 'Magonjwa ya Moyo',
        'Maternity': 'Uzazi na Ukaguzi wa Mimba'
      };
      const translatedDisease = swahiliDiseaseMap[diseaseCategory] || diseaseCategory;
      smsMessage = `AfyaTech Kikumbusho: Ndugu ${patient.fullName}, una miadi na daktari mtaalamu tarehe ${dateStr} kwa ajili ya uchunguzi wako wa ${translatedDisease}. Tafadhali jibu na OK ili kuthibitisha. Simu ya dharura: +254 711 000111. KWA HUDUMA YA DHARURA YA HARAKA AU AMBULANSI, PIGA SIMU KWA 24/7: +254 700 999111.`;
    } else {
      smsMessage = `AfyaTech Remind: Dear ${patient.fullName}, you have an appointment with your specialist on ${dateStr} for your ${diseaseCategory} check-up. Please reply with OK to confirm. Help-line: +254 711 000111. FOR IMMEDIATE AMBULANCE OR EMERGENCY HELP, CALL US 24/7 AT +254 700 999111.`;
    }

    const newSms: OutpatientSmsLog = {
      id: 'sms-' + genId(),
      patientName: patient.fullName,
      phone: patient.phone,
      diseaseCategory,
      message: smsMessage,
      sentAt: new Date().toISOString()
    };

    updatedSmsLogs.unshift(newSms);

    // Notify Pharmacist / nurses about chronic patient
    updatedNotifications.unshift({
      id: genId(),
      userRole: 'Admin',
      message: `SMS Sent (${lang}): Appointment reminder dispatched to ${patient.fullName} for chronic tracking (${diseaseCategory}).`,
      type: 'System',
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  const updated = {
    ...db,
    diagnoses: [newDiagnosis, ...db.diagnoses],
    referrals: updatedReferrals,
    notifications: updatedNotifications,
    smsLogs: updatedSmsLogs
  };

  saveDatabase(updated);
  return updated;
}

export function handlePrescribeMedication(
  db: DatabaseState,
  admissionId: string,
  doctorProfileId: string,
  drugId: string,
  dosage: string,
  frequency: string,
  durationDays: number,
  instructions: string
): DatabaseState {
  const medId = 'med-' + genId();
  const doc = db.doctors.find(d => d.profileId === doctorProfileId) || db.doctors[0];
  const admission = db.admissions.find(a => a.id === admissionId);
  const patient = db.patients.find(p => p.id === admission?.patientId);
  const drug = db.drugInventory.find(d => d.id === drugId);

  const newMedication: Medication = {
    id: medId,
    admissionId,
    doctorId: doc.id,
    drugId,
    dosage,
    frequency,
    durationDays,
    instructions,
    prescribedAt: new Date().toISOString()
  };

  // Generate Schedules automatically (Feature 8)
  const dosesPerDay = getFrequencyCountPerDay(frequency);
  const totalDoses = dosesPerDay * durationDays;
  const newSchedules: MedicationSchedule[] = [];

  const now = new Date();
  let scheduleTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0, 0); // start at 8 am

  for (let i = 0; i < totalDoses; i++) {
    // Distribute throughout the days
    // If 1 time daily -> every 24 hours
    // If 2 times -> every 12 hours (e.g. 08:00, 20:00)
    // If 3 times -> every 8 hours (e.g. 08:00, 14:00, 20:00)
    const intervalHours = 24 / dosesPerDay;
    const offsetHours = i * intervalHours;
    
    const doseTime = new Date(scheduleTime.getTime() + offsetHours * 3600 * 1000);

    newSchedules.push({
      id: 'sched-' + genId(),
      medicationId: medId,
      scheduledTime: doseTime.toISOString(),
      status: 'Pending',
      administeredByNurseId: null,
      administeredAt: null
    });
  }

  // Create Medication Alert for Nurse
  const notifNurse: SystemNotification = {
    id: genId(),
    userRole: 'Nurse',
    message: `Medication Prescribed: ${drug?.name || 'Drug'} (${dosage}, ${frequency} for ${durationDays} days) prescribed for patient ${patient?.fullName || 'Patient'}. Schedule generated.`,
    type: 'Medication',
    isRead: false,
    createdAt: new Date().toISOString()
  };

  // Decrease stock preview or trigger low-stock alerts
  let updatedNotifications = [notifNurse, ...db.notifications];
  
  if (drug) {
    const projectedRemaining = drug.stockLevel - totalDoses;
    if (projectedRemaining <= drug.minStockLevel) {
      updatedNotifications.unshift({
        id: genId(),
        userRole: 'Pharmacist',
        message: `Low Stock Forecast: Prescribed medication ${drug.name} will draw inventory down to ${projectedRemaining} (Min safety level: ${drug.minStockLevel} units). Refill suggested.`,
        type: 'Inventory',
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }
  }

  const updated = {
    ...db,
    medications: [newMedication, ...db.medications],
    medicationSchedules: [...newSchedules, ...db.medicationSchedules],
    notifications: updatedNotifications
  };

  saveDatabase(updated);
  return updated;
}

export function handleRecordVitals(
  db: DatabaseState,
  admissionId: string,
  nurseProfileId: string,
  temperature: number,
  bloodPressure: string,
  pulseRate: number,
  weight: number,
  oxygenSaturation: number
): DatabaseState {
  const nrSelected = db.nurses.find(n => n.profileId === nurseProfileId) || db.nurses[0];
  const admission = db.admissions.find(a => a.id === admissionId);
  const patient = db.patients.find(p => p.id === admission?.patientId);

  const newVitals: VitalRecord = {
    id: 'vit-' + genId(),
    admissionId,
    nurseId: nrSelected?.id || 'ns-1',
    temperature,
    bloodPressure,
    pulseRate,
    weight,
    oxygenSaturation,
    recordedAt: new Date().toISOString()
  };

  // Dynamic clinical warnings based on vitals recorded
  let updatedNotifications = [...db.notifications];
  if (temperature > 38.5) {
    updatedNotifications.unshift({
      id: genId(),
      userRole: 'Doctor',
      message: `Hyperthermia Warning: Patient ${patient?.fullName || 'Patient'} has recorded critical temperature: ${temperature}°C. Assigned clinician alerted.`,
      type: 'Vitals',
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }
  if (oxygenSaturation < 92) {
    updatedNotifications.unshift({
      id: genId(),
      userRole: 'Doctor',
      message: `Oxygen Desaturation: Patient ${patient?.fullName || 'Patient'} SpO2 dropped to ${oxygenSaturation}%. Immediate assessment recommended.`,
      type: 'Vitals',
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  const updated = {
    ...db,
    vitalRecords: [newVitals, ...db.vitalRecords],
    notifications: updatedNotifications
  };

  saveDatabase(updated);
  return updated;
}

export function handleAdministerMedication(
  db: DatabaseState,
  scheduleId: string,
  nurseProfileId: string
): DatabaseState {
  const nrSelected = db.nurses.find(n => n.profileId === nurseProfileId) || db.nurses[0];
  const nurseName = db.profiles.find(p => p.id === nurseProfileId)?.fullName || 'Sister Grace';
  
  const updatedSchedules = db.medicationSchedules.map(item => {
    if (item.id === scheduleId) {
      return {
        ...item,
        status: 'Administered' as const,
        administeredByNurseId: nrSelected?.id || 'ns-1',
        administeredAt: new Date().toISOString()
      };
    }
    return item;
  });

  // Decrease stock in drug inventory
  const schedule = db.medicationSchedules.find(s => s.id === scheduleId);
  const medication = db.medications.find(m => m.id === schedule?.medicationId);
  let updatedInventory = [...db.drugInventory];
  let updatedNotifications = [...db.notifications];

  if (medication) {
    updatedInventory = db.drugInventory.map(drug => {
      if (drug.id === medication.drugId) {
        const afterUsage = Math.max(0, drug.stockLevel - 1);
        
        // Stock warning trigger
        if (afterUsage <= drug.minStockLevel) {
          updatedNotifications.unshift({
            id: genId(),
            userRole: 'Pharmacist',
            message: `Low Stock Alert: ${drug.name} level is at ${afterUsage} units (Threshold: ${drug.minStockLevel}). Dispensing ongoing.`,
            type: 'Inventory',
            isRead: false,
            createdAt: new Date().toISOString()
          });
        }

        return {
          ...drug,
          stockLevel: afterUsage
        };
      }
      return drug;
    });

    // Record Dispensation automatically if not already registered
    const patientAd = db.admissions.find(a => a.id === medication.admissionId);
    if (patientAd) {
      const newDispense: DispensedDrug = {
        id: 'disp-' + genId(),
        drugId: medication.drugId,
        patientId: patientAd.patientId,
        pharmacistId: 'user-pharmacist-1',
        quantity: 1,
        dispensedAt: new Date().toISOString(),
        status: 'Dispensed'
      };
      db.dispensedDrugs.unshift(newDispense);
    }
  }

  // Notify of administration
  const drugName = medication ? (db.drugInventory.find(d => d.id === medication.drugId)?.name || 'Medication') : 'Medication';
  updatedNotifications.unshift({
    id: genId(),
    userRole: 'Doctor',
    message: `Medication Log: ${drugName} administered successfully by ${nurseName} to Bed Patient.`,
    type: 'Medication',
    isRead: false,
    createdAt: new Date().toISOString()
  });

  const updated = {
    ...db,
    medicationSchedules: updatedSchedules,
    drugInventory: updatedInventory,
    notifications: updatedNotifications
  };

  saveDatabase(updated);
  return updated;
}

export function handleRestockDrug(db: DatabaseState, drugId: string, amount: number): DatabaseState {
  const updatedInventory = db.drugInventory.map(d => {
    if (d.id === drugId) {
      return {
        ...d,
        stockLevel: d.stockLevel + amount
      };
    }
    return d;
  });

  const drug = db.drugInventory.find(item => item.id === drugId);
  const updatedNotifications = [
    {
      id: genId(),
      userRole: 'Pharmacist' as UserRole,
      message: `Inventory Restocked: ${drug?.name} credited with +${amount} capsules/units. Level: ${drug ? drug.stockLevel + amount : amount}.`,
      type: 'Inventory' as const,
      isRead: false,
      createdAt: new Date().toISOString()
    },
    ...db.notifications
  ];

  const updated = {
    ...db,
    drugInventory: updatedInventory,
    notifications: updatedNotifications
  };

  saveDatabase(updated);
  return updated;
}

export function handleDispenseDrugDirect(
  db: DatabaseState,
  drugId: string,
  patientId: string,
  quantity: number
): DatabaseState {
  const drug = db.drugInventory.find(d => d.id === drugId);
  const patient = db.patients.find(p => p.id === patientId);

  let updatedInventory = db.drugInventory.map(d => {
    if (d.id === drugId) {
      return {
        ...d,
        stockLevel: Math.max(0, d.stockLevel - quantity)
      };
    }
    return d;
  });

  const newDispensation: DispensedDrug = {
    id: 'disp-' + genId(),
    drugId,
    patientId,
    pharmacistId: 'user-pharmacist-1',
    quantity,
    dispensedAt: new Date().toISOString(),
    status: 'Dispensed'
  };

  const updatedNotifications = [
    {
      id: genId(),
      userRole: 'Pharmacist' as UserRole,
      message: `Dispensed Drug: ${quantity} units of ${drug?.name} handed to Patient ${patient?.fullName || 'Walk-in'}.`,
      type: 'Inventory' as const,
      isRead: false,
      createdAt: new Date().toISOString()
    },
    ...db.notifications
  ];

  const updated = {
    ...db,
    drugInventory: updatedInventory,
    dispensedDrugs: [newDispensation, ...db.dispensedDrugs],
    notifications: updatedNotifications
  };

  saveDatabase(updated);
  return updated;
}

export function handleUpdateReferralRules(
  db: DatabaseState,
  rules: ReferralRule[]
): DatabaseState {
  const updated = {
    ...db,
    referralRules: rules
  };
  saveDatabase(updated);
  return updated;
}

export function handleDischargePatient(db: DatabaseState, admissionId: string): DatabaseState {
  const updatedAdmissions = db.admissions.map(adm => {
    if (adm.id === admissionId) {
      return {
        ...adm,
        status: 'Discharged' as const
      };
    }
    return adm;
  });

  const admission = db.admissions.find(a => a.id === admissionId);
  const patient = db.patients.find(p => p.id === admission?.patientId);

  const updatedNotifications = [
    {
      id: genId(),
      userRole: 'Admin' as UserRole,
      message: `System Alert: Patient ${patient?.fullName || 'Patient'} successfully discharged from ward and cleared from medical dashboard.`,
      type: 'System' as const,
      isRead: false,
      createdAt: new Date().toISOString()
    },
    ...db.notifications
  ];

  const updated = {
    ...db,
    admissions: updatedAdmissions,
    notifications: updatedNotifications
  };

  saveDatabase(updated);
  return updated;
}

export function handleManualSendSms(
  db: DatabaseState,
  patientId: string,
  diseaseCategory: DiseaseCategory,
  language: 'English' | 'Swahili'
): DatabaseState {
  const patient = db.patients.find(p => p.id === patientId);
  if (!patient) return db;

  const reminderDate = new Date();
  reminderDate.setDate(reminderDate.getDate() + 14); // 2 weeks appointment
  const dateStr = reminderDate.toISOString().split('T')[0];

  let smsMessage = '';
  if (language === 'Swahili') {
    const swahiliDiseaseMap: Record<string, string> = {
      'Cancer': 'Saratani',
      'HIV/AIDS': 'VVU/UKIMWI',
      'Diabetes': 'Kisukari',
      'Cardiology': 'Magonjwa ya Moyo',
      'Maternity': 'Uzazi na Ukaguzi wa Mimba'
    };
    const translatedDisease = swahiliDiseaseMap[diseaseCategory] || diseaseCategory;
    smsMessage = `AfyaTech Kikumbusho: Ndugu ${patient.fullName}, una miadi na daktari mtaalamu tarehe ${dateStr} kwa ajili ya uchunguzi wako wa ${translatedDisease}. Tafadhali jibu na OK ili kuthibitisha. Simu ya dharura: +254 711 000111. KWA HUDUMA YA DHARURA YA HARAKA AU AMBULANSI, PIGA SIMU KWA 24/7: +254 700 999111.`;
  } else {
    smsMessage = `AfyaTech Remind: Dear ${patient.fullName}, you have an appointment with your specialist on ${dateStr} for your ${diseaseCategory} check-up. Please reply with OK to confirm. Help-line: +254 711 000111. FOR IMMEDIATE AMBULANCE OR EMERGENCY HELP, CALL US 24/7 AT +254 700 999111.`;
  }

  const newSms: OutpatientSmsLog = {
    id: 'sms-' + genId(),
    patientName: patient.fullName,
    phone: patient.phone,
    diseaseCategory,
    message: smsMessage,
    sentAt: new Date().toISOString()
  };

  const updatedSmsLogs = [newSms, ...db.smsLogs];
  const updatedNotifications = [
    {
      id: genId(),
      userRole: 'Admin' as UserRole,
      message: `Manual SMS Sent (${language}): Appointment reminder dispatched to ${patient.fullName} for chronic tracking (${diseaseCategory}).`,
      type: 'System' as const,
      isRead: false,
      createdAt: new Date().toISOString()
    },
    ...db.notifications
  ];

  const updated = {
    ...db,
    smsLogs: updatedSmsLogs,
    notifications: updatedNotifications
  };

  saveDatabase(updated);
  return updated;
}

export function handleTriggerEmergency(
  db: DatabaseState,
  senderName: string,
  senderRole: string,
  alertMessage: string
): DatabaseState {
  const newNotification: SystemNotification = {
    id: genId(),
    userRole: 'All' as const,
    message: `🚨 CRISIS ALERT: ${alertMessage} (Requested by ${senderName} - ${senderRole})`,
    type: 'System' as const,
    isRead: false,
    createdAt: new Date().toISOString()
  };

  const updated = {
    ...db,
    notifications: [newNotification, ...db.notifications]
  };

  saveDatabase(updated);
  return updated;
}
