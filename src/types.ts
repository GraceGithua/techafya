/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Admin' | 'Receptionist' | 'Doctor' | 'Nurse' | 'Pharmacist';

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  phone: string;
  status: 'Online' | 'Offline';
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
  headDoctorId: string;
}

export interface Patient {
  id: string; // AFYA-YYYY-00000x
  fullName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  address: string;
  nationalId: string;
  insuranceInfo: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  preferredLanguage?: 'English' | 'Swahili';
  saccoBelonging?: string;
  dpaConsent?: boolean;
  createdAt: string;
}

export interface Admission {
  id: string;
  patientId: string;
  admissionDate: string;
  ward: string;
  bedNumber: string;
  departmentId: string;
  reason: string;
  status: 'Admitted' | 'Discharged';
  queueToken?: string;
  queueNumber?: number;
}

export interface StaffAttendance {
  id: string;
  staffId: string;
  fullName: string;
  role: 'Doctor' | 'Nurse' | 'Pharmacist' | 'Receptionist' | 'Admin';
  clockIn: string;
  clockOut: string | null;
  date: string;
  status: 'Clocked In' | 'Clocked Out' | 'On Leave';
}

export interface DoctorAssignment {
  id: string;
  admissionId: string;
  doctorId: string;
  assignedAt: string;
  notes: string;
}

export type DiseaseCategory =
  | 'Cancer'
  | 'HIV/AIDS'
  | 'Malaria'
  | 'Diabetes'
  | 'Cardiology'
  | 'Maternity'
  | 'Pediatrics'
  | 'General Medicine';

export interface Diagnosis {
  id: string;
  admissionId: string;
  doctorId: string;
  diagnosisText: string;
  diseaseCategory: DiseaseCategory;
  treatmentPlan: string;
  diagnosedAt: string;
}

export interface Referral {
  id: string;
  admissionId: string;
  sourceDepartmentId: string;
  targetDepartmentId: string;
  assignedDoctorId: string;
  assignedNurseId: string;
  reason: string;
  status: 'Pending' | 'Completed';
  createdAt: string;
}

export interface VitalRecord {
  id: string;
  admissionId: string;
  nurseId: string;
  temperature: number; // °C
  bloodPressure: string; // e.g. "120/80"
  pulseRate: number; // bpm
  weight: number; // kg
  oxygenSaturation: number; // %
  recordedAt: string;
}

export interface Nurse {
  id: string;
  profileId: string;
  departmentId: string;
  shift: 'Morning' | 'Evening' | 'Night';
  onDuty: boolean;
}

export interface Doctor {
  id: string;
  profileId: string;
  departmentId: string;
  specialty: string;
  onDuty: boolean;
}

export interface Medication {
  id: string;
  admissionId: string;
  doctorId: string;
  drugId: string;
  dosage: string;
  frequency: string; // "3 times daily", "Once daily", etc.
  durationDays: number;
  instructions: string;
  prescribedAt: string;
}

export interface MedicationSchedule {
  id: string;
  medicationId: string;
  scheduledTime: string; // ISO string or simple time description
  status: 'Pending' | 'Administered' | 'Missed';
  administeredByNurseId: string | null;
  administeredAt: string | null;
}

export interface DrugInventory {
  id: string;
  name: string;
  genericName: string;
  category: string;
  stockLevel: number;
  minStockLevel: number;
  expiryDate: string;
  unitPrice: number;
}

export interface DispensedDrug {
  id: string;
  drugId: string;
  patientId: string;
  pharmacistId: string;
  quantity: number;
  dispensedAt: string;
  status: 'Dispensed' | 'Returned';
}

export interface SystemNotification {
  id: string;
  userRole: UserRole | 'All';
  message: string;
  type: 'Medication' | 'Referral' | 'Assignment' | 'System' | 'Vitals' | 'Inventory';
  isRead: boolean;
  createdAt: string;
}

export interface ReferralRule {
  id: string;
  diseaseCategory: DiseaseCategory;
  departmentId: string;
  roleToAssign: 'Doctor' | 'Nurse';
  ruleDescription: string;
  enabled: boolean;
}

export interface OutpatientSmsLog {
  id: string;
  patientName: string;
  phone: string;
  diseaseCategory: DiseaseCategory;
  message: string;
  sentAt: string;
}
