
import React, { useState, useEffect, useCallback } from 'react';
import { LayoutDashboard, Package, Bot, Settings, ChefHat, ChevronDown, Store, X, Share2, CloudCheck } from 'lucide-react';
import { InventoryItem, AppTab, Location, CatalogItem } from './types';
import { INITIAL_INVENTORY, LOCATIONS, STANDARD_PRODUCTS } from './constants';
import Dashboard from './components/Dashboard';
import InventoryList from './components/InventoryList';
import AIAssistant from './components/AIAssistant';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [currentLocation, setCurrentLocation] = useState<Location>(LOCATIONS[0]);
  const [showShareToast, setShowShareToast] = useState(false);

  // Carga inicial: Prioriza URL, luego LocalStorage, luego Initial
  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedData = params.get('data');
    if (sharedData) {
      try {
        return JSON.parse(atob(sharedData));
      } catch (e) {
        console.error("Error cargando datos compartidos");
      }
    }
    const saved = localStorage.getItem('rauletti_inventory_v6');
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });

  const [catalog, setCatalog] = useState<CatalogItem[]>(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedCat = params.get('cat');
    if (sharedCat) {
      try {
        return JSON.parse(atob(sharedCat));
      } catch (e) { console.error("Error en catálogo compartido"); }
    }
    const saved = localStorage.getItem('rauletti_catalog_v3');
    if (saved) return JSON.parse(saved);
    
    return STANDARD_PRODUCTS
      .filter(name => !name.toLowerCase().includes('caja') && !name.toLowerCase().includes('embalaje'))
      .map(name => ({
        name,
        category: 'Producto Terminado' as any,
        unit: 'unid'
      }));
  });

  const [isLocSelectorOpen, setIsLocSelectorOpen] = useState(false);
  const [lastSale, setLastSale] = useState<{msg: string, locationId: string, id: number} | null>(null);

  useEffect(() => {
    localStorage.setItem('rauletti_inventory_v6', JSON.stringify(inventory));
    localStorage.setItem('rauletti_catalog_v3', JSON.stringify(catalog));
  }, [inventory, catalog]);

  const generateShareLink = () => {
    const data = btoa(JSON.stringify(inventory));
    const cat = btoa(JSON.stringify(catalog));
    const url = `${window.location.origin}${window.location.pathname}?data=${data}&cat=${cat}`;
    navigator.clipboard.writeText(url);
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(null), 3000);
  };

  const handleUpdateStockByName = (name: string, delta: number) => {
    setInventory(prev => {
      const existing = prev.find(item => item.name === name && item.locationId === currentLocation.id);
      
      if (existing) {
        return prev.map(item => {
          if (item.id === existing.id) {
            return {
              ...item,
              quantity: Math.max(0, item.quantity + delta),
              lastUpdated: new Date().toISOString()
            };
          }
          return item;
        });
      } else {
        const catItem = catalog.find(c => c.name === name);
        const newItem: InventoryItem = {
          id: Math.random().toString(36).substring(2, 9),
          locationId: currentLocation.id,
          name: name,
          category: 'Producto Terminado',
          quantity: delta,
          unit: catItem ? catItem.unit : 'unid',
          minThreshold: 5,
          lastUpdated: new Date().toISOString()
        };
        return [newItem, ...prev];
      }
    });
  };

  const handleAddProductToCatalog = (product: CatalogItem) => {
    if (!catalog.some(c => c.name === product.name)) {
      setCatalog(prev => [...prev, product]);
    }
  };

  const filteredInventory = inventory.filter(i => i.locationId === currentLocation.id);
  const lowStockCount = filteredInventory.filter(i => i.quantity <= i.minThreshold && i.quantity > 0).length;

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pl-24 bg-[#fffafb]">
      
      {/* Toast de Enlace Copiado */}
      {showShareToast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 border border-white/10">
            <Share2 size={16} className="text-pink-400" />
            <p className="text-xs font-black uppercase tracking-widest">¡Enlace compartido copiado!</p>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 md:left-24 bg-white/90 backdrop-blur-lg z-40 border-b border-pink-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="relative">
              <button 
                onClick={() => setIsLocSelectorOpen(!isLocSelectorOpen)}
                className="flex items-center gap-2 bg-pink-50/50 px-5 py-2.5 rounded-2xl border border-pink-100 hover:bg-white transition-all shadow-sm group"
              >
                <Store className="text-pink-500" size={18} />
                <span className="font-bold text-gray-700 text-sm">{currentLocation.name}</span>
                <ChevronDown className={`text-gray-400 transition-transform ${isLocSelectorOpen ? 'rotate-180' : ''}`} size={16} />
              </button>
              
              {isLocSelectorOpen && (
                <div className="absolute top-full left-0 mt-3 w-80 bg-white rounded-[32px] shadow-2xl border border-pink-50 overflow-hidden py-3 animate-in zoom-in-95 duration-200">
                  <p className="px-6 py-2 text-[10px] font-black text-pink-300 uppercase tracking-[0.2em]">Sedes Rauletti</p>
                  <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {LOCATIONS.map(loc => (
                      <button
                        key={loc.id}
                        onClick={() => {
                          setCurrentLocation(loc);
                          setIsLocSelectorOpen(false);
                        }}
                        className={`w-full px-6 py-4 text-left flex items-center justify-between hover:bg-pink-50/50 transition-colors ${currentLocation.id === loc.id ? 'bg-pink-50 text-pink-600' : 'text-gray-600'}`}
                      >
                        <span className="font-bold text-sm">{loc.name}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-lg font-black uppercase ${loc.type === 'Planta' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                          {loc.type}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <button 
              onClick={generateShareLink}
              className="p-2.5 bg-gray-900 text-white rounded-2xl hover:bg-pink-600 transition-all shadow-lg shadow-gray-200 group active:scale-95"
              title="Compartir Inventario con otros usuarios"
            >
              <Share2 size={18} />
            </button>
          </div>
          
          <div className="hidden md:flex items-center gap-4">
            <div className="text-right mr-3">
              <h1 className="text-xl font-black text-gray-800 tracking-tight italic">Rauletti <span className="text-pink-500">Cloud</span></h1>
              <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center justify-end gap-1">
                <CloudCheck size={12} /> Sincronización Activa
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-pink-100 flex items-center justify-center text-pink-500 shadow-sm border-2 border-white">
              <ChefHat size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Desktop */}
      <nav className="hidden md:flex fixed left-0 top-0 h-full w-24 bg-white border-r border-pink-50 flex-col items-center py-8 space-y-8 z-50 shadow-sm">
        <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-rose-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-pink-100 mb-6 rotate-3">
          <ChefHat size={32} />
        </div>
        <NavItem active={activeTab === 'dashboard'} icon={<LayoutDashboard />} label="Panel" onClick={() => setActiveTab('dashboard')} />
        <NavItem active={activeTab === 'inventory'} icon={<Package />} label="Stock" onClick={() => setActiveTab('inventory')} badge={lowStockCount > 0 ? lowStockCount : undefined} />
        <NavItem active={activeTab === 'ai-assistant'} icon={<Bot />} label="IA" onClick={() => setActiveTab('ai-assistant')} />
        <div className="mt-auto">
          <NavItem active={activeTab === 'settings'} icon={<Settings />} label="Config" onClick={() => setActiveTab('settings')} />
        </div>
      </nav>

      {/* Contenido Principal */}
      <main className="pt-24 p-4 md:p-8 max-w-7xl mx-auto">
        {activeTab === 'dashboard' && (
          <Dashboard 
            inventory={inventory} 
            currentLocation={currentLocation} 
            lastSaleLocationId={lastSale?.locationId || null}
          />
        )}
        {activeTab === 'inventory' && (
          <InventoryList 
            items={filteredInventory}
            catalog={catalog}
            onUpdate={handleUpdateStockByName}
            onAddProductToCatalog={handleAddProductToCatalog}
          />
        )}
        {activeTab === 'ai-assistant' && <AIAssistant inventory={inventory} />}
        {activeTab === 'settings' && (
          <div className="bg-white p-16 rounded-[48px] text-center border-2 border-pink-50 shadow-sm">
            <Settings size={64} className="mx-auto text-pink-100 mb-6" />
            <h3 className="text-3xl font-bold text-gray-800">Configuración Rauletti</h3>
            <p className="text-gray-500 max-w-md mx-auto mt-3 italic font-medium">Gestión administrativa de la red.</p>
          </div>
        )}
      </main>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-pink-50 px-6 py-4 flex justify-between items-center z-50 shadow-2xl">
        <MobileNavItem active={activeTab === 'dashboard'} icon={<LayoutDashboard />} onClick={() => setActiveTab('dashboard')} />
        <MobileNavItem active={activeTab === 'inventory'} icon={<Package />} onClick={() => setActiveTab('inventory')} badge={lowStockCount > 0 ? lowStockCount : undefined} />
        <MobileNavItem active={activeTab === 'ai-assistant'} icon={<Bot />} onClick={() => setActiveTab('ai-assistant')} />
        <MobileNavItem active={activeTab === 'settings'} icon={<Settings />} onClick={() => setActiveTab('settings')} />
      </nav>
    </div>
  );
};

const NavItem = ({ active, icon, label, onClick, badge }: any) => (
  <button onClick={onClick} className={`relative flex flex-col items-center gap-1 group transition-all ${active ? 'text-pink-600' : 'text-gray-300 hover:text-pink-300'}`}>
    <div className={`p-4 rounded-3xl transition-all ${active ? 'bg-pink-50 shadow-inner scale-110' : 'group-hover:bg-pink-50/50'}`}>
      {React.cloneElement(icon, { size: 26 })}
    </div>
    <span className={`text-[10px] font-black uppercase tracking-[0.2em] mt-1 ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>{label}</span>
    {badge && <span className="absolute top-0 right-0 bg-rose-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black border-2 border-white translate-x-1 -translate-y-1 shadow-sm">{badge}</span>}
  </button>
);

const MobileNavItem = ({ active, icon, onClick, badge }: any) => (
  <button onClick={onClick} className={`relative p-3 rounded-2xl transition-all ${active ? 'text-pink-600 bg-pink-50 scale-110' : 'text-gray-300'}`}>
    {React.cloneElement(icon, { size: 28 })}
    {badge && <span className="absolute top-2 right-2 bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-black shadow-sm">{badge}</span>}
  </button>
);

export default App;
