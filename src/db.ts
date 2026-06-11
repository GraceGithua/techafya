/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import {
  Profile,
  Department,
  Patient,
  Admission,
  StaffAttendance,
  DoctorAssignment,
  Diagnosis,
  Referral,
  VitalRecord,
  Nurse,
  Doctor,
  Medication,
  MedicationSchedule,
  DrugInventory,
  DispensedDrug,
  SystemNotification,
  ReferralRule,
  OutpatientSmsLog,
  DiseaseCategory,
  UserRole
} from './types';

export interface DatabaseState {
  profiles: Profile[];
  departments: Department[];
  patients: Patient[];
  admissions: Admission[];
  staffAttendance: StaffAttendance[];
  doctorAssignments: DoctorAssignment[];
  diagnoses: Diagnosis[];
  referrals: Referral[];
  vitalRecords: VitalRecord[];
  nurses: Nurse[];
  doctors: Doctor[];
  medications: Medication[];
  medicationSchedules: MedicationSchedule[];
  drugInventory: DrugInventory[];
  dispensedDrugs: DispensedDrug[];
  notifications: SystemNotification[];
  referralRules: ReferralRule[];
  smsLogs: OutpatientSmsLog[];
}

const SEED_PROFILES: Profile[] = [
  {
    id: 'user-admin-1',
    fullName: 'Dr. Jane Mwangi',
    email: 'admin@afyatech.com',
    role: 'Admin',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    phone: '+254 711 000111',
    status: 'Online'
  },
  {
    id: 'user-receptionist-1',
    fullName: 'Clara Koech',
    email: 'reception@afyatech.com',
    role: 'Receptionist',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
    phone: '+254 722 000222',
    status: 'Online'
  },
  {
    id: 'user-doctor-1',
    fullName: 'Dr. Samuel Odhiambo',
    email: 'doctor.samuel@afyatech.com',
    role: 'Doctor',
    avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150',
    phone: '+254 733 000333',
    status: 'Online'
  },
  {
    id: 'user-doctor-2',
    fullName: 'Dr. Sarah Carter',
    email: 'doctor.sarah@afyatech.com',
    role: 'Doctor',
    avatarUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150',
    phone: '+254 733 000444',
    status: 'Online'
  },
  {
    id: 'user-nurse-1',
    fullName: 'Sister Grace Wanjiku',
    email: 'nurse.grace@afyatech.com',
    role: 'Nurse',
    avatarUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?w=150',
    phone: '+254 744 000555',
    status: 'Online'
  },
  {
    id: 'user-nurse-2',
    fullName: 'Nurse James Kiprop',
    email: 'nurse.james@afyatech.com',
    role: 'Nurse',
    avatarUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150',
    phone: '+254 744 000666',
    status: 'Online'
  },
  {
    id: 'user-pharmacist-1',
    fullName: 'Patrick Njoroge',
    email: 'pharmacy@afyatech.com',
    role: 'Pharmacist',
    avatarUrl: 'https://images.unsplash.com/photo-1563132337-f159f484226c?w=150',
    phone: '+254 755 000777',
    status: 'Online'
  }
];

const SEED_DEPARTMENTS: Department[] = [
  { id: 'dept-gen', name: 'General Medicine', code: 'GEN', description: 'Outpatient & General Medical Services', headDoctorId: 'user-doctor-2' },
  { id: 'dept-onc', name: 'Oncology Department', code: 'ONC', description: 'Cancer Care & Chemotherapy Unit', headDoctorId: 'user-doctor-1' },
  { id: 'dept-hiv', name: 'HIV Clinic', code: 'HIV', description: '综合 Comprehensive Care Center', headDoctorId: 'user-doctor-2' },
  { id: 'dept-inf', name: 'Infectious Diseases Unit', code: 'INF', description: 'Malaria, TB & Isolation Protocols', headDoctorId: 'user-doctor-1' },
  { id: 'dept-cardio', name: 'Cardiology Unit', code: 'CAR', description: 'Heart & Cardiovascular Management', headDoctorId: 'user-doctor-2' },
  { id: 'dept-peds', name: 'Pediatrics Department', code: 'PED', description: 'Infant and Child Specialized Clinic', headDoctorId: 'user-doctor-2' },
  { id: 'dept-mat', name: 'Maternity Department', code: 'MAT', description: 'Antenatal, Delivery & Postnatal Care', headDoctorId: 'user-doctor-1' }
];

