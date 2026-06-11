/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { 
  Stethoscope, 
  User, 
  ClipboardCopy, 
  PlusCircle, 
  ArrowRight, 
  AlertCircle, 
  FileCheck2, 
  FileSpreadsheet, 
  CheckCircle2, 
  Clock, 
  Pill, 
  Share2 
} from 'lucide-react';
import { DatabaseState } from '../db';
import { DiseaseCategory, Admission, Patient, DrugInventory } from '../types';

interface DoctorPanelProps {
  db: DatabaseState;
  activeDoctorProfileId: string;
  onAddDiagnosis: (
    admissionId: string,
    doctorProfileId: string,
    diagnosisText: string,
    diseaseCategory: DiseaseCategory,
    treatmentPlan: string
  ) => void;
  onPrescribeMedication: (
    admissionId: string,
    doctorProfileId: string,
    drugId: string,
    dosage: string,
    frequency: string,
    durationDays: number,
    instructions: string
  ) => void;
}

export default function DoctorPanel({
  db,
  activeDoctorProfileId,
  onAddDiagnosis,
  onPrescribeMedication
}: DoctorPanelProps) {
  const [selectedAdmission, setSelectedAdmission] = useState<Admission | null>(null);
  const [activeAction, setActiveAction] = useState<'diagnosis' | 'prescription' | null>(null);

  // Diagnosis form values
  const [diagText, setDiagText] = useState('');
  const [diagCategory, setDiagCategory] = useState<DiseaseCategory>('General Medicine');
  const [treatment, setTreatment] = useState('');

  // Prescription form values
  const [prescDrugId, setPrescDrugId] = useState('');
  const [prescDosage, setPrescDosage] = useState('500mg');
  const [prescFrequency, setPrescFrequency] = useState('3 times daily');
  const [prescDurationDays, setPrescDurationDays] = useState(7);
  const [prescInstructions, setPrescInstructions] = useState('Take after food');

  // Flash notices
  const [successMsg, setSuccessMsg] = useState('');

  // Find active doctor entity based on profile context
  const doctorEntity = db.doctors.find(d => d.profileId === activeDoctorProfileId) || db.doctors[0];

  // Resolve assigned admissions
  // Filter admissions where doctor is assigned and sort them chronologically by priority queue order!
  const assignedAdmissions = db.admissions.filter(ad => {
    if (ad.status !== 'Admitted') return false;
    // Check doctorAssignments
    const hasAssignment = db.doctorAssignments.some(asg => asg.admissionId === ad.id && asg.doctorId === doctorEntity?.id);
    return hasAssignment;
  }).sort((a,b) => (a.queueNumber || 0) - (b.queueNumber || 0));

  // Pre-fill default drug ID once inventory loads
  React.useEffect(() => {
    if (db.drugInventory.length > 0 && !prescDrugId) {
      setPrescDrugId(db.drugInventory[0].id);
    }
  }, [db.drugInventory, prescDrugId]);

  const handleDiagnosisSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmission || !diagText || !treatment) {
      alert('Please fill out diagnosis and treatment program.');
      return;
    }

    onAddDiagnosis(
      selectedAdmission.id,
      activeDoctorProfileId,
      diagText,
      diagCategory,
      treatment
    );

    setDiagText('');
    setTreatment('');
    setSuccessMsg(`Diagnosis recorded successfully! Referral rules assessed.`);
    setActiveAction(null);

    // clear alert
    setTimeout(() => {
      setSuccessMsg('');
    }, 3000);
  };

  const handlePrescriptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmission || !prescDrugId || !prescDosage) {
      alert('Ensure drug and dose criteria defined.');
      return;
    }

    onPrescribeMedication(
      selectedAdmission.id,
      activeDoctorProfileId,
      prescDrugId,
      prescDosage,
      prescFrequency,
      prescDurationDays,
      prescInstructions
    );

    setSuccessMsg('Medication Prescription issued! Multi-round dosage schedules generated.');
    setActiveAction(null);

    // clear alert
    setTimeout(() => {
      setSuccessMsg('');
    }, 3000);
  };

  const currentPatient = selectedAdmission 
    ? db.patients.find(p => p.id === selectedAdmission.patientId) 
    : null;

  return (
    <div className="space-y-6">

      {/* Hero Banner card */}
      <div className="bg-gradient-to-r from-teal-900 to-emerald-950 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
          <Stethoscope className="w-40 h-40" />
        </div>
        <div className="relative z-10">
          <h3 className="text-xl font-bold">Simulating Clinician Portal</h3>
          <p className="text-xs text-teal-200 mt-1">
            Logged in as: <span className="font-extrabold text-white underline">{db.profiles.find(p => p.id === activeDoctorProfileId)?.fullName || 'Dr. Samuel'}</span> specialty assigned.
          </p>
          <div className="flex flex-wrap gap-4 mt-4 text-[10.5px]">
            <span className="bg-teal-800 text-teal-100 px-2.5 py-1 rounded font-bold border border-teal-700">
              Department: Oncology & Critical Diagnostics
            </span>
            <span className="bg-emerald-900 text-emerald-100 px-2.5 py-1 rounded font-bold border border-emerald-800">
              Arrival Priority Order: Enabled
            </span>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Assigned Admissions Column list */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-100 mb-3">
              Patients Assigned to You ({assignedAdmissions.length})
            </h4>

            {assignedAdmissions.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <AlertCircle className="w-8 h-8 stroke-1 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-bold">No active clinical consults assigned.</p>
                <p className="text-[10px] text-slate-500 mt-1">Simulate admitting patients to trigger doctor assignees.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {assignedAdmissions.map(adm => {
                  const patient = db.patients.find(p => p.id === adm.patientId);
                  const isSelected = selectedAdmission?.id === adm.id;
                  const lastDiagnosis = db.diagnoses.find(d => d.admissionId === adm.id);

                  return (
                    <div
                      key={adm.id}
                      onClick={() => {
                        setSelectedAdmission(adm);
                        setActiveAction(null);
                      }}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                        isSelected 
                          ? 'bg-slate-900 border-slate-900 text-white shadow-md' 
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100/70'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1.5">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                          isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {adm.ward} · {adm.bedNumber}
                        </span>
                        {adm.queueToken && (
                          <span className={`text-[10px] font-black font-mono leading-none px-1.5 py-0.5 rounded border ${
                            isSelected ? 'bg-slate-800 border-slate-700 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          }`}>
                            Ticket: {adm.queueToken}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold truncate leading-snug">{patient?.fullName || 'Patient'}</p>
                      
                      <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-slate-200/20 text-[10px]">
                        <span>ID: {adm.patientId} · Arrival order #{adm.queueNumber}</span>
                        {lastDiagnosis ? (
                          <span className="text-emerald-500 font-bold">Diagnosed: {lastDiagnosis.diseaseCategory}</span>
                        ) : (
                          <span className="text-rose-500 font-bold animate-pulse">Pending Diagnosis</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Clinical Workspace Column */}
        <div className="lg:col-span-2">
          {!selectedAdmission ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 shadow-sm flex flex-col justify-center items-center h-[340px]">
              <Stethoscope className="w-14 h-14 stroke-1 mb-3 opacity-30 text-emerald-950" />
              <p className="text-sm font-bold text-slate-600">No Patient Selected on Clinical Roster</p>
              <p className="text-xs text-slate-400 max-w-xs mt-1">Please select an assigned ward patient from the list sidebar to initiate diagnosis and medications routing.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              
              {/* Selected Patient Banner headers */}
              <div className="p-4 bg-slate-55 border-b border-slate-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest leading-none">Selected Patient dossier</h4>
                  <h3 className="text-sm font-bold text-slate-900">{currentPatient?.fullName} <span className="text-xs text-slate-500">({currentPatient?.dob} · {currentPatient?.gender})</span></h3>
                </div>
                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  <button
                    onClick={() => setActiveAction('diagnosis')}
                    className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${activeAction === 'diagnosis' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Diagnose & Refer
                  </button>
                  <button
                    onClick={() => setActiveAction('prescription')}
                    className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${activeAction === 'prescription' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Prescribe Medication
                  </button>
                </div>
              </div>

              {/* Patient Core History overview */}
              <div className="p-5 flex-1 space-y-5">
                
                {/* Clinical Vitals Readings Section */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">LATEST VITAL SIGNS (NURSE LOGS)</h4>
                  {db.vitalRecords.filter(v => v.admissionId === selectedAdmission.id).length === 0 ? (
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-400 text-center font-medium">
                      No vitals recorded by nurses for this admission ticket. Vitals are needed to assess hyperthermia & hypoxia risks.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {(() => {
                        const recs = db.vitalRecords.filter(v => v.admissionId === selectedAdmission.id);
                        const latest = recs[0]; // sorted descending
                        return (
                          <>
                            <div className="p-3 bg-rose-50/50 rounded-xl border border-rose-100/50 text-center">
                              <span className="text-[9px] font-semibold text-slate-400 block uppercase">Temperature</span>
                              <span className={`text-sm font-black ${latest.temperature > 38.5 ? 'text-rose-700 animate-pulse' : 'text-slate-800'}`}>{latest.temperature}°C</span>
                            </div>
                            <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100/50 text-center">
                              <span className="text-[9px] font-semibold text-slate-400 block uppercase">Blood Press</span>
                              <span className="text-sm font-black text-slate-800">{latest.bloodPressure}</span>
                            </div>
                            <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100/50 text-center">
                              <span className="text-[9px] font-semibold text-slate-400 block uppercase">Pulse Rate</span>
                              <span className="text-sm font-black text-slate-800">{latest.pulseRate} bpm</span>
                            </div>
                            <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100/50 text-center">
                              <span className="text-[9px] font-semibold text-slate-400 block uppercase">Oxygen SpO2</span>
                              <span className={`text-sm font-black ${latest.oxygenSaturation < 92 ? 'text-rose-700 animate-pulse font-extrabold' : 'text-slate-800'}`}>{latest.oxygenSaturation}%</span>
                            </div>
                            <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-200/50 text-center">
                              <span className="text-[9px] font-semibold text-slate-400 block uppercase">Body Weight</span>
                              <span className="text-sm font-black text-slate-800">{latest.weight} kg</span>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {/* Patient Diagnosis Dossier */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">DIAGNOSES AND CLINICAL CLASSIFICATIONS</h4>
                  
                  {db.diagnoses.filter(d => d.admissionId === selectedAdmission.id).length === 0 ? (
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-400 text-center font-medium">
                      Provisional diagnostics: No diagnostic classifier entered. Click "Diagnose & Refer" to trigger classification rules.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {db.diagnoses.filter(d => d.admissionId === selectedAdmission.id).map(diag => (
                        <div key={diag.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="flex justify-between mb-2">
                            <span className="text-xs font-bold text-slate-900">{diag.diagnosisText}</span>
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-900 border border-teal-200 uppercase">
                              Classification: {diag.diseaseCategory}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                            <p className="font-semibold text-slate-800">Treatment Plan:</p>
                            <p className="font-medium">{diag.treatmentPlan}</p>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-2 text-right">Diagnosed at: {new Date(diag.diagnosedAt).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Patient prescriptions tracker (Live generated schedules) */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">ACTIVE PHARMACOTHERAPY</h4>
                  {db.medications.filter(m => m.admissionId === selectedAdmission.id).length === 0 ? (
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-400 text-center font-medium">
                      No prescriptions created. Click "Prescribe Medication" to append pharmacy drug round schedules.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {db.medications.filter(m => m.admissionId === selectedAdmission.id).map(med => {
                        const drug = db.drugInventory.find(d => d.id === med.drugId);
                        const schedule = db.medicationSchedules.filter(s => s.medicationId === med.id);
                        const doneCount = schedule.filter(s => s.status === 'Administered').length;
                        return (
                          <div key={med.id} className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs flex items-center justify-between gap-4">
                            <div className="flex items-center space-x-3">
                              <div className="p-2 bg-amber-50 rounded-lg text-amber-700">
                                <Pill className="w-5 h-5" />
                              </div>
                              <div>
                                <h5 className="text-xs font-bold text-slate-800">{drug?.name || 'Precribed Medicine'}</h5>
                                <p className="text-[10px] text-slate-500">Dose: {med.dosage} · Freq: {med.frequency} for {med.durationDays} days · {med.instructions}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] font-bold block text-slate-500">Progress Log</span>
                              <span className="text-xs font-black text-slate-800">{doneCount} / {schedule.length} Doses Given</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

              {/* ACTION: DIAGNOSIS DRAWER MODAL */}
              {activeAction === 'diagnosis' && (
                <div className="p-5 border-t border-slate-200 bg-slate-50">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Diagnose & Automatically Classifier Refer</h4>
                  <form onSubmit={handleDiagnosisSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] block font-bold text-slate-500 uppercase tracking-wider mb-1">Diagnosis Text *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Stage 2 Hodgkins Lymphoma"
                          value={diagText}
                          onChange={(e) => setDiagText(e.target.value)}
                          className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] block font-bold text-slate-500 uppercase tracking-wider mb-1">Clinical Cohort *</label>
                        <select
                          value={diagCategory}
                          onChange={(e) => setDiagCategory(e.target.value as DiseaseCategory)}
                          className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                        >
                          <option>Cancer</option>
                          <option>HIV/AIDS</option>
                          <option>Malaria</option>
                          <option>Diabetes</option>
                          <option>Cardiology</option>
                          <option>Maternity</option>
                          <option>Pediatrics</option>
                          <option>General Medicine</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] block font-bold text-slate-500 uppercase tracking-wider mb-1">Prescribed Plan & Clinical Orders *</label>
                      <textarea
                        required
                        rows={2}
                        placeholder="Write direct prescriptions orders, daily protocols, active hydration metrics..."
                        value={treatment}
                        onChange={(e) => setTreatment(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500 font-sans"
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <button
                        type="button"
                        onClick={() => setActiveAction(null)}
                        className="px-3.5 py-1 text-xs font-bold text-slate-500 hover:text-slate-800"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 cursor-pointer"
                      >
                        Commit Diagnosis
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* ACTION: PRESCRIPTION MODAL */}
              {activeAction === 'prescription' && (
                <div className="p-5 border-t border-slate-250 bg-slate-50">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Feature 8: Auto-Medication Prescriber</h4>
                  <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] block font-bold text-slate-400 uppercase tracking-wider mb-1">Select Medicine *</label>
                        <select
                          value={prescDrugId}
                          onChange={(e) => setPrescDrugId(e.target.value)}
                          className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                        >
                          {db.drugInventory.map(drug => (
                            <option key={drug.id} value={drug.id} disabled={drug.stockLevel <= 0}>
                              {drug.name} (Stock: {drug.stockLevel}) {drug.stockLevel <= 0 ? ' - DELETED STOCK' : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] block font-bold text-slate-400 uppercase tracking-wider mb-1">Strength / Dosage *</label>
                        <input
                          type="text"
                          required
                          value={prescDosage}
                          onChange={(e) => setPrescDosage(e.target.value)}
                          className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-[11px] block font-bold text-slate-400 uppercase tracking-wider mb-1">Administration Frequency *</label>
                        <select
                          value={prescFrequency}
                          onChange={(e) => setPrescFrequency(e.target.value)}
                          className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                        >
                          <option>Once daily</option>
                          <option>2 times daily</option>
                          <option>3 times daily</option>
                          <option>4 times daily</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] block font-bold text-slate-400 uppercase tracking-wider mb-1">Duration Days *</label>
                        <input
                          type="number"
                          required
                          min={1}
                          max={30}
                          value={prescDurationDays}
                          onChange={(e) => setPrescDurationDays(parseInt(e.target.value, 10))}
                          className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] block font-bold text-slate-400 uppercase tracking-wider mb-1">Special Instructions</label>
                        <input
                          type="text"
                          value={prescInstructions}
                          onChange={(e) => setPrescInstructions(e.target.value)}
                          className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2">
                      <button
                        type="button"
                        onClick={() => setActiveAction(null)}
                        className="px-3.5 py-1 text-xs font-bold text-slate-500 hover:text-slate-800"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 cursor-pointer"
                      >
                        Generate Medication Schedule Rounds
                      </button>
                    </div>
                  </form>
                </div>
              )}

            </div>
          )}
        </div>

      </div>

    </div>
  );
}
