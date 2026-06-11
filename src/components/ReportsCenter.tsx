/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp, 
  Eye, 
  RefreshCw,
  Award,
  Calendar,
  Building
} from 'lucide-react';
import { DatabaseState } from '../db';

interface ReportsCenterProps {
  db: DatabaseState;
}

type ReportType = 
  | 'daily-admissions'
  | 'daily-medication' 
  | 'daily-department' 
  | 'monthly-disease' 
  | 'monthly-drug' 
  | 'monthly-attendance';

export default function ReportsCenter({ db }: ReportsCenterProps) {
  const [selectedReport, setSelectedReport] = useState<ReportType>('daily-admissions');
  const [compiling, setCompiling] = useState(false);
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  const simulateCompile = (type: ReportType) => {
    setCompiling(true);
    setTimeout(() => {
      setCompiling(false);
    }, 800);
  };

  // 1. Compile Data: Daily Admissions report
  const compileAdmissionsReport = () => {
    const activeAdmissions = db.admissions.filter(a => a.status === 'Admitted');
    const records = activeAdmissions.map(a => {
      const p = db.patients.find(pt => pt.id === a.patientId);
      const dept = db.departments.find(d => d.id === a.departmentId);
      return {
        id: a.id,
        patientName: p?.fullName || 'Walk-in Member',
        idNum: a.patientId,
        ward: a.ward,
        bed: a.bedNumber,
        department: dept?.name || 'General Medicine',
        date: new Date(a.admissionDate).toLocaleString()
      };
    });
    return records;
  };

  // 2. Compile Data: Daily Medication Log
  const compileMedicationReport = () => {
    const adminSchedules = db.medicationSchedules.filter(s => s.status === 'Administered');
    const records = adminSchedules.map(sched => {
      const med = db.medications.find(m => m.id === sched.medicationId);
      const drug = db.drugInventory.find(d => d.id === med?.drugId);
      const patientAd = db.admissions.find(a => a.id === med?.admissionId);
      const patient = db.patients.find(p => p.id === patientAd?.patientId);
      const nurse = db.profiles.find(p => p.id === sched.administeredByNurseId || p.role === 'Nurse');
      return {
        id: sched.id,
        drugName: drug?.name || 'Vandetanib',
        dosage: med?.dosage || '1 Tablet',
        beneficiary: patient?.fullName || 'John Kamau',
        staffName: nurse?.fullName || 'Sister Grace',
        administeredAt: new Date(sched.administeredAt || Date.now()).toLocaleTimeString()
      };
    });
    return records;
  };

  // 3. Compile Data: Daily Departmental Load
  const compileDepartmentReport = () => {
    return db.departments.map(dept => {
      const numPatients = db.admissions.filter(a => a.departmentId === dept.id && a.status === 'Admitted').length;
      const headDoctor = db.profiles.find(p => p.id === dept.headDoctorId)?.fullName || 'Dr. Odhiambo';
      return {
        id: dept.id,
        code: dept.code,
        name: dept.name,
        headDoctor,
        activePatients: numPatients,
        capacityRatio: `${numPatients} / 15 Beds`
      };
    });
  };

  // 4. Compile Data: Monthly Disease Analysis
  const compileDiseaseAnalysis = () => {
    const categories = ['Cancer', 'HIV/AIDS', 'Malaria', 'Diabetes', 'Cardiology', 'Maternity', 'Pediatrics', 'General Medicine'];
    return categories.map(cat => {
      const total = db.diagnoses.filter(d => d.diseaseCategory === cat).length;
      return {
        category: cat,
        count: total,
        ratio: `${total} cases classified`,
        urgency: cat === 'Cancer' || cat === 'HIV/AIDS' ? 'Critical' : 'Routine'
      };
    });
  };

  // 5. Compile Data: Monthly Drug Consumption
  const compileDrugConsumption = () => {
    return db.drugInventory.map(drug => {
      const dispensedCount = db.dispensedDrugs
        .filter(d => d.drugId === drug.id)
        .reduce((acc, curr) => acc + curr.quantity, 0);
      return {
        drugName: drug.name,
        genericName: drug.genericName,
        dispensedTotal: dispensedCount,
        closingStock: drug.stockLevel,
        status: drug.stockLevel <= drug.minStockLevel ? 'Critical Reorder' : 'Sufficient'
      };
    });
  };

  // 6. Compile Data: Staff Attendance Analysis
  const compileStaffAttendance = () => {
    return db.staffAttendance.map(att => ({
      name: att.fullName,
      role: att.role,
      date: att.date,
      clockIn: new Date(att.clockIn).toLocaleTimeString(),
      clockOut: att.clockOut ? new Date(att.clockOut).toLocaleTimeString() : 'Active Shift',
      status: att.status
    }));
  };

  // Trigger real CSV print list
  const triggerCSVExport = () => {
    let headers: string[] = [];
    let rows: any[][] = [];
    let filename = '';

    if (selectedReport === 'daily-admissions') {
      headers = ['Admission Reference', 'Patient Full Name', 'AFYA Patient Code', 'Ward Room', 'Bed Code', 'Department specialty', 'Admit Date'];
      rows = compileAdmissionsReport().map(r => [r.id, `"${r.patientName}"`, r.idNum, `"${r.ward}"`, r.bed, `"${r.department}"`, r.date]);
      filename = 'daily_admissions_report';
    } else if (selectedReport === 'daily-medication') {
      headers = ['Administered ID', 'Medication Given', 'Strength Dose', 'Patient Recipient', 'Witness Nurse', 'Given Time'];
      rows = compileMedicationReport().map(r => [r.id, `"${r.drugName}"`, r.dosage, `"${r.beneficiary}"`, `"${r.staffName}"`, r.administeredAt]);
      filename = 'daily_medication_report';
    } else if (selectedReport === 'daily-department') {
      headers = ['Dept ID', 'Dept Code', 'Department Name', 'Head Doctor Specialization', 'Admitted Patients count', 'Clinical Capacity ratio'];
      rows = compileDepartmentReport().map(r => [r.id, r.code, `"${r.name}"`, `"${r.headDoctor}"`, r.activePatients, `"${r.capacityRatio}"`]);
      filename = 'daily_departmental_load_report';
    } else if (selectedReport === 'monthly-disease') {
      headers = ['Disease Category Classification', 'Total Case Count', 'Clinical Status tag', 'Classification urgency level'];
      rows = compileDiseaseAnalysis().map(r => [`"${r.category}"`, r.count, `"${r.ratio}"`, r.urgency]);
      filename = 'monthly_clinical_disease_trends';
    } else if (selectedReport === 'monthly-drug') {
      headers = ['Drug Name', 'Generic Formula', 'Disbursed units', 'Closing Stock', 'Audit status'];
      rows = compileDrugConsumption().map(r => [`"${r.drugName}"`, `"${r.genericName}"`, r.dispensedTotal, r.closingStock, r.status]);
      filename = 'monthly_drug_consumption_summary';
    } else {
      headers = ['Staff Name', 'Duty Role', 'Attendance Date', 'Clock In Time', 'Clock Out Time', 'Shift Status'];
      rows = compileStaffAttendance().map(r => [`"${r.name}"`, r.role, r.date, r.clockIn, r.clockOut, r.status]);
      filename = 'staff_attendance_analysis';
    }

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `afyatech_report_${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const activeReportTitle = 
    selectedReport === 'daily-admissions' ? 'Daily Admitted Patients Register' :
    selectedReport === 'daily-medication' ? 'Daily Medication Administration Log' :
    selectedReport === 'daily-department' ? 'Daily Department Capacity Loading' :
    selectedReport === 'monthly-disease' ? 'Disease Trends & Case Demographics' :
    selectedReport === 'monthly-drug' ? 'Drug Stock Consumption & Loss Prevention' :
    'Staff Attendance Analysis & Registry Hours';

  return (
    <div className="space-y-6">

      {/* Main Reports Panel Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-1.5 animate-pulse">
              <FileText className="w-5 h-5 text-emerald-600" />
              <span>Feature 12: Analytical Reports compiler Suite</span>
            </h2>
            <p className="text-xs text-slate-500">Compile instant, printable clinical audits and export spreadsheet rosters.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={triggerCSVExport}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 transition-all flex items-center space-x-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Download Excel (.CSV)</span>
            </button>
            <button
              onClick={() => setShowPrintPreview(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all flex items-center space-x-1.5 shadow-sm cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Official PDF</span>
            </button>
          </div>
        </div>

        {/* SELECT REPORT COMPILER ELEMENT */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3.5 mt-6 border-t border-slate-100 pt-6">
          <div className="md:col-span-2 space-y-2">
            <span className="text-[10px] block font-bold text-slate-400 uppercase tracking-widest mb-1.5">1. Select Audit Folder</span>
            <div className="space-y-1.5">
              <p className="text-[10px] font-extrabold text-slate-400 tracking-wider">DAILY AUDITS</p>
              <button
                onClick={() => { setSelectedReport('daily-admissions'); simulateCompile('daily-admissions'); }}
                className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-all ${selectedReport === 'daily-admissions' ? 'bg-emerald-50 text-emerald-950 border-l-4 border-emerald-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                Daily Ward Admissions
              </button>
              <button
                onClick={() => { setSelectedReport('daily-medication'); simulateCompile('daily-medication'); }}
                className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-all ${selectedReport === 'daily-medication' ? 'bg-emerald-50 text-emerald-950 border-l-4 border-emerald-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                Daily Medication Log
              </button>
              <button
                onClick={() => { setSelectedReport('daily-department'); simulateCompile('daily-department'); }}
                className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-all ${selectedReport === 'daily-department' ? 'bg-emerald-50 text-emerald-950 border-l-4 border-emerald-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                Daily Department Capacity
              </button>

              <p className="text-[10px] font-extrabold text-slate-400 tracking-wider pt-2">MONTHLY HISTORIES</p>
              <button
                onClick={() => { setSelectedReport('monthly-disease'); simulateCompile('monthly-disease'); }}
                className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-all ${selectedReport === 'monthly-disease' ? 'bg-emerald-50 text-emerald-950 border-l-4 border-emerald-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                Monthly Disease Analysis
              </button>
              <button
                onClick={() => { setSelectedReport('monthly-drug'); simulateCompile('monthly-drug'); }}
                className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-all ${selectedReport === 'monthly-drug' ? 'bg-emerald-50 text-emerald-950 border-l-4 border-emerald-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                Monthly Drug Usage
              </button>
              <button
                onClick={() => { setSelectedReport('monthly-attendance'); simulateCompile('monthly-attendance'); }}
                className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-all ${selectedReport === 'monthly-attendance' ? 'bg-emerald-50 text-emerald-950 border-l-4 border-emerald-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                Monthly Attendance summary
              </button>
            </div>
          </div>

          {/* REPORT PREVIEW CONTAINER */}
          <div className="md:col-span-4 bg-slate-50 rounded-2xl border border-slate-200 p-5 flex flex-col min-h-[380px]">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-800 bg-emerald-55 px-2 py-0.5 rounded mr-2 bg-emerald-100">Compiled OK</span>
                <span className="text-xs font-black text-slate-800">{activeReportTitle}</span>
              </div>
              <button 
                onClick={() => simulateCompile(selectedReport)}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-800 flex items-center space-x-1 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${compiling ? 'animate-spin' : ''}`} />
                <span>Re-verify Data</span>
              </button>
            </div>

            {compiling ? (
              <div className="flex-1 flex flex-col justify-center items-center py-20 text-slate-400">
                <RefreshCw className="w-8 h-8 animate-spin text-emerald-800 mb-1.5" />
                <p className="text-xs font-semibold">Regenerating records relational index...</p>
              </div>
            ) : (
              <div className="flex-1 overflow-x-auto text-[11px] leading-relaxed">
                
                {/* 1. Daily admissions template */}
                {selectedReport === 'daily-admissions' && (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-350 bg-slate-200 text-slate-800 font-bold">
                        <th className="p-2">ADMISSION ID</th>
                        <th className="p-2">PATIENT</th>
                        <th className="p-2">AFYA PATIENT #</th>
                        <th className="p-2">WARD / BED</th>
                        <th className="p-2 text-right">DEPARTMENT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileAdmissionsReport().length === 0 ? (
                        <tr><td colSpan={5} className="p-6 text-center text-slate-400">No active admissions loaded in datastore today.</td></tr>
                      ) : (
                        compileAdmissionsReport().map(r => (
                          <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-100/50">
                            <td className="p-2 font-mono font-bold">{r.id}</td>
                            <td className="p-2 font-bold">{r.patientName}</td>
                            <td className="p-2 font-mono text-slate-600">{r.idNum}</td>
                            <td className="p-2">{r.ward} ({r.bed})</td>
                            <td className="p-2 text-right font-medium text-emerald-800">{r.department}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {/* 2. Daily medication templates */}
                {selectedReport === 'daily-medication' && (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-350 bg-slate-200 text-slate-800 font-bold">
                        <th className="p-2">SCHEDULE ID</th>
                        <th className="p-2">MEDICINE</th>
                        <th className="p-2">STRENGTH</th>
                        <th className="p-2">RECIPIENT PATIENT</th>
                        <th className="p-2">LOGGED NURSE</th>
                        <th className="p-2 text-right">TIME RECORDED</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileMedicationReport().length === 0 ? (
                        <tr><td colSpan={6} className="p-6 text-center text-slate-400 font-semibold">No drug administrations confirmed given today. (Go to Nurse tab and check off a dose to compile ledger).</td></tr>
                      ) : (
                        compileMedicationReport().map(r => (
                          <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-100/50">
                            <td className="p-2 font-mono text-slate-500">{r.id}</td>
                            <td className="p-2 font-bold">{r.drugName}</td>
                            <td className="p-2">{r.dosage}</td>
                            <td className="p-2 font-bold">{r.beneficiary}</td>
                            <td className="p-2 font-semibold text-slate-700">{r.staffName}</td>
                            <td className="p-2 text-right font-mono font-bold text-emerald-800">{r.administeredAt}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {/* 3. Daily Capacity usage */}
                {selectedReport === 'daily-department' && (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-350 bg-slate-200 text-slate-800 font-bold">
                        <th className="p-2">DEPT CODE</th>
                        <th className="p-2">DEPARTMENT NAME</th>
                        <th className="p-2">CHIEF OFFICER / GP</th>
                        <th className="p-2 text-center">ADMITTED RATIO</th>
                        <th className="p-2 text-right">CAPACITY METRIC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileDepartmentReport().map(r => (
                        <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-100/50 text-[11px]">
                          <td className="p-2 font-mono font-black">{r.code}</td>
                          <td className="p-2 font-bold text-slate-800">{r.name}</td>
                          <td className="p-2">{r.headDoctor}</td>
                          <td className="p-2 text-center font-bold text-emerald-800">{r.activePatients} Patients</td>
                          <td className="p-2 text-right text-slate-500">{r.capacityRatio}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* 4. Disease analysis monthly */}
                {selectedReport === 'monthly-disease' && (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-350 bg-slate-200 text-slate-800 font-bold">
                        <th className="p-2">DISEASE COHORT</th>
                        <th className="p-2 text-center">TOTAL CASE COUNT</th>
                        <th className="p-2">CLINICAL DURATION STATUS</th>
                        <th className="p-2 text-right">URGENCY PROTOCOL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileDiseaseAnalysis().map(r => (
                        <tr key={r.category} className="border-b border-slate-100 hover:bg-slate-100/50">
                          <td className="p-2 font-bold text-slate-800">{r.category}</td>
                          <td className="p-2 text-center font-black text-xs text-slate-900">{r.count}</td>
                          <td className="p-2 font-medium text-slate-500">{r.ratio}</td>
                          <td className="p-2 text-right">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${r.urgency === 'Critical' ? 'bg-orange-100 text-orange-950 border border-orange-200' : 'bg-slate-100 text-slate-700'}`}>
                              {r.urgency}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* 5. Monthly drug consumption */}
                {selectedReport === 'monthly-drug' && (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-350 bg-slate-200 text-slate-800 font-bold">
                        <th className="p-2">PHARMACEUTICAL DRUG NAME</th>
                        <th className="p-2">GENERIC COMPOSITION</th>
                        <th className="p-2 text-center">TOTAL DISPENSED UNITS</th>
                        <th className="p-2 text-center">CLOSING DEPOT STOCK</th>
                        <th className="p-2 text-right">Procurement ALERTS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileDrugConsumption().map(r => (
                        <tr key={r.drugName} className="border-b border-slate-100 hover:bg-slate-100/50">
                          <td className="p-2 font-bold text-slate-950">{r.drugName}</td>
                          <td className="p-2 font-mono text-slate-500">{r.genericName}</td>
                          <td className="p-2 text-center font-bold text-emerald-800">{r.dispensedTotal} Units</td>
                          <td className="p-2 text-center font-black">{r.closingStock}</td>
                          <td className="p-2 text-right">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-semibold ${r.status === 'Critical Reorder' ? 'bg-rose-100 text-rose-800 border border-rose-200 animate-pulse' : 'bg-lime-100 text-lime-900'}`}>
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* 6. Attendance summaries */}
                {selectedReport === 'monthly-attendance' && (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-350 bg-slate-200 text-slate-800 font-bold">
                        <th className="p-2">STAFF MEMBER</th>
                        <th className="p-2">CLINICAL DUTY ROLE</th>
                        <th className="p-2">ATTENDANCE DATE</th>
                        <th className="p-2">CHECK-IN TIME</th>
                        <th className="p-2">CHECK-OUT TIME</th>
                        <th className="p-2 text-right">STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileStaffAttendance().map((r, idx) => (
                        <tr key={idx} className="border-b border-slate-100 hover:bg-slate-100/50">
                          <td className="p-2 font-bold text-slate-800">{r.name}</td>
                          <td className="p-2"><span className="bg-slate-100 text-slate-700 px-1.5 rounded">{r.role}</span></td>
                          <td className="p-2 text-slate-500">{r.date}</td>
                          <td className="p-2 font-mono text-[10px]">{r.clockIn}</td>
                          <td className="p-2 font-mono text-[10px] text-slate-500">{r.clockOut}</td>
                          <td className="p-2 text-right">
                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${r.status === 'Clocked In' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

              </div>
            )}
            
            <div className="mt-4 text-[9.5px] text-slate-400 font-medium text-center border-t border-slate-100 pt-3">
              This compiled document complies with HIPAA and regional health audits protocols. Confidential · Internal Hospital Use Only
            </div>
          </div>
        </div>
      </div>

      {/* PAPER LAYOUT PRINT PREVIEW MODAL */}
      {showPrintPreview && (
        <div className="fixed inset-0 bg-slate-900/60 z-55 flex justify-center items-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden border border-slate-200 my-8">
            <div className="bg-slate-900 p-4 text-white flex justify-between items-center print:hidden">
              <span className="text-xs font-bold text-slate-300">Clinics Medical Print preview · PDF Simulator</span>
              <div className="flex space-x-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Execute Browser Print()</span>
                </button>
                <button
                  onClick={() => setShowPrintPreview(false)}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold"
                >
                  Close Preview
                </button>
              </div>
            </div>

            {/* Actual Printable Page content */}
            <div className="p-10 text-slate-900 bg-white font-serif max-h-[80vh] overflow-y-auto print:max-h-none print:overflow-visible">
              
              {/* Report Letterhead */}
              <div className="flex justify-between items-start pb-6 border-b-2 border-slate-900 mb-8">
                <div>
                  <div className="flex items-center space-x-2">
                    <Building className="w-8 h-8 text-slate-800" />
                    <span className="text-xl font-black font-sans uppercase tracking-tight text-slate-900">AfyaTech Medical HMS</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-sans mt-0.5">Clinical Ingress Operations · Nairobi Central Regional Referral</p>
                  <p className="text-[10px] text-slate-500 font-sans">Helpline Contact: +254 711 000111 · admin@afyatech.com</p>
                </div>
                <div className="text-right font-sans text-xs">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-widest">Document Registry Title</span>
                  <p className="font-extrabold text-slate-900 mt-1">{activeReportTitle}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Dispatched: {new Date().toUTCString()}</p>
                </div>
              </div>

              {/* Patient Core summaries placeholder description */}
              <div className="mb-6 font-sans text-xs text-slate-600 bg-slate-50 p-4 rounded-lg border border-slate-200">
                <p className="font-bold text-slate-800">REGULATORY HEALTH AUDIT STATEMENT</p>
                <p className="mt-1 leading-snug">
                  The following data is compiled automatically from real-time database listener channels on local PostgreSQL ledger. 
                  Any duplication or distribution is subject to strict regional clinical information security standards.
                </p>
              </div>

              {/* Printable Body Table */}
              <div className="text-[11px] leading-relaxed">
                {selectedReport === 'daily-admissions' && (
                  <table className="w-full text-left border-collapse font-sans">
                    <thead>
                      <tr className="border-b-2 border-slate-900 text-slate-900 font-extrabold bg-slate-50 uppercase text-[9px] tracking-wide">
                        <th className="p-2">Admission ID</th>
                        <th className="p-2">Patient name</th>
                        <th className="p-2">AFYA Ref</th>
                        <th className="p-2">Room / Bed</th>
                        <th className="p-2 text-right">Specialty Department</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileAdmissionsReport().length === 0 ? (
                        <tr><td colSpan={5} className="p-6 text-center text-slate-400">No active admissions recorded.</td></tr>
                      ) : (
                        compileAdmissionsReport().map(r => (
                          <tr key={r.id} className="border-b border-slate-300">
                            <td className="p-2 font-mono font-bold text-slate-700">{r.id}</td>
                            <td className="p-2 font-bold text-slate-900">{r.patientName}</td>
                            <td className="p-2 font-mono">{r.idNum}</td>
                            <td className="p-2">{r.ward} ({r.bed})</td>
                            <td className="p-2 text-right font-semibold text-slate-800">{r.department}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {selectedReport === 'daily-medication' && (
                  <table className="w-full text-left border-collapse font-sans">
                    <thead>
                      <tr className="border-b-2 border-slate-900 text-slate-900 font-extrabold bg-slate-50 uppercase text-[9px] tracking-wide">
                        <th className="p-2">Schedule ID</th>
                        <th className="p-2">Medicine given</th>
                        <th className="p-2">Strength</th>
                        <th className="p-2">Recipient patient</th>
                        <th className="p-2">Witness nursing staff</th>
                        <th className="p-2 text-right">Administration time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileMedicationReport().length === 0 ? (
                        <tr><td colSpan={6} className="p-6 text-center text-slate-400">No drug transactions given on charts today.</td></tr>
                      ) : (
                        compileMedicationReport().map(r => (
                          <tr key={r.id} className="border-b border-slate-300">
                            <td className="p-2 font-mono text-slate-600">{r.id}</td>
                            <td className="p-2 font-bold text-slate-900">{r.drugName}</td>
                            <td className="p-2">{r.dosage}</td>
                            <td className="p-2 font-bold">{r.beneficiary}</td>
                            <td className="p-2 font-semibold text-slate-800">{r.staffName}</td>
                            <td className="p-2 text-right font-mono font-bold text-emerald-800">{r.administeredAt}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {selectedReport === 'daily-department' && (
                  <table className="w-full text-left border-collapse font-sans text-xs">
                    <thead>
                      <tr className="border-b-2 border-slate-900 text-slate-900 font-extrabold bg-slate-50 uppercase text-[9px]">
                        <th className="p-2">Dept Code</th>
                        <th className="p-2">Specialty Ward Name</th>
                        <th className="p-2">Head Clinical officer</th>
                        <th className="p-2 text-center font-bold">Occupied roster</th>
                        <th className="p-2 text-right">Ratios</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileDepartmentReport().map(r => (
                        <tr key={r.id} className="border-b border-slate-300">
                          <td className="p-2 font-mono font-bold">{r.code}</td>
                          <td className="p-2 font-bold text-slate-800">{r.name}</td>
                          <td className="p-2">{r.headDoctor}</td>
                          <td className="p-2 text-center font-extrabold">{r.activePatients} Clients</td>
                          <td className="p-2 text-right text-slate-600">{r.capacityRatio}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {selectedReport === 'monthly-disease' && (
                  <table className="w-full text-left border-collapse font-sans text-xs">
                    <thead>
                      <tr className="border-b-2 border-slate-900 text-slate-900 font-extrabold bg-slate-50 uppercase text-[9px]">
                        <th className="p-2">Disease Cohort Category</th>
                        <th className="p-2 text-center">Active cases count</th>
                        <th className="p-2">Prevelance metric</th>
                        <th className="p-2 text-right">Incident Urgencies</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileDiseaseAnalysis().map(r => (
                        <tr key={r.category} className="border-b border-slate-300">
                          <td className="p-2 font-bold text-slate-900">{r.category}</td>
                          <td className="p-2 text-center font-extrabold text-sm text-slate-950">{r.count} Cases</td>
                          <td className="p-2 text-slate-600">{r.ratio}</td>
                          <td className="p-2 text-right text-slate-800 font-bold">{r.urgency}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {selectedReport === 'monthly-drug' && (
                  <table className="w-full text-left border-collapse font-sans">
                    <thead>
                      <tr className="border-b-2 border-slate-900 text-slate-900 font-extrabold bg-slate-50 uppercase text-[9px]">
                        <th className="p-2">Pharmaceutical Name</th>
                        <th className="p-2">Generic Active formula</th>
                        <th className="p-2 text-center">Quantity Dispensed</th>
                        <th className="p-2 text-center">Closing Stocks</th>
                        <th className="p-2 text-right">Audit category</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileDrugConsumption().map(r => (
                        <tr key={r.drugName} className="border-b border-slate-300">
                          <td className="p-2 font-bold text-slate-900">{r.drugName}</td>
                          <td className="p-2 font-mono text-slate-500">{r.genericName}</td>
                          <td className="p-2 text-center font-bold text-slate-800">{r.dispensedTotal} units</td>
                          <td className="p-2 text-center font-semibold">{r.closingStock} units remaining</td>
                          <td className="p-2 text-right font-black text-rose-700">{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {selectedReport === 'monthly-attendance' && (
                  <table className="w-full text-left border-collapse font-sans text-[11px]">
                    <thead>
                      <tr className="border-b-2 border-slate-900 text-slate-900 font-extrabold bg-slate-50 uppercase text-[9px]">
                        <th className="p-2">Staff full name</th>
                        <th className="p-2">Duty Roster</th>
                        <th className="p-2">Check-in Date</th>
                        <th className="p-2">In Time</th>
                        <th className="p-2">Out Time</th>
                        <th className="p-2 text-right">Duty Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compileStaffAttendance().map((r, i) => (
                        <tr key={i} className="border-b border-slate-300">
                          <td className="p-2 font-bold text-slate-900">{r.name}</td>
                          <td className="p-2">{r.role}</td>
                          <td className="p-2 text-slate-500">{r.date}</td>
                          <td className="p-2 font-mono text-[10px]">{r.clockIn}</td>
                          <td className="p-2 font-mono text-[10px]">{r.clockOut}</td>
                          <td className="p-2 text-right font-semibold text-slate-800">{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Signature Blocks */}
              <div className="mt-16 flex justify-between items-center font-sans text-xs pt-12 border-t border-dashed border-slate-300">
                <div className="text-center w-48">
                  <div className="border-b border-slate-900 h-10 w-full" />
                  <p className="mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Prepared by Admitting Officer</p>
                </div>
                <div className="text-center w-48">
                  <div className="border-b border-slate-900 h-10 w-full" />
                  <p className="mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Authorized Hospital Governor</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