const SEED_PATIENTS: Patient[] = [
  {
    id: 'AFYA-2026-000001',
    fullName: 'John Kamau Kinuthia',
    dob: '1978-04-12',
    gender: 'Male',
    phone: '+254 721 112233',
    address: 'Kileleshwa Estate, Nairobi',
    nationalId: '12345678',
    insuranceInfo: 'NHIF Gold - Policy #8829-X',
    emergencyContact: {
      name: 'Mary Wambui Kamau',
      phone: '+254 721 998877',
      relationship: 'Spouse'
    },
    preferredLanguage: 'English',
    createdAt: '2026-06-01T08:00:00Z'
  },
  {
    id: 'AFYA-2026-000002',
    fullName: 'Alice Achieng Otieno',
    dob: '1992-11-23',
    gender: 'Female',
    phone: '+254 731 223344',
    address: 'Milimani Estate, Kisumu',
    nationalId: '87654321',
    insuranceInfo: 'Jubilee Insurance Standard #ACB-9192',
    emergencyContact: {
      name: 'Fredrick Otieno',
      phone: '+254 731 556677',
      relationship: 'Brother'
    },
    preferredLanguage: 'Swahili',
    createdAt: '2026-06-01T09:30:00Z'
  },
  {
    id: 'AFYA-2026-000003',
    fullName: 'Fatma Hassan Omar',
    dob: '1985-07-01',
    gender: 'Female',
    phone: '+254 712 334455',
    address: 'Nyali, Mombasa',
    nationalId: '11223344',
    insuranceInfo: 'Aetna Global Plan #AET-1004',
    emergencyContact: {
      name: 'Omar Hassan',
      phone: '+254 712 111111',
      relationship: 'Father'
    },
    preferredLanguage: 'Swahili',
    createdAt: '2026-06-02T10:15:00Z'
  },
  {
    id: 'AFYA-2026-000004',
    fullName: 'David Kibet Kipkosgei',
    dob: '2001-02-14',
    gender: 'Male',
    phone: '+254 724 445566',
    address: 'Kapsoya Estate, Eldoret',
    nationalId: '99887766',
    insuranceInfo: 'Cash Paying / NHIF Select',
    emergencyContact: {
      name: 'Susan Kosgei',
      phone: '+254 724 666777',
      relationship: 'Mother'
    },
    preferredLanguage: 'English',
    createdAt: '2026-06-02T14:40:00Z'
  }
];

const SEED_ADMISSIONS: Admission[] = [
  {
    id: 'adm-1',
    patientId: 'AFYA-2026-000001',
    admissionDate: '2026-06-01T10:00:00Z',
    ward: 'Medical Ward A',
    bedNumber: 'Bed 12',
    departmentId: 'dept-gen',
    reason: 'Severe persistent high-grade fever and body joint pains',
    status: 'Admitted',
    queueToken: 'Q-101',
    queueNumber: 101
  },
  {
    id: 'adm-2',
    patientId: 'AFYA-2026-000002',
    admissionDate: '2026-06-02T12:00:00Z',
    ward: 'Maternity Ward',
    bedNumber: 'Bed 2A',
    departmentId: 'dept-mat',
    reason: 'Pre-delivery maternal observation for elevated blood pressure',
    status: 'Admitted',
    queueToken: 'Q-102',
    queueNumber: 102
  }
];

const SEED_DOCTORS: Doctor[] = [
  { id: 'doc-1', profileId: 'user-doctor-1', departmentId: 'dept-onc', specialty: 'Oncologist Specialist', onDuty: true },
  { id: 'doc-2', profileId: 'user-doctor-2', departmentId: 'dept-gen', specialty: 'General Practitioner', onDuty: true }
];

const SEED_NURSES: Nurse[] = [
  { id: 'ns-1', profileId: 'user-nurse-1', departmentId: 'dept-gen', shift: 'Morning', onDuty: true },
  { id: 'ns-2', profileId: 'user-nurse-2', departmentId: 'dept-onc', shift: 'Morning', onDuty: true }
];

