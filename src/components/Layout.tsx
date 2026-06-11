/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Bell, 
  Database, 
  Activity, 
  Clock, 
  LogOut, 
  LogIn, 
  ShieldAlert,
  ChevronDown,
  Sparkles,
  PhoneCall,
  Laptop
} from 'lucide-react';
import { UserRole, Profile, SystemNotification } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  profiles: Profile[];
  notifications: SystemNotification[];
  onMarkAllRead: () => void;
  onClearNotification: (id: string) => void;
  onClockIn: () => void;
  onClockOut: () => void;
  isClockedIn: boolean;
  clockInTime: string | null;
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onTriggerEmergency?: (message: string) => void;
}

// Function to play a clean high-fidelity synthetic notification ring
export function playNotificationBeep(isEmergency = false) {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const duration = isEmergency ? 0.7 : 0.25;

    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(isEmergency ? 0.15 : 0.08, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    if (isEmergency) {
      // Create sirenic medical dual oscillator alarm
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();

      osc1.type = 'sawtooth';
      osc2.type = 'sine';

      osc1.frequency.setValueAtTime(320, audioCtx.currentTime);
      osc2.frequency.setValueAtTime(450, audioCtx.currentTime);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc1.start();
      osc2.start();

      osc1.stop(audioCtx.currentTime + duration);
      osc2.stop(audioCtx.currentTime + duration);
    } else {
      const oscillator = audioCtx.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
      oscillator.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.15);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    }
  } catch (e) {
    console.log('Audio Autoplay browser guard prevented beep.');
  }
}

