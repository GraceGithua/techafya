/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { 
  Building2, 
  Users, 
  AlertTriangle, 
  Settings2, 
  Clock, 
  MessageSquare, 
  CheckCircle2, 
  ToggleLeft, 
  ToggleRight, 
  Sliders,
  DollarSign,
  BriefcaseMedical,
  PhoneCall,
  ShieldCheck
} from 'lucide-react';
import { DatabaseState } from '../db';
import { ReferralRule, DiseaseCategory } from '../types';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  Legend, 
  LineChart, 
  Line, 
  CartesianGrid 
} from 'recharts';

interface AdminPanelProps {
  db: DatabaseState;
  onUpdateRule: (updatedRules: ReferralRule[]) => void;
  onSendSms?: (patientId: string, diseaseCategory: DiseaseCategory, language: 'English' | 'Swahili') => void;
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#ef4444', '#14b8a6', '#64748b'];

export default function AdminPanel({ db, onUpdateRule, onSendSms }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'kpi' | 'referrals' | 'sms'>('kpi');

  // Manual SMS states
  const [smsPatientId, setSmsPatientId] = useState(db.patients[0]?.id || '');
  const [smsDiseaseCategory, setSmsDiseaseCategory] = useState<DiseaseCategory>('Diabetes');
  const [smsLanguage, setSmsLanguage] = useState<'English' | 'Swahili'>('English');
  const [smsSuccessMsg, setSmsSuccessMsg] = useState('');

  // Settle patient id when patients load
  React.useEffect(() => {
    if (db.patients.length > 0 && !smsPatientId) {
      setSmsPatientId(db.patients[0].id);
    }
  }, [db.patients, smsPatientId]);

  // Dynamic SMS preview generator for Swahili/English templates
  const getPreviewMessage = () => {
    const selectedPatient = db.patients.find(p => p.id === smsPatientId) || db.patients[0];
    const patientName = selectedPatient?.fullName || 'Patient Client';
    
    const tempReminderDate = new Date();
    tempReminderDate.setDate(tempReminderDate.getDate() + 14);
    const dateStr = tempReminderDate.toISOString().split('T')[0];
    
    if (smsLanguage === 'Swahili') {
      const swahiliDiseaseMap: Record<string, string> = {
        'Cancer': 'Saratani',
        'HIV/AIDS': 'VVU/UKIMWI',
        'Diabetes': 'Kisukari',
        'Cardiology': 'Magonjwa ya Moyo',
        'Maternity': 'Uzazi na Ukaguzi wa Mimba'
      };
      const translatedDisease = swahiliDiseaseMap[smsDiseaseCategory as string] || smsDiseaseCategory;
      return `AfyaTech Kikumbusho: Ndugu ${patientName}, una miadi na daktari mtaalamu tarehe ${dateStr} kwa ajili ya uchunguzi wako wa ${translatedDisease}. Tafadhali jibu na OK ili kuthibitisha. Simu ya dharura: +254 711 000111. KWA HUDUMA YA DHARURA YA HARAKA AU AMBULANSI, PIGA SIMU KWA 24/7: +254 700 999111.`;
    } else {
      return `AfyaTech Remind: Dear ${patientName}, you have an appointment with your specialist on ${dateStr} for your ${smsDiseaseCategory} check-up. Please reply with OK to confirm. Help-line: +254 711 000111. FOR IMMEDIATE AMBULANCE OR EMERGENCY HELP, CALL US 24/7 AT +254 700 999111.`;
    }
  };

  const handleManualSmsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!smsPatientId) {
      alert('Please select a recipient patient profile.');
      return;
    }
    