const SEED_DOCTOR_ASSIGNMENTS: DoctorAssignment[] = [
  {
    id: 'asg-1',
    admissionId: 'adm-1',
    doctorId: 'doc-2',
    assignedAt: '2026-06-01T10:30:00Z',
    notes: 'Assigning to Dr. Samuel for primary investigation of acute symptoms.'
  },
  {
    id: 'asg-2',
    admissionId: 'adm-2',
    doctorId: 'doc-2',
    assignedAt: '2026-06-02T12:30:00Z',
    notes: 'Assigning to Dr. Sarah Carter for maternal observation and vitals monitoring.'
  }
];

const SEED_DIAGNOSES: Diagnosis[] = [
  {
    id: 'diag-1',
    admissionId: 'adm-1',
    doctorId: 'doc-2',
    diagnosisText: 'Plasmodium Falciparum infection with standard fever profile',
    diseaseCategory: 'Malaria',
    treatmentPlan: 'Prescribed full course of Artemether-Lumefantrine. 2 rounds daily. Hydrate and monitor vitals.',
    diagnosedAt: '2026-06-01T14:00:00Z'
  }
];

const SEED_REFERRALS: Referral[] = [
  {
    id: 'ref-1',
    admissionId: 'adm-1',
    sourceDepartmentId: 'dept-gen',
    targetDepartmentId: 'dept-inf',
    assignedDoctorId: 'doc-1',
    assignedNurseId: 'ns-1',
    reason: 'Auto-referral rule triggered by Malaria diagnosis: Transfer to Infectious Diseases Unit',
    status: 'Completed',
    createdAt: '2026-06-01T14:05:00Z'
  }
];

const SEED_VITALS: VitalRecord[] = [
  {
    id: 'vit-1',
    admissionId: 'adm-1',
    nurseId: 'ns-1',
    temperature: 39.1,
    bloodPressure: '128/84',
    pulseRate: 98,
    weight: 74,
    oxygenSaturation: 96,
    recordedAt: '2026-06-01T11:00:00Z'
  },
  {
    id: 'vit-2',
    admissionId: 'adm-1',
    nurseId: 'ns-1',
    temperature: 37.8,
    bloodPressure: '120/80',
    pulseRate: 84,
    weight: 74,
    oxygenSaturation: 98,
    recordedAt: '2026-06-02T08:00:00Z'
  },
  {
    id: 'vit-3',
    admissionId: 'adm-2',
    nurseId: 'ns-1',
    temperature: 36.7,
    bloodPressure: '138/92',
    pulseRate: 78,
    weight: 68,
    oxygenSaturation: 99,
    recordedAt: '2026-06-02T13:00:00Z'
  }
];

const SEED_MEDICATIONS: Medication[] = [
  {
    id: 'med-1',
    admissionId: 'adm-1',
    doctorId: 'doc-2',
    drugId: 'drug-3', // Artemether/Lumefantrine
    dosage: '1 Tablet',
    frequency: '2 times daily',
    durationDays: 3,
    instructions: 'Take strictly after heavy meals',
    prescribedAt: '2026-06-01T14:10:00Z'
  }
];

const SEED_MEDICATION_SCHEDULES: MedicationSchedule[] = [
  { id: 'sched-1', medicationId: 'med-1', scheduledTime: '2026-06-01T20:00:00Z', status: 'Administered', administeredByNurseId: 'ns-1', administeredAt: '2026-06-01T20:05:00Z' },
  { id: 'sched-2', medicationId: 'med-1', scheduledTime: '2026-06-02T08:00:00Z', status: 'Administered', administeredByNurseId: 'ns-1', administeredAt: '2026-06-02T08:15:00Z' },
  { id: 'sched-3', medicationId: 'med-1', scheduledTime: '2026-06-02T20:00:00Z', status: 'Pending', administeredByNurseId: null, administeredAt: null },
  { id: 'sched-4', medicationId: 'med-1', scheduledTime: '2026-06-03T08:00:00Z', status: 'Pending', administeredByNurseId: null, administeredAt: null },
  { id: 'sched-5', medicationId: 'med-1', scheduledTime: '2026-06-03T20:00:00Z', status: 'Pending', administeredByNurseId: null, administeredAt: null }
];