export function Layout({
  currentRole,
  onChangeRole,
  profiles,
  notifications,
  onMarkAllRead,
  onClearNotification,
  onClockIn,
  onClockOut,
  isClockedIn,
  clockInTime,
  children,
  activeTab,
  setActiveTab,
  onTriggerEmergency
}: LayoutProps) {
  const [showRoleSelector, setShowRoleSelector] = useState(false);
  const [showAlertsDrawer, setShowAlertsDrawer] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Incident state tags
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [emergencyReason, setEmergencyReason] = useState('Code Blue: Cardiac/Respiratory arrest');
  const [customEmergencyMessage, setCustomEmergencyMessage] = useState('');
  const [emergencySuccess, setEmergencySuccess] = useState('');

  // Auto tick clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Beep when a new notification is added
  const [prevNotifCount, setPrevNotifCount] = useState(notifications.length);
  useEffect(() => {
    if (notifications.length > prevNotifCount) {
      const latest = notifications[0];
      if (latest && (latest.userRole === currentRole || latest.userRole === 'All')) {
        const isEmergency = latest.message.includes('🚨') || latest.message.toLowerCase().includes('emergency') || latest.message.toLowerCase().includes('crisis');
        playNotificationBeep(isEmergency);
      }
    }
    setPrevNotifCount(notifications.length);
  }, [notifications.length, currentRole]);

  const activeUser = profiles.find(p => p.role === currentRole) || profiles[0];
  const unreadCount = notifications.filter(n => !n.isRead && (n.userRole === currentRole || n.userRole === 'All')).length;
  const filteredNotifications = notifications.filter(n => n.userRole === currentRole || n.userRole === 'All');

  const tabs = [
    { id: 'dashboard', label: `${currentRole} Hub` },
    { id: 'reports', label: 'Reports & Export' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Upper Status Marquee */}
      <div className="bg-emerald-950 text-emerald-100 px-4 py-2 text-xs font-semibold flex flex-wrap justify-between items-center border-b border-emerald-900">
        <div className="flex items-center space-x-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>AfyaTech HMS Cloud Ingress Node: Online</span>
          <span className="text-emerald-400 hidden md:inline">|</span>
          <span className="hidden md:inline bg-emerald-950 px-2 py-0.5 rounded text-[10px] border border-emerald-900">Hospital Queue Advisor Engaged</span>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5 text-emerald-300" />
            <span>{currentTime.toLocaleDateString()} {currentTime.toLocaleTimeString()} UTC</span>
          </div>
        </div>
      </div>

      {/* Main Responsive Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-[1650px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            
            {/* Project Branding */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-200">
                <Activity className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="text-lg font-bold tracking-tight text-slate-900">AfyaTech</span>
                  <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded-full">v1.2 Full-Stack</span>
                </div>
                <p className="text-[10px] text-slate-500">Hospital Management Suite</p>
              </div>
            </div>

            {/* Modular Navigation Tabs in Header */}
            <nav className="hidden md:flex space-x-1 bg-slate-100 p-1 rounded-lg">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-xs font-semibold rounded-md transition-all duration-150 ${
                    activeTab === tab.id
                      ? 'bg-white text-emerald-900 shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            {/* User Interaction Controls */}
            <div className="flex items-center space-x-4">
              
              {/* Quick Clock-in Badge */}
              <div className="hidden lg:flex items-center space-x-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                <div className={`w-2 h-2 rounded-full ${isClockedIn ? 'bg-emerald-500' : 'bg-rose-400'}`} />
                <span className="text-[11px] font-semibold text-slate-600">
                  {isClockedIn ? 'Clocked In' : 'Clocked Out'}
                </span>
                <button
                  onClick={isClockedIn ? onClockOut : onClockIn}
                  className={`ml-2 text-[10px] px-2 py-0.5 rounded font-bold transition-all ${
                    isClockedIn 
                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-700' 
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {isClockedIn ? 'Clock Out' : 'Clock In'}
                </button>
              </div>

              {/* Real-time Web Notification Bell */}
              <button
                onClick={() => setShowAlertsDrawer(true)}
                className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
                id="alerts-bell-btn"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 w-4 bg-rose-500 items-center justify-center rounded-full text-white text-[9px] font-bold ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Role switcher dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowRoleSelector(!showRoleSelector)}
                  className="flex items-center space-x-2.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 transition-all cursor-pointer shadow-xs text-left"
                >
                  <img
                    src={activeUser.avatarUrl}
                    alt={activeUser.fullName}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-lg object-cover ring-2 ring-emerald-500/20"
                  />
                  <div className="hidden sm:block">
                    <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider leading-none">ROLE SWITCHER</div>
                    <div className="text-xs font-bold text-slate-800 leading-tight flex items-center space-x-1">
                      <span>{activeUser.fullName}</span>
                      <span className="bg-amber-100 text-amber-900 border border-amber-200 font-bold px-1 py-0.2 rounded text-[9px] scale-95">{currentRole}</span>
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>

                <AnimatePresence>
                  {showRoleSelector && (
                    <>
                      <div className="fixed inset-0 z-30" onClick={() => setShowRoleSelector(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden z-40"
                      >
                        <div className="p-4 bg-slate-900 text-white">
                          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Superuser Simulation</p>
                          <h4 className="text-sm font-bold text-white flex items-center space-x-1.5 mt-1">
                            <Sparkles className="w-4 h-4 text-emerald-400" />
                            <span>Select Simulated Profile</span>
                          </h4>
                        </div>
                        <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                          {profiles.map(p => (
                            <button
                              key={p.id}
                              onClick={() => {
                                onChangeRole(p.role);
                                setShowRoleSelector(false);
                              }}
                              className={`w-full text-left px-4 py-3 flex items-center space-x-3 hover:bg-slate-50 transition-colors ${
                                p.role === currentRole ? 'bg-emerald-50/50 border-r-4 border-emerald-500 font-semibold' : ''
                              }`}
                            >
                              <img
                                src={p.avatarUrl}
                                alt={p.fullName}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-full object-cover"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-800 truncate">{p.fullName}</p>
                                <p className="text-[10px] text-slate-500 flex items-center justify-between">
                                  <span>{p.email}</span>
                                  <span className="bg-emerald-100 text-emerald-900 text-[8px] px-1 rounded font-bold">{p.role}</span>
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                        <div className="p-3 bg-slate-50 border-t border-slate-200 text-center text-[10px] text-slate-500 flex justify-center items-center space-x-1">
                          <Database className="w-3 h-3 text-slate-400" />
                          <span>Simulated changes synchronize immediately.</span>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

            </div>
          </div>
        </div>

        {/* Mobile quick-tabs menu helper */}
        <div className="md:hidden flex justify-around border-t border-slate-100 py-2 bg-slate-50 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1 text-xs font-bold rounded-lg ${
                activeTab === tab.id ? 'bg-emerald-600 text-white' : 'text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* EMERGENCY BUTTON ACTION BANNER */}
      <div className="bg-red-50 border-b border-red-200 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1650px] mx-auto flex flex-col xl:flex-row items-center justify-between gap-4 text-center xl:text-left">
          <div className="flex items-center space-x-3 justify-center xl:justify-start">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-650 shrink-0 border border-red-200">
              <ShieldAlert className="w-5 h-5 text-red-600 animate-bounce" />
            </div>
            <div>
              <p className="text-xs font-bold text-red-950 uppercase tracking-wider leading-none">EMERGENCY ASSISTANCE BROADCAST</p>
              <p className="text-[11px] text-red-600 font-semibold mt-1">Summon all active specialist clinicians, ward nurses, security details, and administrators directly to your location.</p>
            </div>
          </div>
          <button
            onClick={() => setShowEmergencyModal(true)}
            className="w-full xl:w-auto bg-red-600 hover:bg-red-700 text-white font-extrabold text-[11px] px-6 py-3.5 rounded-xl border-2 border-red-500 shadow-lg shadow-red-200/50 transition-all hover:scale-[101%] active:scale-[99%] cursor-pointer flex items-center justify-center space-x-2 animate-pulse hover:animate-none uppercase tracking-wide text-center"
            id="emergency-broadcast-btn"
          >
            <ShieldAlert className="w-4 h-4 text-white" />
            <span>CALL FOR SUPPORT FROM OTHER EMPLOYEES INCASE OF AN EMERGENCY</span>
          </button>
        </div>
      </div>

      {/* Main Content Outer Frame */}
      <main className="flex-1 max-w-[1650px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Slide-out Realtime Notifications alerts drawer */}
      <AnimatePresence>
        {showAlertsDrawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
              onClick={() => setShowAlertsDrawer(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-[480px] bg-white text-slate-900 shadow-2xl z-55 flex flex-col border-l border-slate-200"
            >
              <div className="p-5 bg-gradient-to-r from-emerald-950 to-teal-900 text-white flex items-center justify-between shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-teal-800 text-teal-300">
                    <Bell className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">Priority Attendance Channel</h3>
                    <p className="text-[10px] text-teal-300 flex items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
                      Listening on: clinical.alerts ({currentRole})
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAlertsDrawer(false)}
                  className="px-2.5 py-1 text-xs font-bold bg-white/10 rounded hover:bg-white/20 transition-colors text-slate-300 hover:text-white"
                >
                  Keep Listening
                </button>
              </div>

              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold">{unreadCount} unread warnings</span>
                <button
                  onClick={onMarkAllRead}
                  className="text-emerald-700 hover:text-emerald-950 font-bold hover:underline"
                >
                  Mark all as read
                </button>
              </div>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {filteredNotifications.length === 0 ? (
                  <div className="text-center py-20 text-slate-400">
                    <ShieldAlert className="w-12 h-12 mx-auto stroke-1 mb-2 opacity-50" />
                    <p className="text-sm font-semibold">No active warnings received</p>
                    <p className="text-xs">Notifications triggered by doctors, nurses, and medication rounds will flow here.</p>
                  </div>
                ) : (
                  filteredNotifications.map(item => (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-xl border transition-all relative ${
                        item.isRead 
                          ? 'bg-slate-50 border-slate-200' 
                          : 'bg-emerald-50/50 border-emerald-200 shadow-xs'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          item.type === 'Medication' ? 'bg-amber-100 text-amber-800' :
                          item.type === 'Referral' ? 'bg-teal-100 text-teal-800' :
                          item.type === 'Assignment' ? 'bg-indigo-100 text-indigo-800' :
                          item.type === 'Vitals' ? 'bg-rose-100 text-rose-800' :
                          'bg-slate-100 text-slate-800'
                        }`}>
                          {item.type}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(item.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 pr-5 leading-relaxed">{item.message}</p>
                      
                      <button
                        onClick={() => onClearNotification(item.id)}
                        className="absolute right-2.5 top-2.5 text-xs font-bold text-slate-400 hover:text-slate-800"
                        title="Dismiss alert"
                      >
                        ×
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 border-t border-slate-200 bg-slate-50 text-[10px] text-slate-500 text-center">
                Hospital warning channels authorize connections via Deno edge nodes under OAuth profiles.
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800">
        <div className="max-w-[1650px] mx-auto px-4 text-center text-xs space-y-2">
          <p className="font-bold text-slate-200">AfyaTech Hospital Management Suite built on Google AI Studio & Cloud Sandbox</p>
          <p className="opacity-75">Design Theme: Swiss Medical Grid · Secure Local Relational Store · Patient Priority Vital Checks Enabled</p>
        </div>
      </footer>

      {/* EMERGENCY CODE CALL MODAL */}
      <AnimatePresence>
        {showEmergencyModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950 z-50 cursor-pointer"
              onClick={() => setShowEmergencyModal(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="fixed inset-0 flex items-center justify-center p-4 z-55"
            >
              <div className="bg-white rounded-3xl border-2 border-red-500 max-w-lg w-full overflow-hidden shadow-2xl relative">
                {/* Header */}
                <div className="bg-red-600 text-white p-6 relative">
                  <div className="absolute top-2 right-2 text-red-200 text-xs font-bold tracking-widest bg-red-800 px-2 py-1 rounded">
                    HIGH PRIORITY SYSTEM SIGNAL
                  </div>
                  <h3 className="text-lg font-black tracking-tight flex items-center space-x-2.5">
                    <ShieldAlert className="w-6 h-6 text-white animate-bounce" />
                    <span>EMERGENCY DISPATCH CONSOLE</span>
                  </h3>
                  <p className="text-xs text-red-100 mt-1.5 font-semibold leading-relaxed">
                    Instantly broadcast high-priority audio alarms and red terminal alerts to every signed-in employee dashboard.
                  </p>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  const targetMsg = customEmergencyMessage.trim() || emergencyReason;
                  if (onTriggerEmergency) {
                    onTriggerEmergency(targetMsg);
                    playNotificationBeep(true);
                    setEmergencySuccess('EMERGENCY SUMMON EN ROUTE! Sound alert broadcast dispatched to all devices.');
                    setCustomEmergencyMessage('');
                    setTimeout(() => {
                      setEmergencySuccess('');
                      setShowEmergencyModal(false);
                    }, 3000);
                  }
                }} className="p-6 space-y-4">
                  
                  {emergencySuccess ? (
                    <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-2xl flex flex-col items-center justify-center text-center space-y-2 py-8 animate-pulse">
                      <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black text-lg">✓</div>
                      <p className="text-sm font-extrabold">{emergencySuccess}</p>
                      <p className="text-xs text-slate-500">Dual-oscillator distress beacon sounded across all duty hubs.</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2">
                        <label className="text-[11px] block font-extrabold text-slate-500 uppercase tracking-widest">Incident Category / Distress Tag *</label>
                        <select
                          value={emergencyReason}
                          onChange={(e) => setEmergencyReason(e.target.value)}
                          className="w-full text-xs font-semibold bg-white border border-red-250 rounded-xl px-3 py-3 text-slate-800"
                        >
                          <option value="CRITICAL CODE BLUE: Cardiac arrest or acute respiratory failure">Code Blue (Cardiac or Respiratory Failure)</option>
                          <option value="WARD TRAUMA INTAKE: Immediate doctor and nurse team needed">Severe Ward Trauma Intake (Specialist Team Needed)</option>
                          <option value="PATIENT AGITATION INTERFERENCE: Urgent security intervention required">Patient Aggressive Outbreak (Security Assistance Required)</option>
                          <option value="CODE RED SIGNAL: Severe localized containment threat or hazard">Code Red (Localized Fire or Safety Hazard Event)</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[11px] block font-extrabold text-slate-500 uppercase tracking-widest">Location Details / Custom Instructions</label>
                        <textarea
                          value={customEmergencyMessage}
                          onChange={(e) => setCustomEmergencyMessage(e.target.value)}
                          placeholder="e.g. Critical Code Blue in Ward A Bed 4 near Pharmacist dispensing counter..."
                          className="w-full text-xs bg-slate-50 border border-slate-205 rounded-xl px-3 py-2.5 focus:ring-1 focus:ring-red-500 min-h-[75px] bg-white font-semibold text-slate-800"
                        />
                      </div>

                      <div className="flex space-x-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowEmergencyModal(false)}
                          className="flex-1 py-3 text-xs font-extrabold text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors rounded-xl uppercase tracking-wider cursor-pointer font-bold"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-3 text-xs font-black text-white bg-red-600 hover:bg-red-700 transition-all rounded-xl uppercase tracking-wider border-2 border-red-500 shadow-lg shadow-red-150 flex items-center justify-center space-x-1 cursor-pointer"
                        >
                          <ShieldAlert className="w-3.5 h-3.5 animate-bounce" />
                          <span>DISPATCH EMERGENCY ALERT</span>
                        </button>
                      </div>
                    </>
                  )}
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