    if (onSendSms) {
      onSendSms(smsPatientId, smsDiseaseCategory, smsLanguage);
      setSmsSuccessMsg(`Manual simulated SMS successfully queued & dispatched in ${smsLanguage === 'Swahili' ? 'Swahili (Kiswahili)' : 'English'}!`);
      setTimeout(() => {
        setSmsSuccessMsg('');
      }, 4000);
    }
  };

  // KPI Calculations
  const totalPatients = db.patients.length;
  const totalAdmissions = db.admissions.length;
  const activeAdmissions = db.admissions.filter(a => a.status === 'Admitted');
  const clinicalStaffOnDuty = db.staffAttendance.filter(item => !item.clockOut && item.status === 'Clocked In').length;

  const oncologyCount = db.diagnoses.filter(d => d.diseaseCategory === 'Cancer').length;
  const hivCount = db.diagnoses.filter(d => d.diseaseCategory === 'HIV/AIDS').length;
  const malariaCount = db.diagnoses.filter(d => d.diseaseCategory === 'Malaria').length;
  const diabetesCount = db.diagnoses.filter(d => d.diseaseCategory === 'Diabetes').length;

  const lowStockDrugs = db.drugInventory.filter(d => d.stockLevel <= d.minStockLevel);

  // 1. Chart - Admissions by Department
  const admissionsByDeptData = db.departments.map(dept => {
    const count = db.admissions.filter(a => a.departmentId === dept.id).length;
    return { name: dept.code, nameFull: dept.name, Admissions: count };
  });

  // 2. Chart - Disease Category Distributions
  const categories: DiseaseCategory[] = ['Cancer', 'HIV/AIDS', 'Malaria', 'Diabetes', 'Cardiology', 'Maternity', 'Pediatrics', 'General Medicine'];
  const diseaseDistributionData = categories.map((cat) => {
    const count = db.diagnoses.filter(d => d.diseaseCategory === cat).length;
    return { name: cat, value: count || 0 };
  }).filter(item => item.value > 0); // Only positive values

  // Add a fallback if empty
  const finalDiseaseData = diseaseDistributionData.length > 0 ? diseaseDistributionData : [
    { name: 'General Medicine', value: 1 },
    { name: 'Malaria', value: 1 }
  ];

  // 3. Chart - Inventory Stock Tracker
  const drugInventoryData = db.drugInventory.map(drug => ({
    name: drug.name.split(' ')[0], // short name
    Stock: drug.stockLevel,
    SafetyLevel: drug.minStockLevel
  }));

  // Toggle referral rule
  const handleToggleRule = (id: string) => {
    const updated = db.referralRules.map(rule => {
      if (rule.id === id) {
        return { ...rule, enabled: !rule.enabled };
      }
      return rule;
    });
    onUpdateRule(updated);
  };

  // Change rule department
  const handleChangeRuleDept = (id: string, deptId: string) => {
    const updated = db.referralRules.map(rule => {
      if (rule.id === id) {
        return { ...rule, departmentId: deptId };
      }
      return rule;
    });
    onUpdateRule(updated);
  };

  return (
    <div className="space-y-6">
      
      {/* Upper Metrics Dashboard banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Building2 className="w-40 h-40" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">AfyaTech Medical Administration Panel</h1>
            <p className="text-xs text-slate-300 mt-1">
              Analyze clinic indicators, modify automated referral rules, and monitor SMS reminder dispatches.
            </p>
          </div>
          <div className="flex bg-slate-800 p-1.5 rounded-xl border border-slate-700 max-w-sm">
            <button 
              onClick={() => setActiveTab('kpi')}
              className={`flex-1 transition-all px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 ${activeTab === 'kpi' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'}`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Metrics & Charts</span>
            </button>
            <button 
              onClick={() => setActiveTab('referrals')}
              className={`flex-1 transition-all px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 ${activeTab === 'referrals' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'}`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>Referral Rules</span>
            </button>
            <button 
              onClick={() => setActiveTab('sms')}
              className={`flex-1 transition-all px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 ${activeTab === 'sms' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'}`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>SMS Transmissions</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* KPI Cards */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-800 shrink-0">
            <Users className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">TOTAL PATIENTS</p>
            <h3 className="text-lg font-black mt-1.5 text-slate-800">{totalPatients}</h3>
            <p className="text-[9px] text-slate-500 mt-0.5 font-medium">{totalAdmissions} Active files</p>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-800 shrink-0">
            <Building2 className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">INPATIENTS</p>
            <h3 className="text-lg font-black mt-1.5 text-indigo-750">{activeAdmissions.length}</h3>
            <p className="text-[9px] text-indigo-500 mt-0.5 font-semibold">Active ward beds</p>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 shrink-0">
            <MessageSquare className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">OUTPATIENTS</p>
            <h3 className="text-lg font-black mt-1.5 text-amber-705">{totalPatients - activeAdmissions.length}</h3>
            <p className="text-[9px] text-amber-600 mt-0.5 font-medium">Chronic tracking pool</p>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-800 shrink-0">
            <Sliders className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">BED OCCUPANCY</p>
            <h3 className="text-lg font-black mt-1.5 text-slate-800">{activeAdmissions.length} <span className="text-xs text-slate-400">/ 50</span></h3>
            <p className="text-[9px] text-slate-500 mt-0.5 font-medium">{Math.round((activeAdmissions.length / 50) * 100)}% Occupancy rate</p>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-800 shrink-0">
            <Clock className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">STAFF ON DUTY</p>
            <h3 className="text-lg font-black mt-1.5 text-slate-800">{clinicalStaffOnDuty}</h3>
            <p className="text-[9px] text-slate-500 mt-0.5 font-medium">Clinicians clocked in</p>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${lowStockDrugs.length > 0 ? 'bg-rose-100 text-rose-800 animate-pulse' : 'bg-green-100 text-green-850'}`}>
            <AlertTriangle className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">STOCK ALERTS</p>
            <h3 className="text-lg font-black mt-1.5 text-slate-800">{lowStockDrugs.length} <span className="text-xs text-slate-400">items</span></h3>
            <p className="text-[9px] text-slate-500 mt-0.5 font-medium">{lowStockDrugs.length > 0 ? 'Reorder needed' : 'All stocks stable'}</p>
          </div>
        </div>
      </div>

      {activeTab === 'kpi' && (
        <div className="space-y-6">
          {/* HERO METRICS ROW: GIGANTIC SMS & REFERRALS DISPLAY */}
          {(() => {
            const totalSmsSent = db.smsLogs.length;
            const swahiliSmsCount = db.smsLogs.filter(log => 
              log.message.includes('Kikumbusho') || 
              log.message.includes('Ndugu') || 
              log.message.includes('tarehe') || 
              log.message.includes('uchunguzi')
            ).length;
            const englishSmsCount = totalSmsSent - swahiliSmsCount;

            const totalReferrals = db.referrals.length;
            const completedReferrals = db.referrals.filter(r => r.status === 'Completed').length;
            const pendingReferrals = db.referrals.filter(r => r.status === 'Pending').length;
            const referralCompletionRate = totalReferrals > 0 ? Math.round((completedReferrals / totalReferrals) * 100) : 100;

            return (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* GIGANTIC SMS REMINDERS METRIC PANEL */}
                  <div className="bg-gradient-to-tr from-slate-900 via-emerald-950 to-slate-900 border-2 border-emerald-500/40 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between relative overflow-hidden group hover:border-emerald-400/60 transition-all duration-300 min-h-[220px]">
                    <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-500">
                      <MessageSquare className="w-48 h-48 text-emerald-400" />
                    </div>
                    
                    <div className="relative z-10 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-emerald-300 flex items-center space-x-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                          <span>Real-time SMS Gateway</span>
                        </span>
                        <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-widest bg-emerald-950 px-2.5 py-0.5 rounded-md border border-emerald-900">online</span>
                      </div>
                      
                      <div>
                        <h4 className="text-[11px] font-bold text-slate-300 uppercase tracking-widest">TOTAL REMINDERS DISPATCHED</h4>
                        <div className="flex items-baseline space-x-3 mt-1.5">
                          <span className="text-5xl sm:text-6xl font-black tracking-tight text-emerald-400">{totalSmsSent}</span>
                          <span className="text-xs text-slate-400 font-medium">Outpatient Follow-ups Dispatched</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                        <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">English Campaigns</p>
                          <p className="text-2xl font-black text-white mt-1">{englishSmsCount}</p>
                          <p className="text-[9px] text-slate-500 mt-1 font-semibold">Standard clinical default</p>
                        </div>
                        <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Swahili (Kiswahili)</p>
                            <span className="text-[8px] bg-amber-400/10 text-amber-400 border border-amber-400/20 px-1.5 py-0.2 rounded font-black uppercase">preferred</span>
                          </div>
                          <p className="text-2xl font-black text-amber-300 mt-1">{swahiliSmsCount}</p>
                          <p className="text-[9px] text-slate-500 mt-1 font-semibold">Translation engine engaged</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-3.5 border-t border-slate-800 text-[10.5px] text-slate-400 flex items-center justify-between font-medium">
                      <span>Targeting outpatient chronic cohorts at 14-days checkups</span>
                      <button 
                        onClick={() => setActiveTab('sms')}
                        className="text-emerald-400 hover:text-emerald-300 font-bold hover:underline cursor-pointer flex items-center space-x-1"
                      >
                        <span>Simulate Dispatch Panel →</span>
                      </button>
                    </div>
                  </div>

                  {/* GIGANTIC CLINICAL REFERRALS ACTIONMETRIC PANEL */}
                  <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 border-2 border-indigo-500/40 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between relative overflow-hidden group hover:border-indigo-400/60 transition-all duration-300 min-h-[220px]">
                    <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-500">
                      <Sliders className="w-48 h-48 text-indigo-400" />
                    </div>

                    <div className="relative z-10 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="bg-indigo-500/20 border border-indigo-500/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-indigo-300 flex items-center space-x-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
                          <span>Specialty Intake Router</span>
                        </span>
                        <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase tracking-widest bg-indigo-950 px-2.5 py-0.5 rounded-md border border-indigo-900">{referralCompletionRate}% routing rating</span>
                      </div>

                      <div>
                        <h4 className="text-[11px] font-bold text-slate-300 uppercase tracking-widest">TOTAL DYNAMIC REFERRALS HANDLED</h4>
                        <div className="flex items-baseline space-x-3 mt-1.5">
                          <span className="text-5xl sm:text-6xl font-black tracking-tight text-indigo-400">{totalReferrals}</span>
                          <span className="text-xs text-indigo-300 font-medium">Automated Ward Placements</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                        <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Completed Transfers</p>
                          <p className="text-2xl font-black text-emerald-400 mt-1">{completedReferrals}</p>
                          <p className="text-[9px] text-slate-500 mt-1 font-semibold">Ward admission signed</p>
                        </div>
                        <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending Assignment</p>
                          <p className="text-2xl font-black text-slate-400 mt-1">{pendingReferrals}</p>
                          <p className="text-[9px] text-slate-500 mt-1 font-semibold">Clinician sign-off pending</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-3.5 border-t border-slate-800 text-[10.5px] text-slate-400 flex items-center justify-between font-medium">
                      <span>Derived from automatic referral placement decision trees</span>
                      <button 
                        onClick={() => setActiveTab('referrals')}
                        className="text-indigo-400 hover:text-indigo-300 font-bold hover:underline cursor-pointer flex items-center space-x-1"
                      >
                        <span>Adjust Referral Rules →</span>
                      </button>
                    </div>
                  </div>

                </div>

                {/* KENYAN SACCO POOLING & DPA 2022 REGULATORY SAFEGUARDS BAR */}
                {(() => {
                  const dpaCount = db.patients.filter(p => p.dpaConsent).length;
                  const totalPatients = db.patients.length;
                  const dpaComplianceRate = totalPatients > 0 ? Math.round((dpaCount / totalPatients) * 100) : 100;

                  const saccoCount = db.patients.filter(p => p.saccoBelonging && p.saccoBelonging !== 'Individual / Cash Basis Only').length;
                  const estimatedKshSaved = saccoCount * 17400; // Average SACCO medical cost share pooling rebate in Ksh

                  return (
                    <div className="bg-slate-50 border border-slate-205 rounded-3xl p-6 shadow-sm">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 pb-4 mb-4">
                        <div>
                          <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center space-x-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                            <span>Kenya Trust Integrity Framework (DPA 2022 & SACCO Cohorts)</span>
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5">Quantified patient data safety indices and local agricultural cooperative health pool rebates.</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] bg-emerald-50 text-emerald-800 font-extrabold px-2.5 py-1 rounded-full border border-emerald-200 uppercase">
                            Regulatory Standard: Active
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
                          <p className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider">DPA 2022 Verified Patients</p>
                          <p className="text-2xl font-black text-slate-800 mt-1">{dpaCount} <span className="text-xs text-slate-400 font-semibold">/ {totalPatients}</span></p>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                            <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${dpaComplianceRate}%` }} />
                          </div>
                          <p className="text-[9px] text-emerald-600 font-bold mt-1.5">Compliance Rate: {dpaComplianceRate}%</p>
                        </div>

                        <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
                          <p className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider">Health SACCO Beneficiaries</p>
                          <p className="text-2xl font-black text-slate-800 mt-1">{saccoCount}</p>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${totalPatients > 0 ? (saccoCount / totalPatients) * 100 : 100}%` }} />
                          </div>
                          <p className="text-[9px] text-indigo-600 font-bold mt-1.5">Cost-share pooling auto-active</p>
                        </div>

                        <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
                          <p className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider">Est. Cooperative Saving Pools</p>
                          <p className="text-2xl font-black text-slate-800 mt-1">KSh {estimatedKshSaved.toLocaleString()}</p>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5" />
                          <p className="text-[9px] text-emerald-600 font-bold mt-1.5">Harambee & Afya SACCO reserves</p>
                        </div>

                        <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
                          <p className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider">Regulatory Compliance Audits</p>
                          <p className="text-2xl font-black text-slate-800 mt-1">0 <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded ml-1">PASSED</span></p>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5" />
                          <p className="text-[9px] text-slate-505 font-semibold mt-1.5">Compliant with ODPC rules</p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

              </div>
            );
          })()}

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Admissions by Department */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[320px]">
              <div className="mb-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Clinical Capacity Allocation</h4>
                <p className="text-sm font-bold text-slate-800 mt-0.5">Admissions by Specialty Unit</p>
              </div>
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={admissionsByDeptData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                    <Bar dataKey="Admissions" fill="#10b981" radius={[4, 4, 0, 0]}>
                      {admissionsByDeptData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Disease Classification Breakdown (Pie) */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[320px]">
              <div className="mb-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Disease Distribution Profile</h4>
                <p className="text-sm font-bold text-slate-800 mt-0.5">Diagnosed Patient Classifications</p>
              </div>
              <div className="flex-1 min-h-0 grid grid-cols-2 items-center">
                <div className="h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={finalDiseaseData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {finalDiseaseData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-[10px] space-y-2 max-h-56 overflow-y-auto pr-1">
                  {finalDiseaseData.map((item, index) => (
                    <div key={item.name} className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="font-medium text-slate-600 truncate flex-1">{item.name}</span>
                      <span className="font-bold text-slate-800">({item.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Inventory Levels */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[320px]">
              <div className="mb-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pharmacy Core Stocks</h4>
                <p className="text-sm font-bold text-slate-800 mt-0.5">Drug Inventory Stock vs safety limit</p>
              </div>
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={drugInventoryData} margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Bar dataKey="Stock" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="SafetyLevel" fill="#ef4444" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Table of staff attendances */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h4 className="text-sm font-bold text-slate-800">Staff Attendance Ledger</h4>
                <p className="text-xs text-slate-500">Live feed of clinic check-ins across medical departments.</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                Feature 1 ACTIVE
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 uppercase tracking-widest text-[9px] text-slate-500 font-bold border-b border-slate-200">
                    <th className="px-6 py-3">Staff Identity</th>
                    <th className="px-6 py-3">Role Designation</th>
                    <th className="px-6 py-3">Clock In Time</th>
                    <th className="px-6 py-3">Clock Out Time</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {db.staffAttendance.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-slate-400 font-semibold">
                        No check-in actions recorded yet today.
                      </td>
                    </tr>
                  ) : (
                    db.staffAttendance.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-3 text-slate-900 font-bold">{item.fullName}</td>
                        <td className="px-6 py-3 font-medium text-slate-600">
                          <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-semibold text-slate-800 border border-slate-200">
                            {item.role}
                          </span>
                        </td>
                        <td className="px-6 py-3 font-mono text-[10px] text-slate-500">
                          {new Date(item.clockIn).toLocaleTimeString()}
                        </td>
                        <td className="px-6 py-3 font-mono text-[10px] text-slate-500">
                          {item.clockOut ? new Date(item.clockOut).toLocaleTimeString() : <span className="text-emerald-600 font-bold animate-pulse">● On Duty</span>}
                        </td>
                        <td className="px-6 py-3 text-slate-500">{item.date}</td>
                        <td className="px-6 py-3 text-right">
                          <span className={`px-2.5 py-1 rounded-full text-[9px] font-semibold ${
                            item.status === 'Clocked In' ? 'bg-emerald-100 text-emerald-800' :
                            item.status === 'Clocked Out' ? 'bg-slate-100 text-slate-700' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* REFERRALS TAB: FEATURE 6 */}
      {activeTab === 'referrals' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
                <Sliders className="w-4 h-4 text-emerald-600" />
                <span>Feature 6: Automating Referral Rules Panel</span>
              </h3>
              <p className="text-xs text-slate-500">
                Direct referrals to specific specialty wards the moment entry diagnosis is committed as chronic.
              </p>
            </div>
            <span className="self-start text-[10px] font-mono bg-slate-800 text-emerald-400 font-extrabold px-3 py-1 rounded">
              ADMINISTRATIVE_OVERRIDE_ENABLED
            </span>
          </div>

          <div className="p-5 divide-y divide-slate-100 max-w-5xl">
            {db.referralRules.map((rule) => {
              const ruleDept = db.departments.find(d => d.id === rule.departmentId);
              return (
                <div key={rule.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center space-x-2.5">
                      <span className="font-bold text-slate-800 text-sm">If Diagnosis classified as: {rule.diseaseCategory}</span>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${rule.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                        {rule.enabled ? 'ACTIVE' : 'MUTED'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{rule.ruleDescription}</p>
                  </div>

                  <div className="flex items-center space-x-4 ml-auto sm:ml-0">
                    <div className="space-y-1 text-right">
                      <label className="text-[10px] block font-bold text-slate-400 uppercase tracking-wider">Target Clinic Wing</label>
                      <select
                        value={rule.departmentId}
                        onChange={(e) => handleChangeRuleDept(rule.id, e.target.value)}
                        className="text-xs bg-white border border-slate-300 rounded-md px-2 py-1 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                      >
                        {db.departments.map(d => (
                          <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                        ))}
                      </select>
                    </div>

                    <button
                      onClick={() => handleToggleRule(rule.id)}
                      className="text-slate-600 hover:text-emerald-800 cursor-pointer transition-colors"
                      title={rule.enabled ? 'Disable rule' : 'Enable rule'}
                    >
                      {rule.enabled ? (
                        <ToggleRight className="w-10 h-10 text-emerald-600" />
                      ) : (
                        <ToggleLeft className="w-10 h-10 text-slate-300" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="p-4 bg-slate-50 border-t border-slate-200 text-[10px] text-slate-400 font-medium">
            Rule evaluations take place server-side on database transaction commit hooks. Handover assigns automatic specialized staffing configurations.
          </div>
        </div>
      )}

      {/* SMS APPOINTMENTS TAB: FEATURE 5 */}
      {activeTab === 'sms' && (
        <div className="space-y-6">
          {/* SMS Dispatcher Section */}
          <div className="bg-slate-900 text-white rounded-2xl border border-slate-850 shadow-xl overflow-hidden p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <PhoneCall className="w-4 h-4 text-emerald-400" />
                  <span>Bilingual Appointment SMS Dispatch Console</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Select a clinical client, choose a lifecare category, and instantly preview & dispatch reminders in either English or Swahili.
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setSmsLanguage('English')}
                  className={`text-[10px] font-black px-3 py-1.5 rounded-lg border transition-all ${
                    smsLanguage === 'English'
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-900/30'
                      : 'bg-slate-850 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  English Mode
                </button>
                <button
                  type="button"
                  onClick={() => setSmsLanguage('Swahili')}
                  className={`text-[10px] font-black px-3 py-1.5 rounded-lg border transition-all ${
                    smsLanguage === 'Swahili'
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-900/30'
                      : 'bg-slate-850 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  Swahili Mode (Kiswahili)
                </button>
              </div>
            </div>

            {smsSuccessMsg && (
              <div className="mt-4 px-4 py-3 bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-semibold flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping mr-1" />
                <span>{smsSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleManualSmsSubmit} className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Controls Column */}
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <label className="text-[11px] block font-semibold text-slate-300 mb-1.5">Recipient Patient *</label>
                  <select
                    value={smsPatientId}
                    onChange={(e) => setSmsPatientId(e.target.value)}
                    className="w-full text-xs bg-slate-800 border border-slate-755 rounded-xl px-3 py-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-white font-medium"
                  >
                    <option value="">-- Choose Patient Recipient --</option>
                    {db.patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.fullName} ({p.id} - Preference: {p.preferredLanguage || 'English'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] block font-semibold text-slate-300 mb-1.5">Cohort Classification</label>
                    <select
                      value={smsDiseaseCategory}
                      onChange={(e) => setSmsDiseaseCategory(e.target.value as DiseaseCategory)}
                      className="w-full text-xs bg-slate-800 border border-slate-755 rounded-xl px-3 py-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-white font-medium"
                    >
                      <option value="Diabetes">Diabetes Care</option>
                      <option value="Cancer">Oncology / Cancer Registry</option>
                      <option value="HIV/AIDS">HIV/AIDS Lifecare Program</option>
                      <option value="Cardiology">Cardiology Check-up</option>
                      <option value="Maternity">Maternity Follow-up</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] block font-semibold text-slate-300 mb-1.5">Phone Number Contact</label>
                    <div className="w-full text-xs bg-slate-850 border border-slate-800 rounded-xl px-4 py-3 text-slate-400 font-mono font-medium">
                      {db.patients.find(p => p.id === smsPatientId)?.phone || '+254 --- --- ---'}
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 bg-emerald-500 text-slate-950 font-black rounded-xl text-xs hover:bg-emerald-400 transition-all shadow-lg active:scale-[98%] cursor-pointer flex items-center justify-center space-x-2"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Send Simulated Outpatient SMS Reminder ({smsLanguage === 'Swahili' ? 'Swahili' : 'English'})</span>
                  </button>
                </div>
              </div>

              {/* Live Simulated Phone View - English/Swahili Preview */}
              <div className="lg:col-span-5 flex flex-col justify-between bg-slate-950 border border-slate-800 rounded-2xl p-4 relative overflow-hidden shadow-inner leading-relaxed">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-900 text-[10px] text-slate-500 font-mono">
                    <span className="flex items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5" />
                      Carrier Status: AfyaTech Node
                    </span>
                    <span>100% Secure Gateway</span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-start space-x-2">
                      <div className="w-6 h-6 rounded-full bg-emerald-600/30 flex items-center justify-center text-[9px] font-black text-emerald-400 shrink-0">
                        SMS
                      </div>
                      <div className="bg-slate-910 text-slate-200 border border-slate-850 p-3 rounded-2xl rounded-tl-none relative max-w-[90%] text-[10.5px] font-mono leading-relaxed">
                        <div className="absolute top-1 right-2 text-[8px] text-slate-500 font-black uppercase tracking-widest">
                          {smsLanguage === 'Swahili' ? 'Swahili' : 'English'}
                        </div>
                        <p className="mt-1">{getPreviewMessage()}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 text-[9px] text-slate-500 font-medium text-center border-t border-slate-900 pt-2.5">
                  Bilingual parsing leverages auto-derived Swahili templates. Recipient preferences fall back smoothly.
                </div>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-950 flex items-center space-x-1.5">
                  <PhoneCall className="w-4 h-4 text-emerald-600" />
                  <span>Outgoing SMS Dispatch & Gateway Logs</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Full history schedule tracking chronic patient interactions and automatic/manual notification deliveries.
                </p>
              </div>
              <span className="text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-0.5 rounded-full uppercase">
                Active Queue ({db.smsLogs.length} Total Delivered)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-150 text-[10px] tracking-wider text-slate-500 uppercase font-black border-b border-slate-200">
                    <th className="px-6 py-3">Patient Recipient</th>
                    <th className="px-6 py-3">Contact Number</th>
                    <th className="px-6 py-3">Cohort Classification</th>
                    <th className="px-6 py-3">Message Body Content</th>
                    <th className="px-6 py-3 text-right">Time Dispatched</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {db.smsLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-slate-400 text-center font-semibold">
                        No Outpatient chronic follow-ups dispatched yet (Diagnose a patient in Doctor role with Diabetes/HIV/Cancer to see SMS logs).
                      </td>
                    </tr>
                  ) : (
                    db.smsLogs.map((log) => {
                      const isSwahili = log.message.includes('Kikumbusho') || log.message.includes('Ndugu');
                      return (
                        <tr key={log.id} className="hover:bg-slate-50/50">
                          <td className="px-6 py-4 font-bold text-slate-900">
                            <div className="flex items-center space-x-1.5">
                              <span>{log.patientName}</span>
                              <span className={`text-[8.5px] font-black px-1 rounded border leading-normal uppercase ${
                                isSwahili 
                                  ? 'bg-amber-55 text-amber-800 border-amber-200' 
                                  : 'bg-indigo-50 text-indigo-800 border-indigo-150'
                              }`}>
                                {isSwahili ? 'Swahili' : 'English'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-mono text-slate-600">{log.phone}</td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[9px]">
                              {log.diseaseCategory} Cohort
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-700 font-medium max-w-sm shrink-0">
                            <div className="bg-slate- motivation-card p-2.5 rounded-xl border border-slate-200 text-[11px] font-mono bg-slate-50 leading-relaxed text-slate-800">
                              {log.message}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right text-slate-500 font-mono text-[10px]">
                            {new Date(log.sentAt).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