const SEED_DRUG_INVENTORY: DrugInventory[] = [
  { id: 'drug-1', name: 'Paracetamol 500mg', genericName: 'Acetaminophen', category: 'Analgesics', stockLevel: 2450, minStockLevel: 250, expiryDate: '2027-12-01', unitPrice: 5.00 },
  { id: 'drug-2', name: 'Dolutegravir 50mg', genericName: 'Dolutegravir', category: 'Antiretrovirals', stockLevel: 180, minStockLevel: 200, expiryDate: '2026-10-15', unitPrice: 45.00 }, // Low stock!
  { id: 'drug-3', name: 'Lumartem (Artemether 80mg / Lumefantrine 480mg)', genericName: 'Artemether + Lumefantrine', category: 'Antimalarials', stockLevel: 420, minStockLevel: 100, expiryDate: '2027-05-18', unitPrice: 15.00 },
  { id: 'drug-4', name: 'Humulin R Insulin 100 IU', genericName: 'Insulin Soluble', category: 'Antidiabetics', stockLevel: 65, minStockLevel: 50, expiryDate: '2026-11-30', unitPrice: 75.00 },
  { id: 'drug-5', name: 'Doxorubicin HCl 50mg', genericName: 'Doxorubicin', category: 'Oncology Chemotherapeutic', stockLevel: 15, minStockLevel: 30, expiryDate: '2026-08-01', unitPrice: 320.00 }, // Low Stock!
  { id: 'drug-6', name: 'Atenolol 50mg', genericName: 'Atenolol', category: 'Beta-blockers', stockLevel: 550, minStockLevel: 120, expiryDate: '2028-01-10', unitPrice: 12.00 }
];

const SEED_DISPENSED_DRUGS: DispensedDrug[] = [
  { id: 'disp-1', drugId: 'drug-3', patientId: 'AFYA-2026-000001', pharmacistId: 'user-pharmacist-1', quantity: 6, dispensedAt: '2026-06-01T14:30:00Z', status: 'Dispensed' }
];

const SEED_ATTENDANCE: StaffAttendance[] = [
  { id: 'att-1', staffId: 'user-admin-1', fullName: 'Dr. Jane Mwangi', role: 'Admin', clockIn: '2026-06-03T07:30:00Z', clockOut: null, date: '2026-06-03', status: 'Clocked In' },
  { id: 'att-2', staffId: 'user-receptionist-1', fullName: 'Clara Koech', role: 'Receptionist', clockIn: '2026-06-03T07:45:00Z', clockOut: null, date: '2026-06-03', status: 'Clocked In' },
  { id: 'att-3', staffId: 'user-doctor-1', fullName: 'Dr. Samuel Odhiambo', role: 'Doctor', clockIn: '2026-06-03T08:00:00Z', clockOut: null, date: '2026-06-03', status: 'Clocked In' },
  { id: 'att-4', staffId: 'user-nurse-1', fullName: 'Sister Grace Wanjiku', role: 'Nurse', clockIn: '2026-06-03T07:55:00Z', clockOut: null, date: '2026-06-03', status: 'Clocked In' },
  { id: 'att-5', staffId: 'user-pharmacist-1', fullName: 'Patrick Njoroge', role: 'Pharmacist', clockIn: '2026-06-03T08:10:00Z', clockOut: null, date: '2026-06-03', status: 'Clocked In' }
];

const SEED_NOTIFICATIONS: SystemNotification[] = [
  { id: 'not-1', userRole: 'Nurse', message: 'Urgent: Medication Paracetamol dose scheduled for Patient Room Bed 12.', type: 'Medication', isRead: false, createdAt: '2026-06-03T14:15:00Z' },
  { id: 'not-2', userRole: 'Nurse', message: 'Assignment: New patient Alice Achieng admitted in Maternity Bed 2A is assigned to Obstetrical duty.', type: 'Assignment', isRead: false, createdAt: '2026-06-03T12:05:00Z' },
  { id: 'not-3', userRole: 'Pharmacist', message: 'Stock Warning: Doxorubicin HCl 50mg is below the recommended safety limit (15 units remaining).', type: 'Inventory', isRead: false, createdAt: '2026-06-03T08:30:00Z' },
  { id: 'not-4', userRole: 'Doctor', message: 'Referral Request: Patient John Kamau transferred to the Infectious Diseases Isolation Wing.', type: 'Referral', isRead: true, createdAt: '2026-06-01T14:05:00Z' }
];

