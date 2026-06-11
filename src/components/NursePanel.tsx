/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { 
  Heart, 
  Activity, 
  Thermometer, 
  CheckCircle, 
  Clock, 
  Plus, 
  ShieldAlert, 
  ArrowRight, 
  ChevronRight,
  Eye,
  Pill,
  Volume2
} from 'lucide-react';
import { DatabaseState } from '../db';
import { Admission, VitalRecord, MedicationSchedule } from '../types';

interface NursePanelProps {
  db: DatabaseState;
  activeNurseProfileId: string;
  onRecordVitals: (
    admissionId: string,
    nurseProfileId: string,
    temperature: number,
    bloodPressure: string,
    pulseRate: number,
    weight: number,
    oxygenSaturation: number
  ) => void;
  onAdministerMedication: (scheduleId: string, nurseProfileId: string) => void;
}

export default function NursePanel({
  db,
  activeNurseProfileId,
  onRecordVitals,
  onAdministerMedication
}: NursePanelProps) {
  const [selectedAdmission, setSelectedAdmission] = useState<Admission | null>(null);
  const [showVitalsForm, setShowVitalsForm] = useState(false);

  // Vitals form state
  const [temp, setTemp] = useState(36.8);
  const [bp, setBp] = useState('120/80');
  const [pulse, setPulse] = useState(72);
  const [weight, setWeight] = useState(70);
  const [spo2, setSpo2] = useState(98);

  const [filterSched, setFilterSched] = useState<'Pending' | 'Administered' | 'All'>('Pending');
  const [successMsg, setSuccessMsg] = useState('');

  const nurseEntity = db.nurses.find(n => n.profileId === activeNurseProfileId) || db.nurses[0];

  const activeAdmissions = db.admissions.filter(a => a.status === 'Admitted');

  const handleVitalsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmission) return;

    if (temp < 32 || temp > 43 || pulse < 30 || spo2 < 50) {
      alert('Sensible physiological bounds exceeded. Double check input criteria.');
      return;
    }

    onRecordVitals(
      selectedAdmission.id,
      activeNurseProfileId,
      temp,
      bp,
      pulse,
      weight,
      spo2
    );

    // reset
    setTemp(36.8);
    setBp('120/80');
    setPulse(72);
    setSpo2(98);
    setShowVitalsForm(false);

    setSuccessMsg('Patient physiological vitals committed and stored.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleConfirmMedication = (scheduleId: string) => {
    onAdministerMedication(scheduleId, activeNurseProfileId);
    setSuccessMsg('Medication administered! Pharmacist stock ledger decremented.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Find medication schedule details
  const filteredSchedule = db.medicationSchedules.filter(sched => {
    // Determine schedule's drug medication
    const med = db.medications.find(m => m.id === sched.medicationId);
    if (!med) return false;

    // Filter by selected patient context
    const adm = db.admissions.find(a => a.id === med.admissionId);
    if (!adm || adm.status !== 'Admitted') return false;

    if (selectedAdmission && adm.id !== selectedAdmission.id) return false;

    // Filter by status tab
    if (filterSched === 'Pending') return sched.status === 'Pending';
    if (filterSched === 'Administered') return sched.status === 'Administered';
    return true;
  });

  return (
    <div className="space-y-6">

      {/* Header telemetry cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
          <Heart className="w-40 h-40" />
        </div>
        <div className="relative z-10">
          <h3 className="text-base font-extrabold text-slate-400 uppercase tracking-widest leading-none">Nursing & Wards Operations</h3>
          <h1 className="text-xl sm:text-2xl font-black text-white mt-1.5 leading-tight">Patient Bed Rounds & Vitals Clinic</h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Currently on service: <span className="text-emerald-400 font-bold underline">{db.profiles.find(p => p.id === activeNurseProfileId)?.fullName || 'Wanjiku'}</span> · Department ward roster.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
          <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* WARD BEDS MONITOR GRID COLUMN */}
        <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100 mb-3">
            Active Hospital Beds ({activeAdmissions.length} Occupied)
          </h4>

          {activeAdmissions.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-xs">
              <Activity className="w-10 h-10 stroke-1 opacity-50 mx-auto mb-2" />
              <p className="font-bold">No active admissions.</p>
              <p className="text-[10px] mt-1 text-slate-500">Go to Receptionist tab to register and admit patients.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeAdmissions.map(adm => {
                const patient = db.patients.find(p => p.id === adm.patientId);
                const lastVitals = db.vitalRecords.filter(v => v.admissionId === adm.id)[0];
                const isSelected = selectedAdmission?.id === adm.id;

                return (
                  <div
                    key={adm.id}
                    onClick={() => {
                      setSelectedAdmission(adm);
                      setShowVitalsForm(false);
                    }}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-emerald-950 border-emerald-950 text-white shadow-md' 
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100/70 shadow-xs'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-xs truncate max-w-[155px]">{patient?.fullName}</span>
                      <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase ${
                        isSelected ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {adm.bedNumber}
                      </span>
                    </div>

                    <div className="flex justify-between items-center mt-2.5 text-[9.5px] opacity-90">
                      <span>Room: {adm.ward}</span>
                      {lastVitals ? (
                        <span className={`font-bold ${lastVitals.temperature > 38.5 ? 'text-red-400' : isSelected ? 'text-emerald-400' : 'text-emerald-700'}`}>Temp: {lastVitals.temperature}°C</span>
                      ) : (
                        <span className="text-amber-500 italic">No Vitals</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* VITALS RECORDER AND MED ROUNDS COLUMN */}
        <div className="lg:col-span-8 space-y-6">
          {!selectedAdmission ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 shadow-sm h-[320px] flex flex-col justify-center items-center">
              <Thermometer className="w-12 h-12 stroke-1 mb-2 opacity-35" />
              <p className="text-sm font-bold text-slate-600">Select Ward Bed Patient Dossier</p>
              <p className="text-xs text-slate-400 max-w-xs mt-1">Please select an occupied hospital ward bed from the left panel to assess medication, manage vitals, or administer drugs.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">ACTIVE BED CLINICAL CHART</h4>
                  <h3 className="text-sm font-black text-slate-800">
                    Patient: {db.patients.find(p => p.id === selectedAdmission.patientId)?.fullName} · {selectedAdmission.ward} ({selectedAdmission.bedNumber})
                  </h3>
                </div>
                <button
                  onClick={() => setShowVitalsForm(!showVitalsForm)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-all flex items-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Record Vital Signs</span>
                </button>
              </div>

              {/* VITALS RECORD FORM */}
              {showVitalsForm && (
                <form onSubmit={handleVitalsSubmit} className="p-5 bg-emerald-50/50 border-b border-emerald-100 space-y-4">
                  <div className="flex items-center space-x-2 text-xs font-bold text-slate-800 mb-2">
                    <Activity className="w-4 h-4 text-emerald-600 animate-pulse" />
                    <span>Feature 7: Physical Vital Signs Log Entry</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    <div>
                      <label className="text-[10px] block font-bold text-slate-500 uppercase mb-1">Temperature (°C) *</label>
                      <input
                        type="number"
                        step="0.1"
                        required
                        value={temp}
                        onChange={(e) => setTemp(parseFloat(e.target.value))}
                        className="w-full text-xs bg-white border border-slate-300 rounded px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] block font-bold text-slate-500 uppercase mb-1">Blood Pressure *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 120/80"
                        value={bp}
                        onChange={(e) => setBp(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-300 rounded px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] block font-bold text-slate-500 uppercase mb-1">Pulse (bpm) *</label>
                      <input
                        type="number"
                        required
                        value={pulse}
                        onChange={(e) => setPulse(parseInt(e.target.value, 10))}
                        className="w-full text-xs bg-white border border-slate-300 rounded px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] block font-bold text-slate-500 uppercase mb-1">Oxygen Sat % *</label>
                      <input
                        type="number"
                        required
                        value={spo2}
                        onChange={(e) => setSpo2(parseInt(e.target.value, 10))}
                        className="w-full text-xs bg-white border border-slate-300 rounded px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] block font-bold text-slate-500 uppercase mb-1">Weight (kg) *</label>
                      <input
                        type="number"
                        required
                        value={weight}
                        onChange={(e) => setWeight(parseInt(e.target.value, 10))}
                        className="w-full text-xs bg-white border border-slate-300 rounded px-2.5 py-1.5"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowVitalsForm(false)}
                      className="px-3 py-1 text-xs font-bold text-slate-500"
                    >
                      Dismiss
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-xs font-black text-white"
                    >
                      Commit physiological readings
                    </button>
                  </div>
                </form>
              )}

              {/* MEDICATION ADMINISTRATION SHEETS TABLE */}
              <div className="p-5 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Features 7 & 8: MEDICATION ADMINISTRATION SHEET (MAS)</h4>
                    <p className="text-[11px] text-slate-500">Hourly dosage schedule generated from doctor clinical prescription profiles.</p>
                  </div>
                  <div className="flex bg-slate-100 p-0.5 rounded border border-slate-200 text-xs">
                    {(['Pending', 'Administered', 'All'] as const).map(option => (
                      <button
                        key={option}
                        onClick={() => setFilterSched(option)}
                        className={`px-3 py-1 text-[10.5px] font-bold rounded-md transition-all ${filterSched === option ? 'bg-white text-slate-800 shadow-sm border border-slate-200' : 'text-slate-500'}`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {filteredSchedule.length === 0 ? (
                    <div className="bg-slate-50 p-6 text-center text-slate-400 text-xs rounded-xl border border-slate-250">
                      No medication dosage round schedules currently matches your criteria folder.
                    </div>
                  ) : (
                    filteredSchedule.map(sched => {
                      const med = db.medications.find(m => m.id === sched.medicationId);
                      const drug = db.drugInventory.find(d => d?.id === med?.drugId);
                      const timeStr = new Date(sched.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                      const dateStr = new Date(sched.scheduledTime).toLocaleDateString();

                      return (
                        <div key={sched.id} className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                          <div className="flex items-center space-x-3.5">
                            <div className={`p-2.5 rounded-xl ${sched.status === 'Administered' ? 'bg-slate-100 text-slate-500' : 'bg-amber-100 text-amber-700 animate-pulse'}`}>
                              <Pill className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-extrabold text-xs text-slate-900">{drug?.name || 'Assigned Drug'}</span>
                                <span className="text-[9px] font-bold px-1.5 py-0.2 bg-slate-100 border border-slate-150 rounded">{med?.dosage}</span>
                              </div>
                              <p className="text-[10px] text-slate-500">Schedule: {dateStr} at {timeStr} · Freq: {med?.frequency} · Instructions: {med?.instructions}</p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3 ml-auto sm:ml-0">
                            {sched.status === 'Administered' ? (
                              <div className="text-right">
                                <span className="text-[10.5px] bg-slate-100 text-slate-700 font-bold px-2.5 py-1 rounded-full border border-slate-200 flex items-center space-x-1">
                                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Given</span>
                                </span>
                                <span className="text-[9px] text-slate-400 block mt-0.5 font-mono">{new Date(sched.administeredAt!).toLocaleTimeString()}</span>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleConfirmMedication(sched.id)}
                                className="text-xs px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 font-extrabold text-white rounded-lg transition-all shadow-sm cursor-pointer flex items-center space-x-1"
                              >
                                <span>Confirm Dose Given</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

            </div>
          )}
        </div>

      </div>

    </div>
  );
}
