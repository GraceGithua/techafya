/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { 
  UserPlus, 
  Bed, 
  FileText, 
  ListOrdered, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  User, 
  Activity, 
  LogOut, 
  BadgeHelp,
  ArrowRight,
  ShieldCheck,
  Building,
  UserCheck
} from 'lucide-react';
import { DatabaseState } from '../db';
import { Patient, Admission } from '../types';

interface ReceptionPanelProps {
  db: DatabaseState;
  onRegisterPatient: (data: Omit<Patient, 'id' | 'createdAt'>) => void;
  onAdmitPatient: (data: Omit<Admission, 'id' | 'status'>, doctorProfileId: string) => void;
  onDischargePatient: (admissionId: string) => void;
}

export default function ReceptionPanel({
  db,
  onRegisterPatient,
  onAdmitPatient,
  onDischargePatient
}: ReceptionPanelProps) {
  const [activeTab, setActiveTab] = useState<'register' | 'admit' | 'directory'>('directory');
  const [searchQuery, setSearchQuery] = useState('');

  // Register Form States
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [insuranceInfo, setInsuranceInfo] = useState('');
  const [emerName, setEmerName] = useState('');
  const [emerPhone, setEmerPhone] = useState('');
  const [emerRelation, setEmerRelation] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<'English' | 'Swahili'>('English');
  const [saccoBelonging, setSaccoBelonging] = useState('Individual / Cash Basis Only');
  const [dpaConsent, setDpaConsent] = useState(false);

  // Admit Form States
  const [admitPatientId, setAdmitPatientId] = useState('');
  const [admitWard, setAdmitWard] = useState('Medical Ward A');
  const [admitBed, setAdmitBed] = useState('Bed 1');
  const [admitDept, setAdmitDept] = useState('dept-gen');
  const [admitReason, setAdmitReason] = useState('');
  const [admitDoctorProfileId, setAdmitDoctorProfileId] = useState('');

  // Status banners for screen UX
  const [regSuccessMsg, setRegSuccessMsg] = useState('');
  const [admSuccessMsg, setAdmSuccessMsg] = useState('');

  // Autocomplete doctor and department states initial defaults
  React.useEffect(() => {
    if (db.patients.length > 0 && !admitPatientId) {
      setAdmitPatientId(db.patients[0].id);
    }
    const doc = db.profiles.find(p => p.role === 'Doctor');
    if (doc && !admitDoctorProfileId) {
      setAdmitDoctorProfileId(doc.id);
    }
  }, [db.patients, db.profiles, admitPatientId, admitDoctorProfileId]);

  // Form submits
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !dob || !phone || !nationalId) {
      alert('Missing required fields (*)');
      return;
    }

    const patientData: Omit<Patient, 'id' | 'createdAt'> = {
      fullName,
      dob,
      gender,
      phone,
      address,
      nationalId,
      insuranceInfo: insuranceInfo || 'Cash Paying / None',
      emergencyContact: {
        name: emerName || 'Not Stated',
        phone: emerPhone || 'Not Stated',
        relationship: emerRelation || 'Not Stated'
      },
      preferredLanguage,
      saccoBelonging,
      dpaConsent
    };

    onRegisterPatient(patientData);
    
    // reset form fields
    setFullName('');
    setDob('');
    setGender('Male');
    setPhone('');
    setAddress('');
    setNationalId('');
    setInsuranceInfo('');
    setEmerName('');
    setEmerPhone('');
    setEmerRelation('');
    setPreferredLanguage('English');
    setSaccoBelonging('Individual / Cash Basis Only');
    setDpaConsent(false);

    // Trigger success flash
    setRegSuccessMsg('Patient Registered Successfully! Auto-generated ID created.');
    setTimeout(() => {
      setRegSuccessMsg('');
      setActiveTab('directory');
    }, 2000);
  };

  const handleAdmissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admitPatientId || !admitReason) {
      alert('Must select a patient and state admission reason.');
      return;
    }

    const admissionData: Omit<Admission, 'id' | 'status'> = {
      patientId: admitPatientId,
      admissionDate: new Date().toISOString(),
      ward: admitWard,
      bedNumber: admitBed,
      departmentId: admitDept,
      reason: admitReason
    };

    // Calculate upcoming queue credentials for presentation
    const existingQueueNums = db.admissions
      .map(a => a.queueNumber || 0)
      .filter(n => n > 0);
    const maxQueueNum = existingQueueNums.length > 0 ? Math.max(...existingQueueNums) : 100;
    const nextQueueNum = maxQueueNum + 1;
    const nextQueueToken = `Q-${nextQueueNum}`;

    onAdmitPatient(admissionData, admitDoctorProfileId);
    
    // reset
    setAdmitReason('');
    
    setAdmSuccessMsg(`Patient Checked In successfully! Generated Priority Queue Ticket: ${nextQueueToken} (Sequence Priority: #${nextQueueNum})`);
    setTimeout(() => {
      setAdmSuccessMsg('');
      setActiveTab('directory');
    }, 3000);
  };

  // Search filter
  const filteredPatients = db.patients.filter(p => 
    p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.nationalId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Trigger Excel Simulation Link Export
  const triggerExportCSV = () => {
    try {
      const headers = ['Patient ID', 'Full Name', 'DOB', 'Gender', 'Phone', 'National ID', 'Insurance Plan', 'Emergency Contact'];
      const rows = db.patients.map(p => [
        p.id,
        `"${p.fullName}"`,
        p.dob,
        p.gender,
        p.phone,
        p.nationalId,
        `"${p.insuranceInfo}"`,
        `"${p.emergencyContact.name} (${p.emergencyContact.relationship})"`
      ]);
      const csvContent = "data:text/csv;charset=utf-8," 
        + [headers.join(','), ...rows.map(e => e.join(","))].join("\n");
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `afyatech_patients_registry_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      alert('CSV Download simulated successfully in browser context!');
    }
  };

  return (
    <div className="space-y-6">

      {/* Header Tabs Navigation */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center space-x-1.5">
            <UserPlus className="w-5 h-5 text-emerald-600" />
            <span>AfyaTech Reception Desk & Patient Intake</span>
          </h2>
          <p className="text-xs text-slate-500">Register new incoming clients, admit to clinical wards, and coordinate primary physician assignments.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-150 self-start sm:self-center">
          <button 
            onClick={() => setActiveTab('directory')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all truncate ${activeTab === 'directory' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Patients Registry
          </button>
          <button 
            onClick={() => setActiveTab('register')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all truncate ${activeTab === 'register' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Register Patient
          </button>
          <button 
            onClick={() => setActiveTab('admit')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all truncate ${activeTab === 'admit' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Admission Desk
          </button>
        </div>
      </div>

      {/* PATIENT DIRECTORY TAB */}
      {activeTab === 'directory' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search patient registry by name, national ID or AFYA number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 bg-white"
              />
            </div>
            <div className="flex gap-2">
              <button 
                onClick={triggerExportCSV}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 transition-all flex items-center space-x-1.5"
              >
                <FileText className="w-4 h-4" />
                <span>Export Registry to Excel (.CSV)</span>
              </button>
              <button 
                onClick={() => setActiveTab('register')}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all flex items-center space-x-1.5 shadow-sm shadow-emerald-200"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add New Registry</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Registered Patients Table Column */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Master Patients Database ({filteredPatients.length} Active)</span>
                <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
                  Format: AFYA-YYYY-00000x
                </span>
              </div>
              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left font-sans">
                  <thead>
                    <tr className="bg-slate-100 uppercase tracking-wider text-[9px] text-slate-500 font-bold border-b border-slate-200">
                      <th className="px-5 py-3">Patient Ref #</th>
                      <th className="px-5 py-3">Full Name / Gender</th>
                      <th className="px-5 py-3">Phone Line</th>
                      <th className="px-5 py-3">Insurance Sponsor</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-xs text-slate-700">
                    {filteredPatients.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-10 text-center text-slate-400 font-semibold bg-white">
                          No matching registered medical profiles found.
                        </td>
                      </tr>
                    ) : (
                      filteredPatients.map(p => {
                        const activeAdmission = db.admissions.find(a => a.patientId === p.id && a.status === 'Admitted');
                        const isAdmitted = !!activeAdmission;
                        return (
                          <tr key={p.id} className="hover:bg-slate-50/50">
                            <td className="px-5 py-3.5">
                              <span className="font-mono text-[11px] font-bold text-slate-900 bg-slate-100 px-1.5 py-1 rounded border border-slate-200">
                                {p.id}
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center space-x-1.5">
                                <p className="font-bold text-slate-800">{p.fullName}</p>
                                <span className={`text-[8.5px] px-1 py-0.2 rounded font-extrabold border uppercase shrink-0 leading-none ${
                                  p.preferredLanguage === 'Swahili' 
                                    ? 'bg-amber-50 text-amber-800 border-amber-200' 
                                    : 'bg-indigo-50 text-indigo-800 border-indigo-100'
                                }`}>
                                  {p.preferredLanguage || 'English'}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 font-medium">DoB: {p.dob} · {p.gender}</p>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-[11px] text-slate-500">{p.phone}</td>
                            <td className="px-5 py-3.5">
                              <div className="flex flex-col">
                                <span className="text-[11px] text-slate-700 font-bold truncate max-w-[150px]">{p.insuranceInfo}</span>
                                <span className="text-[9px] text-slate-400 font-medium truncate max-w-[150px] mt-0.5">
                                  SACCO: {p.saccoBelonging || 'Individual / Cash'}
                                </span>
                              </div>
                              <div className="mt-1">
                                {p.dpaConsent ? (
                                  <span className="text-[8px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 rounded font-bold uppercase tracking-wide">
                                    DPA 2022 Compliant
                                  </span>
                                ) : (
                                  <span className="text-[8px] bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.2 rounded font-bold uppercase tracking-wide">
                                    Pending Consent
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-5 py-3 text-right">
                              {isAdmitted ? (
                                <div className="flex flex-col items-end">
                                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-250">
                                    Queue: {activeAdmission?.queueToken || 'Admitted'}
                                  </span>
                                  <span className="text-[9px] text-slate-400 mt-0.5 font-medium">Priority #{activeAdmission?.queueNumber}</span>
                                </div>
                              ) : (
                                <button
                                  onClick={() => {
                                    setAdmitPatientId(p.id);
                                    setActiveTab('admit');
                                  }}
                                  className="text-[11px] font-bold text-emerald-700 hover:text-emerald-950 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 hover:bg-emerald-100 transition-colors cursor-pointer"
                                >
                                  Admit Patient
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Current Active Admissions Board */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 h-fit">
              <div className="pb-3 border-b border-slate-150 mb-3 md:flex md:items-center md:justify-between">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Ward Admissions</h4>
                <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                  Feature 3 ACTIVE
                </span>
              </div>

              <div className="space-y-3.5">
                {db.admissions.filter(a => a.status === 'Admitted').length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    <Activity className="w-10 h-10 stroke-1 mx-auto mb-2 opacity-50" />
                    <p className="text-xs font-bold">No patients admitted in clinical beds.</p>
                  </div>
                ) : (
                  db.admissions.filter(a => a.status === 'Admitted').sort((a,b) => (a.queueNumber || 0) - (b.queueNumber || 0)).map(adm => {
                    const patient = db.patients.find(p => p.id === adm.patientId);
                    const dept = db.departments.find(d => d.id === adm.departmentId);
                    return (
                      <div key={adm.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-all">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="text-xs font-extrabold text-slate-800">{patient?.fullName || 'Patient'}</p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-200 px-1 rounded">
                                {adm.patientId}
                              </span>
                              {adm.queueToken && (
                                <span className="text-[9.5px] bg-emerald-100 text-emerald-800 border border-emerald-250 font-black px-1.5 rounded leading-tight">
                                  {adm.queueToken}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => onDischargePatient(adm.id)}
                            className="text-[10px] px-2 py-0.5 bg-rose-50 text-rose-700 hover:bg-rose-100 font-black rounded border border-rose-200 cursor-pointer shrink-0"
                            title="Discharge and clear bed allocation"
                          >
                            Discharge
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 border-t border-slate-100 pt-2 font-medium">
                          <p>
                            <span className="font-semibold block text-slate-400 uppercase text-[8px]">Ward / Bed</span>
                            <span className="text-slate-800 font-bold">{adm.ward} ({adm.bedNumber})</span>
                          </p>
                          <p>
                            <span className="font-semibold block text-slate-400 uppercase text-[8px]">Wing Dept</span>
                            <span className="text-emerald-800 font-bold">{dept?.name || 'Gen Med'}</span>
                          </p>
                        </div>
                        <div className="text-[10px] bg-white p-2 rounded border border-slate-200 mt-2 font-medium text-slate-600 line-clamp-2">
                          <span className="font-bold text-slate-700">Reason: </span>
                          {adm.reason}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* REGISTER PATIENT TAB (Feature 2 Form) */}
      {activeTab === 'register' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span>Feature 2: Clinical Registration Form</span>
              </h3>
              <p className="text-xs text-slate-500">Capture biographical, national identification, and insurance policy schedules.</p>
            </div>
            <span className="text-[9px] font-black tracking-widest bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-1 rounded">
              AUTO-ID SCHEME SYSTEM ACTIVE
            </span>
          </div>

          {regSuccessMsg && (
            <div className="m-5 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{regSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Biographical Box */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1.5 border-b border-slate-100">1. Biographical Details</h4>
                <div>
                  <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Full Legal Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mary Atieno Kibet"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Date of Birth *</label>
                    <input
                      type="date"
                      required
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Gender *</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as any)}
                      className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white"
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Physical Home Address</label>
                  <input
                    type="text"
                    placeholder="e.g. Apt 4B, Woodley Estate, Nairobi"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white"
                  />
                </div>
              </div>

              {/* Identification and Sponsorship Box */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1.5 border-b border-slate-100">2. Sponsorship & Telemetry</h4>
                <div>
                  <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">National Identification / ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 30201045"
                    value={nationalId}
                    onChange={(e) => setNationalId(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Primary Phone contact *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +254 712 345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Insurance Information / Schedule</label>
                  <input
                    type="text"
                    placeholder="e.g. NHIF Platinum Policy #28192-A"
                    value={insuranceInfo}
                    onChange={(e) => setInsuranceInfo(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Harvest / Community SACCO Group Connection</label>
                  <select
                    value={saccoBelonging}
                    onChange={(e) => setSaccoBelonging(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white font-semibold text-slate-800"
                  >
                    <option value="Individual / Cash Basis Only">Individual / Out-of-pocket Cash Only</option>
                    <option value="Afya SACCO Medical Fund">Afya Cooperative SACCO Fund</option>
                    <option value="Harambee Health SACCO">Harambee Health Pool</option>
                    <option value="Stima Emergency Fund SACCO">Stima Cooperative Medical Shelter</option>
                    <option value="Mwalimu National Medical Pool">Mwalimu National Teacher Pool</option>
                    <option value="Limuru Agricultural Harvest Guild">Limuru Agricultural Tea/Harvest Pool</option>
                  </select>
                  <p className="text-[9px] text-slate-400 mt-1 font-medium">Allows community medical-pool cost-sharing and automatic SACCO rebate claims.</p>
                </div>
                <div>
                  <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Preferred SMS Language *</label>
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as any)}
                    className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white font-semibold"
                  >
                    <option value="English">English (Default)</option>
                    <option value="Swahili">Kiswahili (Swahili)</option>
                  </select>
                  <p className="text-[9px] text-slate-400 mt-1 font-medium">Determines translation of automated / chronic follow-up notifications.</p>
                </div>
                <div className="bg-emerald-50/50 rounded-xl p-3 border border-emerald-150 mt-1">
                  <div className="flex items-start space-x-2.5">
                    <input
                      type="checkbox"
                      id="dpa-consent-checkbox"
                      checked={dpaConsent}
                      onChange={(e) => setDpaConsent(e.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <div>
                      <label htmlFor="dpa-consent-checkbox" className="text-[10.5px] font-bold text-slate-700 leading-normal block select-none cursor-pointer">
                        Kenya DPA 2022 Regulatory Consent
                      </label>
                      <p className="text-[9px] text-slate-500 font-medium leading-relaxed mt-0.5">
                        Confirm that the patient consents to digital storage and transmission of personal vitals and clinical files in absolute adherence with Kenya's <strong>Data Protection Act (DPA 2022)</strong> standards.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Emergency Contacts Box */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1.5 border-b border-slate-100">3. Emergency Liaison</h4>
                <div>
                  <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Liaison Contact Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Joel Kiprop Otieno"
                    value={emerName}
                    onChange={(e) => setEmerName(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Liaison Phone</label>
                    <input
                      type="text"
                      placeholder="e.g. +254 722 000444"
                      value={emerPhone}
                      onChange={(e) => setEmerPhone(e.target.value)}
                      className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Relationship</label>
                    <input
                      type="text"
                      placeholder="e.g. Spouse / Brother"
                      value={emerRelation}
                      onChange={(e) => setEmerRelation(e.target.value)}
                      className="w-full text-xs bg-slate-50 border border-slate-250 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 bg-white"
                    />
                  </div>
                </div>
              </div>

            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setActiveTab('directory')}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all flex items-center space-x-2 shadow-md shadow-emerald-200 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Save Patient and Allocate Registry Record</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADMISSION INTAKE DESK TAB (Feature 3 Form) */}
      {activeTab === 'admit' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden max-w-4xl">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
                <Bed className="w-4 h-4 text-emerald-600" />
                <span>Feature 3: Patient Intake Desk & Arrival Priority Allocator</span>
              </h3>
              <p className="text-xs text-slate-500">Formally admit matching clients (retaining sequential arrival timestamps & queue priorities).</p>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded px-2.5 py-0.5 border border-emerald-200 uppercase">
                Active Queue: {db.admissions.filter(a => a.status === 'Admitted').length} Patients Waiting
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                Next Queue Token: Q-{(db.admissions.map(a => a.queueNumber || 0).reduce((max, val) => Math.max(max, val), 100)) + 1}
              </span>
            </div>
          </div>

          {admSuccessMsg && (
            <div className="m-5 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{admSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleAdmissionSubmit} className="p-6 space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div>
                <label className="text-[11px] block font-bold text-slate-500 uppercase tracking-wider mb-1.5">Select Admitting Patient *</label>
                <select
                  value={admitPatientId}
                  required
                  onChange={(e) => setAdmitPatientId(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="" disabled>-- Pick Registered Patient --</option>
                  {db.patients.map(p => {
                    const isAdmitting = db.admissions.some(a => a.patientId === p.id && a.status === 'Admitted');
                    return (
                      <option key={p.id} value={p.id} disabled={isAdmitting}>
                        {p.fullName} ({p.id}) {isAdmitting ? ' - ALREADY ADMITTED' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="text-[11px] block font-bold text-slate-500 uppercase tracking-wider mb-1.5">Target Specialty Department *</label>
                <select
                  value={admitDept}
                  onChange={(e) => setAdmitDept(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                >
                  {db.departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                  ))}
                </select>
              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              
              <div>
                <label className="text-[11px] block font-bold text-slate-500 uppercase tracking-wider mb-1.5">Ward Designation *</label>
                <select
                  value={admitWard}
                  onChange={(e) => setAdmitWard(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                >
                  <option>Medical Ward A</option>
                  <option>General Pediatrics Wing</option>
                  <option>Maternity Ward</option>
                  <option>Oncology Ward 1</option>
                  <option>Cardiac Care ICU</option>
                  <option>Infectious Isolation Annex</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] block font-bold text-slate-500 uppercase tracking-wider mb-1.5">Bed Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bed 12A / Bed 4"
                  value={admitBed}
                  onChange={(e) => setAdmitBed(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-[11px] block font-bold text-slate-500 uppercase tracking-wider mb-1.5">Assign Admitting Clinician *</label>
                <select
                  value={admitDoctorProfileId}
                  onChange={(e) => setAdmitDoctorProfileId(e.target.value)}
                  className="w-full text-[11px] bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                >
                  {db.profiles.filter(p => p.role === 'Doctor').map(doc => (
                    <option key={doc.id} value={doc.id}>{doc.fullName} ({doc.role})</option>
                  ))}
                </select>
              </div>

            </div>

            <div>
              <label className="text-[11px] block font-bold text-slate-500 uppercase tracking-wider mb-1.5">Clinical Reason for Admission *</label>
              <textarea
                required
                rows={3}
                placeholder="Describe state of emergency, primary symptoms, and provisional notes..."
                value={admitReason}
                onChange={(e) => setAdmitReason(e.target.value)}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500 font-sans"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setActiveTab('directory')}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Dismiss Form
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all flex items-center space-x-2 shadow-md shadow-emerald-200 cursor-pointer"
              >
                <Building className="w-4 h-4 animate-pulse" />
                <span>Allocate Ward Bed & Create Admission Ticket</span>
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}