const SEED_REFERRAL_RULES: ReferralRule[] = [
  { id: 'rule-onc', diseaseCategory: 'Cancer', departmentId: 'dept-onc', roleToAssign: 'Doctor', ruleDescription: 'Refer automatically to Oncology Department and assign default Oncologist.', enabled: true },
  { id: 'rule-hiv', diseaseCategory: 'HIV/AIDS', departmentId: 'dept-hiv', roleToAssign: 'Doctor', ruleDescription: 'Refer automatically to Comprehensive HIV Care Unit.', enabled: true },
  { id: 'rule-mal', diseaseCategory: 'Malaria', departmentId: 'dept-inf', roleToAssign: 'Nurse', ruleDescription: 'Transfer to Bed Protocol in Infectious Diseases Isolation Wing.', enabled: true },
  { id: 'rule-card', diseaseCategory: 'Cardiology', departmentId: 'dept-cardio', roleToAssign: 'Doctor', ruleDescription: 'Refer patient to Cardiology Intensive Ward with on-duty physician assigned.', enabled: true },
  { id: 'rule-peds', diseaseCategory: 'Pediatrics', departmentId: 'dept-peds', roleToAssign: 'Doctor', ruleDescription: 'Assign to Specialist Pediatric wing under age constraints.', enabled: true },
  { id: 'rule-mat', diseaseCategory: 'Maternity', departmentId: 'dept-mat', roleToAssign: 'Nurse', ruleDescription: 'Admit to Obstetric Observation Ward and assign obstetric nurse.', enabled: true }
];

const SEED_SMS_LOGS: OutpatientSmsLog[] = [
  { id: 'sms-1', patientName: 'Fatma Hassan Omar', phone: '+254 712 334455', diseaseCategory: 'Diabetes', message: 'Dear Fatma Hassan, this is a reminder for your bi-weekly Diabetes checkup on 2026-06-10 at Dr. Carter\'s suite. Please remember your fasting guidelines.', sentAt: '2026-06-03T11:20:00Z' }
];

