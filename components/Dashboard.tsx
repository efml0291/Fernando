
import React from 'react';
import { InventoryItem, Location } from '../types';
import { LOCATIONS } from '../constants';
import { ShoppingCart, Warehouse, BarChart3, Activity, Store, Info } from 'lucide-react';

interface DashboardProps {
  inventory: InventoryItem[];
  currentLocation: Location;
  lastSaleLocationId: string | null;
}

const Dashboard: React.FC<DashboardProps> = ({ inventory, lastSaleLocationId }) => {
  // 1. Resumen Consolidado (Total Corporativo)
  const globalSummary = inventory.reduce((acc, item) => {
    const existing = acc.find(i => i.name === item.name);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      acc.push({ name: item.name, quantity: item.quantity, unit: item.unit });
    }
    return acc;
  }, [] as { name: string; quantity: number; unit: string }[]);

  // 2. Agrupar inventario por cada una de las sedes
  const inventoryByLocation = LOCATIONS.map(loc => ({
    ...loc,
    items: inventory.filter(i => i.locationId === loc.id)
  }));

  return (
    <div className="space-y-10 pb-24 animate-in fade-in duration-700">
      {/* HEADER DE MONITOREO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tighter italic">
            Dashboard <span className="text-pink-500 font-serif">Corporativo</span>
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-100 text-emerald-600 rounded-md text-[9px] font-black uppercase tracking-widest">
              <Activity size={10} className="animate-pulse" /> Sincronización POS Activa
            </div>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Monitoreo de Red Rauletti en Vivo</p>
          </div>
        </div>
        
        <div className="bg-white px-6 py-3 rounded-2xl border border-pink-50 shadow-sm flex items-center gap-4">
          <div className="text-right border-r pr-4 border-pink-50">
            <p className="text-[9px] font-black text-gray-400 uppercase">Tiendas Activas</p>
            <p className="text-xl font-black text-gray-800">11</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-black text-gray-400 uppercase">Planta Central</p>
            <p className="text-xl font-black text-emerald-500">Operativa</p>
          </div>
        </div>
      </div>

      {/* SECCIÓN 1: BALANCE GLOBAL */}
      <section className="bg-white rounded-[48px] border-2 border-pink-100/50 shadow-sm overflow-hidden">
        <div className="p-8 bg-gradient-to-r from-gray-900 to-gray-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md">
              <BarChart3 size={28} className="text-pink-400" />
            </div>
            <div>
              <h3 className="text-2xl font-black tracking-tight">Stock Consolidado</h3>
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em]">Suma total de mercadería en red</p>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-2 text-xs font-bold text-pink-300">
            <Info size={14} /> Vista Corporativa Única
          </div>
        </div>
        
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {globalSummary.sort((a, b) => b.quantity - a.quantity).map((product, idx) => (
              <div key={idx} className="bg-gray-50/50 p-5 rounded-[32px] border border-gray-100 flex flex-col justify-between hover:bg-white hover:shadow-xl transition-all group cursor-default">
                <div>
                  <p className="text-[9px] font-black text-pink-400 uppercase tracking-widest mb-1">Total Sistema</p>
                  <h4 className="font-bold text-gray-800 text-xs leading-tight mb-3 h-8 overflow-hidden line-clamp-2">{product.name}</h4>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-gray-900 group-hover:text-pink-600 transition-colors tracking-tighter">{product.quantity}</span>
                  <span className="text-[10px] font-black text-gray-400 uppercase">{product.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECCIÓN 2: DESGLOSE POR SEDE CON HIGHLIGHT DE VENTA */}
      <section className="space-y-6">
        <div className="flex items-center gap-3 px-2">
          <div className="p-2 bg-pink-100 text-pink-600 rounded-xl">
            <Store size={24} />
          </div>
          <h2 className="text-2xl font-black text-gray-800">Estado de Inventario por Sede</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {inventoryByLocation.map(loc => {
            const isSelling = lastSaleLocationId === loc.id;
            
            return (
              <div 
                key={loc.id} 
                className={`bg-white rounded-[40px] border-2 shadow-sm overflow-hidden flex flex-col transition-all duration-500 border-l-4 ${
                  isSelling 
                  ? 'border-pink-400 bg-pink-50 ring-4 ring-pink-500/10 scale-[1.02] z-10' 
                  : 'border-gray-50 hover:shadow-lg border-l-pink-500'
                }`}
              >
                {/* Header Sede */}
                <div className={`p-5 border-b border-gray-50 flex justify-between items-center ${isSelling ? 'bg-pink-100/50' : 'bg-gray-50/30'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${loc.type === 'Planta' ? 'bg-gray-900 text-white' : 'bg-white text-pink-500 shadow-sm border border-pink-50'}`}>
                      {loc.type === 'Planta' ? <Warehouse size={20} /> : <ShoppingCart size={20} />}
                    </div>
                    <div>
                      <h3 className="font-black text-gray-800 text-sm tracking-tight leading-tight">{loc.name}</h3>
                      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{loc.type}</p>
                    </div>
                  </div>
                  <div className="flex h-2 w-2 relative">
                     {isSelling && <span className="animate-ping absolute inline-flex h-4 w-4 rounded-full bg-pink-400 opacity-75 -left-1 -top-1"></span>}
                     <span className={`relative inline-flex rounded-full h-2 w-2 ${isSelling ? 'bg-pink-600' : 'bg-emerald-500'}`}></span>
                  </div>
                </div>

                {/* Lista Simplificada */}
                <div className={`p-5 max-h-[300px] overflow-y-auto custom-scrollbar transition-colors ${isSelling ? 'bg-white/50' : 'bg-white'}`}>
                  <table className="w-full">
                    <thead>
                      <tr className="text-[8px] font-black text-gray-300 uppercase tracking-widest border-b border-gray-50">
                        <th className="pb-2 text-left">Producto</th>
                        <th className="pb-2 text-right">Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {loc.items.length > 0 ? loc.items.map(item => (
                        <tr key={item.id} className="group">
                          <td className="py-2.5">
                            <p className="font-bold text-gray-700 text-[11px] leading-tight group-hover:text-pink-600 transition-colors">
                              {item.name}
                            </p>
                          </td>
                          <td className="py-2.5 text-right">
                            <span className={`text-base font-black ${item.quantity <= item.minThreshold ? 'text-red-500' : 'text-gray-900'}`}>
                              {item.quantity}
                            </span>
                            <span className="text-[8px] text-gray-400 font-bold ml-1 uppercase">{item.unit}</span>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={2} className="py-8 text-center text-[10px] font-bold text-gray-300 italic uppercase">Sin stock registrado</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                
                {/* Footer Sede */}
                <div className={`px-5 py-3 border-t border-gray-50 flex items-center justify-between ${isSelling ? 'bg-pink-50' : 'bg-gray-50/50'}`}>
                  <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">
                    {isSelling ? 'PROCESANDO VENTA...' : `${loc.items.length} Items en stock`}
                  </p>
                  {loc.items.some(i => i.quantity <= i.minThreshold) && !isSelling && (
                    <span className="text-[8px] font-black bg-red-100 text-red-500 px-2 py-0.5 rounded-full uppercase">Alerta Stock</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
