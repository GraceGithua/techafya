/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { 
  Briefcase, 
  Plus, 
  TrendingDown, 
  Package, 
  ArrowUpRight, 
  Clipboard, 
  CheckCircle, 
  AlertTriangle, 
  RotateCcw,
  BadgeAlert,
  Search,
  ShoppingCart
} from 'lucide-react';
import { DatabaseState } from '../db';
import { DrugInventory } from '../types';

interface PharmacyPanelProps {
  db: DatabaseState;
  onRestockDrug: (drugId: string, amount: number) => void;
  onDispenseDrugDirect: (drugId: string, patientId: string, quantity: number) => void;
}

export default function PharmacyPanel({
  db,
  onRestockDrug,
  onDispenseDrugDirect
}: PharmacyPanelProps) {
  const [activeTab, setActiveTab] = useState<'inventory' | 'dispense' | 'history'>('inventory');
  const [searchQuery, setSearchQuery] = useState('');

  // Restock form state
  const [selectedRestockId, setSelectedRestockId] = useState('');
  const [restockAmount, setRestockAmount] = useState(100);

  // Direct dispense form
  const [dispenseDrugId, setDispenseDrugId] = useState('');
  const [dispensePatientId, setDispensePatientId] = useState('');
  const [dispenseQty, setDispenseQty] = useState(10);

  const [successMsg, setSuccessMsg] = useState('');

  React.useEffect(() => {
    if (db.drugInventory.length > 0) {
      if (!selectedRestockId) setSelectedRestockId(db.drugInventory[0].id);
      if (!dispenseDrugId) setDispenseDrugId(db.drugInventory[0].id);
    }
    if (db.patients.length > 0 && !dispensePatientId) {
      setDispensePatientId(db.patients[0].id);
    }
  }, [db.drugInventory, db.patients, selectedRestockId, dispenseDrugId, dispensePatientId]);

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRestockId || restockAmount <= 0) return;

    onRestockDrug(selectedRestockId, restockAmount);
    setSuccessMsg(`Inventory stocked: successfully registered +${restockAmount} units.`);
    setRestockAmount(100);

    setTimeout(() => {
      setSuccessMsg('');
      setActiveTab('inventory');
    }, 2500);
  };

  const handleDispenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispenseDrugId || !dispensePatientId || dispenseQty <= 0) return;

    const drug = db.drugInventory.find(d => d.id === dispenseDrugId);
    if (!drug || drug.stockLevel < dispenseQty) {
      alert('Dispense quantity exceeds current pharmaceutical warehouse stock level.');
      return;
    }

    onDispenseDrugDirect(dispenseDrugId, dispensePatientId, dispenseQty);
    setSuccessMsg(`Dispensation log submitted: successfully transferred ${dispenseQty} units.`);
    setDispenseQty(10);

    setTimeout(() => {
      setSuccessMsg('');
      setActiveTab('history');
    }, 2500);
  };

  const lowStockDrugs = db.drugInventory.filter(d => d.stockLevel <= d.minStockLevel);

  const filteredInventory = db.drugInventory.filter(drug => 
    drug.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    drug.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    drug.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">

      {/* Pharmacy Status panel Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center space-x-1.5">
            <ShoppingCart className="w-5 h-5 text-emerald-600" />
            <span>AfyaTech Pharmacy Warehouse & Stock Ledger</span>
          </h2>
          <p className="text-xs text-slate-500">Track drug stock limits, record manual walk-in dispensations, and trigger restock protocols.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl self-start sm:self-center border border-slate-150">
          <button 
            onClick={() => setActiveTab('inventory')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'inventory' ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600'}`}
          >
            Inventory Stock
          </button>
          <button 
            onClick={() => setActiveTab('dispense')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'dispense' ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600'}`}
          >
            Dispense Drug
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'history' ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600'}`}
          >
            Dispensing History
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-1.5">
          <CheckCircle className="w-4.5 h-4.5 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* QUICK STATUS LOW STOCK ROW */}
      {lowStockDrugs.length > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center space-x-3.5">
          <BadgeAlert className="w-6 h-6 text-amber-600 shrink-0" />
          <div className="flex-1 text-xs">
            <span className="font-bold text-amber-800">Critical Alarm: {lowStockDrugs.length} pharmaceuticals are currently below safe safety thresholds!</span>
            <p className="text-amber-700 font-medium">Auto-alerts have been dispatched to procurement logs. Refills should be actioned today.</p>
          </div>
          <button 
            onClick={() => {
              setActiveTab('dispense'); // or close
              const fstLow = lowStockDrugs[0];
              if (fstLow) setSelectedRestockId(fstLow.id);
            }} 
            className="text-xs font-bold text-amber-900 underline hover:text-amber-950"
          >
            Refill Stock
          </button>
        </div>
      )}

      {/* INVENTORY TABLE TAB */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="text"
                placeholder="Search stock by drug or category name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-250 rounded-xl pl-9 pr-4 py-2.5 placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 bg-white"
              />
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Showing {filteredInventory.length} of {db.drugInventory.length} medicinal entries
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-100 uppercase tracking-wider text-[9.5px] text-slate-500 font-bold border-b border-slate-200">
                    <th className="px-6 py-3.5">Pharmaceutical Name</th>
                    <th className="px-6 py-3.5">Generic Molecular Identity</th>
                    <th className="px-6 py-3.5">Category Class</th>
                    <th className="px-6 py-3.5">Warehouse Stock</th>
                    <th className="px-6 py-3.5">Expiry Date</th>
                    <th className="px-6 py-3.5 text-right">Price per unit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {filteredInventory.map(drug => {
                    const isLow = drug.stockLevel <= drug.minStockLevel;
                    return (
                      <tr key={drug.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-3.5 font-bold text-slate-900">{drug.name}</td>
                        <td className="px-6 py-3.5 font-mono text-[11px] text-slate-500">{drug.genericName}</td>
                        <td className="px-6 py-3.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-10 border border-slate-200 bg-slate-50/50">
                            {drug.category}
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center space-x-2">
                            <span className={`font-extrabold text-sm ${isLow ? 'text-rose-600 animate-pulse' : 'text-slate-800'}`}>
                              {drug.stockLevel}
                            </span>
                            {isLow && (
                              <span className="text-[9px] bg-rose-100 text-rose-800 font-bold px-1.5 py-0.2 rounded border border-rose-200 uppercase">
                                Low stock
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium">Limit safety: {drug.minStockLevel}</span>
                        </td>
                        <td className="px-6 py-3.5 font-mono text-[11px] text-slate-500">{drug.expiryDate}</td>
                        <td className="px-6 py-3.5 text-right font-bold text-slate-800">${drug.unitPrice.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* DISPENSE TAB (Manual walker transactions & refills) */}
      {activeTab === 'dispense' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
          
          {/* Form: Restock Medicine */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Refill / Restock Drug Inventory</h4>
              <p className="text-[11px] text-slate-500">Log wholesale pharmaceutical supplies inbound shipments.</p>
            </div>
            
            <form onSubmit={handleRestockSubmit} className="p-5 space-y-4">
              <div>
                <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Pick Medicine to Credit *</label>
                <select
                  value={selectedRestockId}
                  onChange={(e) => setSelectedRestockId(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                >
                  {db.drugInventory.map(d => (
                    <option key={d.id} value={d.id}>{d.name} (Stock: {d.stockLevel})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Credit Inbound Inflow Amount *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={restockAmount}
                  onChange={(e) => setRestockAmount(parseInt(e.target.value, 10))}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Credit Stock and Dispatch Receipts</span>
              </button>
            </form>
          </div>

          {/* Form: Manual Outpatient Dispense */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Manual Outpatient Dispense Gateway</h4>
              <p className="text-[11px] text-slate-500">Dispense medicines direct to patients with database auditing.</p>
            </div>

            <form onSubmit={handleDispenseSubmit} className="p-5 space-y-4">
              <div>
                <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Primary Pharmaceutical *</label>
                <select
                  value={dispenseDrugId}
                  onChange={(e) => setDispenseDrugId(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                >
                  {db.drugInventory.map(d => (
                    <option key={d.id} value={d.id} disabled={d.stockLevel <= 0}>
                      {d.name} (Stock: {d.stockLevel}) {d.stockLevel <= 0 ? ' - ZERO STOCK' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Beneficiary / Patient ID *</label>
                <select
                  value={dispensePatientId}
                  onChange={(e) => setDispensePatientId(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                >
                  {db.patients.map(p => (
                    <option key={p.id} value={p.id}>{p.fullName} ({p.id})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] block font-semibold text-slate-600 mb-1.5">Dispense Volume / Quantity *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={dispenseQty}
                  onChange={(e) => setDispenseQty(parseInt(e.target.value, 10))}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all cursor-pointer flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-200"
              >
                <span>Authorize Dispense Contract</span>
              </button>
            </form>
          </div>

        </div>
      )}

      {/* DISPENSING HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <span className="text-xs font-bold text-slate-800">Dispensing Logs Ledger</span>
            <span className="text-[9.5px] uppercase font-bold text-slate-400 tracking-wider">Audit Trail</span>
          </div>
          <div className="overflow-x-auto">
            {db.dispensedDrugs.length === 0 ? (
              <div className="p-10 text-center text-slate-400 text-xs">
                No medication dispense events compiled in database cache yet.
              </div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-100 uppercase tracking-wider text-[9px] text-slate-400 font-bold border-b border-slate-200">
                    <th className="px-6 py-3">Receipt Ref</th>
                    <th className="px-6 py-3">Medicine Name</th>
                    <th className="px-6 py-3">Patient Recipient ID</th>
                    <th className="px-6 py-3">Volume Dispensed</th>
                    <th className="px-6 py-3 text-right">Dispensation Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {db.dispensedDrugs.map(item => {
                    const drugName = db.drugInventory.find(d => d.id === item.drugId)?.name || 'Unknown Drug';
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-3.5 font-mono text-[10.5px] font-bold text-slate-500">#{item.id}</td>
                        <td className="px-6 py-3.5 font-bold text-slate-900">{drugName}</td>
                        <td className="px-6 py-3.5 font-mono text-[10.5px] text-slate-600">{item.patientId}</td>
                        <td className="px-6 py-3.5 font-extrabold text-slate-800">{item.quantity} Units</td>
                        <td className="px-6 py-3.5 text-right font-mono text-[10.5px] text-slate-500">
                          {new Date(item.dispensedAt).toLocaleTimeString()} · {new Date(item.dispensedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