export function padPatientsAndAdmissions(state: DatabaseState): DatabaseState {
  const currentInpatients = state.patients.filter(p => 
    state.admissions.some(a => a.patientId === p.id && a.status === 'Admitted')
  );
  const currentOutpatients = state.patients.filter(p => 
    !state.admissions.some(a => a.patientId === p.id && a.status === 'Admitted')
  );

  const targetInpatients = 25;
  const targetOutpatients = 47;

  if (currentInpatients.length >= targetInpatients && currentOutpatients.length >= targetOutpatients) {
    return state;
  }

  let patientsCopy = [...state.patients];
  let admissionsCopy = [...state.admissions];

  const firstNames = ['James', 'Sarah', 'Joseph', 'Grace', 'Emmanuel', 'Wanjiku', 'Mwangi', 'Otieno', 'Achieng', 'Kiprop', 'Kiprotich', 'Chebet', 'Nafula', 'Wafula', 'Njoroge', 'Kamau', 'Oluoch', 'Atieno', 'Muli', 'Mutua', 'Kioko', 'Waweru', 'Kariuki', 'Gathoni', 'Nyambura'];
  const lastNames = ['Ochieng', 'Odhiambo', 'Karanja', 'Maina', 'Githinji', 'Kariuki', 'Wambui', 'Nyangono', 'Omwamba', 'Kibet', 'Cheruiyot', 'Lagat', 'Kipruto', 'Wekesa', 'Simiyu', 'Nduku', 'Muthoni', 'Wangechi', 'Kimani', 'Njuguna', 'Mbugua'];
  const therapeuticWards = ['Medical Ward A', 'Medical Ward B', 'Surgical Ward', 'Pediatric Wing', 'Maternity Ward', 'Emergency Obs'];
  const clinicalReasons = [
    'Acute severe pneumonia with blood oxygen dip', 
    'Complicated urinary tract infection with high fever', 
    'Uncontrolled Type 2 Diabetes with ketosis', 
    'Post-operative recovery and clinical observation', 
    'Acute gastroenteritis with severe dehydration', 
    'Maternal monitoring for gestational hypertension', 
    'Severe acute malaria with neurological fatigue', 
    'Asthma exacerbation under respiratory watch'
  ];
  const depts = ['dept-gen', 'dept-inf', 'dept-mat', 'dept-onc'];
  const saccos = ['Afya SACCO Medical Fund', 'Harambee Health SACCO', 'Stima Emergency Fund SACCO', 'Mwalimu National Medical Pool', 'Limuru Agricultural Harvest Guild'];

  let inpatientCountNeeded = targetInpatients - currentInpatients.length;
  let outpatientCountNeeded = targetOutpatients - currentOutpatients.length;

  const getRand = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];
  const getRandNum = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  // Generate missing inpatients (with active admissions)
  for (let i = 0; i < inpatientCountNeeded; i++) {
    const idNum = 100000 + patientsCopy.length + 1;
    const pId = `AFYA-2026-${idNum}`;
    const name = `${getRand(firstNames)} ${getRand(lastNames)}`;
    const gender = Math.random() > 0.5 ? 'Male' : 'Female';
    const dobY = getRandNum(1945, 2022);
    const dobM = String(getRandNum(1, 12)).padStart(2, '0');
    const dobD = String(getRandNum(1, 28)).padStart(2, '0');
    const phone = `+254 7${getRandNum(10, 99)} ${getRandNum(100, 999)}${getRandNum(100, 999)}`;
    const address = `${getRand(['Kileleshwa', 'Milimani', 'Nyali', 'Langata', 'Westlands', 'Runda'])}, Kenya`;
    
    const newPatient: Patient = {
      id: pId,
      fullName: name,
      dob: `${dobY}-${dobM}-${dobD}`,
      gender,
      phone,
      address,
      nationalId: String(getRandNum(10000000, 99999999)),
      insuranceInfo: Math.random() > 0.5 ? 'NHIF Standard Cover' : 'Jubilee Medical Fund',
      emergencyContact: {
        name: `Emergency ${getRand(lastNames)}`,
        phone: `+254 7${getRandNum(10, 99)} 000111`,
        relationship: Math.random() > 0.5 ? 'Spouse' : 'Sibling'
      },
      preferredLanguage: Math.random() > 0.4 ? 'English' : 'Swahili',
      saccoBelonging: Math.random() > 0.5 ? getRand(saccos) : 'Individual / Cash Basis Only',
      dpaConsent: Math.random() > 0.2,
      createdAt: new Date(Date.now() - i * 3600000).toISOString()
    };

    const admId = `adm-gen-${patientsCopy.length + 1}`;
    const newAdmission: Admission = {
      id: admId,
      patientId: pId,
      admissionDate: new Date(Date.now() - i * 3600000).toISOString(),
      ward: getRand(therapeuticWards),
      bedNumber: `Bed ${getRandNum(10, 80)}`,
      departmentId: getRand(depts),
      reason: getRand(clinicalReasons),
      status: 'Admitted',
      queueToken: `Q-${getRandNum(200, 999)}`,
      queueNumber: getRandNum(200, 999)
    };

    patientsCopy.push(newPatient);
    admissionsCopy.push(newAdmission);
  }

  // Generate missing outpatients (without admissions)
  for (let i = 0; i < outpatientCountNeeded; i++) {
    const idNum = 100000 + patientsCopy.length + 1;
    const pId = `AFYA-2026-${idNum}`;
    const name = `${getRand(firstNames)} ${getRand(lastNames)}`;
    const gender = Math.random() > 0.5 ? 'Male' : 'Female';
    const dobY = getRandNum(1945, 2022);
    const dobM = String(getRandNum(1, 12)).padStart(2, '0');
    const dobD = String(getRandNum(1, 28)).padStart(2, '0');
    const phone = `+254 7${getRandNum(10, 99)} ${getRandNum(100, 999)}${getRandNum(100, 999)}`;
    const address = `${getRand(['Kileleshwa', 'Milimani', 'Nyali', 'Langata', 'Westlands', 'Runda'])}, Kenya`;

    const newPatient: Patient = {
      id: pId,
      fullName: name,
      dob: `${dobY}-${dobM}-${dobD}`,
      gender,
      phone,
      address,
      nationalId: String(getRandNum(10000000, 99999999)),
      insuranceInfo: 'Cash Paying Outpatient',
      emergencyContact: {
        name: `Emergency ${getRand(lastNames)}`,
        phone: `+254 7${getRandNum(10, 99)} 000111`,
        relationship: Math.random() > 0.5 ? 'Spouse' : 'Sibling'
      },
      preferredLanguage: Math.random() > 0.4 ? 'English' : 'Swahili',
      saccoBelonging: Math.random() > 0.5 ? getRand(saccos) : 'Individual / Cash Basis Only',
      dpaConsent: Math.random() > 0.2,
      createdAt: new Date(Date.now() - i * 7200000).toISOString()
    };

    patientsCopy.push(newPatient);
  }

  const updatedState = {
    ...state,
    patients: patientsCopy,
    admissions: admissionsCopy
  };

  saveDatabase(updatedState);
  return updatedState;
}

const STORAGE_KEY = 'afyatech_db_v1';

export function loadDatabase(): DatabaseState {
  try {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (rawData) {
      const parsed = JSON.parse(rawData);
      // Ensure all fields are preserved
      const baseState = {
        profiles: parsed.profiles || SEED_PROFILES,
        departments: parsed.departments || SEED_DEPARTMENTS,
        patients: parsed.patients || SEED_PATIENTS,
        admissions: parsed.admissions || SEED_ADMISSIONS,
        staffAttendance: parsed.staffAttendance || SEED_ATTENDANCE,
        doctorAssignments: parsed.doctorAssignments || SEED_DOCTOR_ASSIGNMENTS,
        diagnoses: parsed.diagnoses || SEED_DIAGNOSES,
        referrals: parsed.referrals || SEED_REFERRALS,
        vitalRecords: parsed.vitalRecords || SEED_VITALS,
        nurses: parsed.nurses || SEED_NURSES,
        doctors: parsed.doctors || SEED_DOCTORS,
        medications: parsed.medications || SEED_MEDICATIONS,
        medicationSchedules: parsed.medicationSchedules || SEED_MEDICATION_SCHEDULES,
        drugInventory: parsed.drugInventory || SEED_DRUG_INVENTORY,
        dispensedDrugs: parsed.dispensedDrugs || SEED_DISPENSED_DRUGS,
        notifications: parsed.notifications || SEED_NOTIFICATIONS,
        referralRules: parsed.referralRules || SEED_REFERRAL_RULES,
        smsLogs: parsed.smsLogs || SEED_SMS_LOGS
      };
      return padPatientsAndAdmissions(baseState);
    }
  } catch (e) {
    console.error('Failed to load local DB', e);
  }

  // Save seed default
  const defaultState: DatabaseState = {
    profiles: SEED_PROFILES,
    departments: SEED_DEPARTMENTS,
    patients: SEED_PATIENTS,
    admissions: SEED_ADMISSIONS,
    staffAttendance: SEED_ATTENDANCE,
    doctorAssignments: SEED_DOCTOR_ASSIGNMENTS,
    diagnoses: SEED_DIAGNOSES,
    referrals: SEED_REFERRALS,
    vitalRecords: SEED_VITALS,
    nurses: SEED_NURSES,
    doctors: SEED_DOCTORS,
    medications: SEED_MEDICATIONS,
    medicationSchedules: SEED_MEDICATION_SCHEDULES,
    drugInventory: SEED_DRUG_INVENTORY,
    dispensedDrugs: SEED_DISPENSED_DRUGS,
    notifications: SEED_NOTIFICATIONS,
    referralRules: SEED_REFERRAL_RULES,
    smsLogs: SEED_SMS_LOGS
  };
  const paddedDefault = padPatientsAndAdmissions(defaultState);
  return paddedDefault;
}

export function saveDatabase(state: DatabaseState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state to localStorage', e);
  }
}
