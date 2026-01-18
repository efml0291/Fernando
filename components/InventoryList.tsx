
import React, { useState } from 'react';
import { InventoryItem, CatalogItem } from '../types';
import { Search, AlertTriangle, ArrowDownToLine, Package, X, Check, PlusCircle } from 'lucide-react';

interface InventoryListProps {
  items: InventoryItem[];
  catalog: CatalogItem[];
  onUpdate: (name: string, delta: number) => void;
  onAddProductToCatalog: (product: CatalogItem) => void;
}

const InventoryList: React.FC<InventoryListProps> = ({ 
  items, 
  catalog, 
  onUpdate,
  onAddProductToCatalog
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [quickInputs, setQuickInputs] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  
  const [newProduct, setNewProduct] = useState<CatalogItem>({
    name: '',
    category: 'Producto Terminado',
    unit: 'unid'
  });

  const sectionCatalog = catalog.filter(catItem => catItem.category === 'Producto Terminado');

  const filteredCatalog = sectionCatalog.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleQuickIngreso = (productName: string) => {
    const amount = parseInt(quickInputs[productName] || '0');
    if (amount > 0) {
      onUpdate(productName, amount);
      setQuickInputs(prev => ({ ...prev, [productName]: '' }));
      setSuccessMsg(`Ingreso exitoso: ${productName}`);
      setTimeout(() => setSuccessMsg(null), 3000);
    }
  };

  const handleCreateNewProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProduct.name.trim()) {
      onAddProductToCatalog(newProduct);
      setIsNewProductModalOpen(false);
      setNewProduct({ name: '', category: 'Producto Terminado', unit: 'unid' });
      setSuccessMsg(`Producto "${newProduct.name}" añadido al catálogo.`);
      setTimeout(() => setSuccessMsg(null), 3000);
    }
  };

  return (
    <div className="space-y-6 pb-32 animate-in fade-in duration-500 pt-4">
      {successMsg && (
        <div className="fixed bottom-24 right-8 z-[100] bg-emerald-600 text-white px-6 py-4 rounded-3xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-4 duration-300">
          <div className="bg-white/20 p-1 rounded-full"><Check size={16} /></div>
          <p className="font-bold text-sm">{successMsg}</p>
        </div>
      )}

      <div className="px-2">
        <h2 className="text-4xl font-black text-gray-900 tracking-tight italic">
          Gestión de <span className="text-pink-500 font-serif">Vitrina</span>
        </h2>
        <p className="text-gray-400 text-xs font-bold uppercase tracking-[0.2em] mt-2">Inventario en tiempo real Rauletti</p>
      </div>

      <div className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search className="text-pink-300 group-focus-within:text-pink-500 transition-colors" size={20} />
        </div>
        <input 
          type="text" 
          placeholder="Buscar producto por nombre..."
          className="w-full pl-12 pr-4 py-5 bg-white border-2 border-pink-50 rounded-[28px] focus:border-pink-300 focus:outline-none transition-all shadow-sm font-bold text-gray-700"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredCatalog.map((catItem, idx) => {
          const inventoryItem = items.find(i => i.name === catItem.name);
          const quantity = inventoryItem ? inventoryItem.quantity : 0;
          const minThreshold = inventoryItem ? inventoryItem.minThreshold : 5;

          return (
            <div key={idx} className={`bg-white p-6 rounded-[42px] border-2 transition-all group relative ${quantity === 0 ? 'border-gray-50 opacity-80' : 'border-pink-50 shadow-sm hover:border-pink-200 hover:-translate-y-1'}`}>
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl ${quantity === 0 ? 'bg-gray-100 text-gray-400' : (quantity <= minThreshold ? 'bg-red-50 text-red-500' : 'bg-pink-50 text-pink-500')}`}>
                  <Package size={22} />
                </div>
                <div className="text-right">
                  <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest leading-none mb-1">Stock Actual</p>
                  <p className={`text-3xl font-black tracking-tighter leading-none ${quantity === 0 ? 'text-gray-300' : (quantity <= minThreshold ? 'text-red-500' : 'text-gray-900')}`}>
                    {quantity}<span className="text-[10px] text-gray-400 font-bold ml-1 uppercase">{catItem.unit}</span>
                  </p>
                </div>
              </div>
              
              <h3 className="font-black text-gray-800 text-sm leading-tight mb-6 h-10 overflow-hidden line-clamp-2">{catItem.name}</h3>
              
              <div className="space-y-3 bg-gray-50/50 p-4 rounded-[28px] border border-gray-100/50">
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest pl-1 block">Registrar Ingreso:</label>
                <div className="flex gap-2">
                  <input 
                    type="number"
                    placeholder="0"
                    className="flex-1 px-4 py-3 bg-white border-2 border-pink-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all font-black text-center text-lg text-emerald-600"
                    value={quickInputs[catItem.name] || ''}
                    onChange={(e) => setQuickInputs(prev => ({ ...prev, [catItem.name]: e.target.value }))}
                  />
                  <button 
                    onClick={() => handleQuickIngreso(catItem.name)}
                    disabled={!quickInputs[catItem.name]}
                    className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all ${!quickInputs[catItem.name] ? 'bg-gray-200 text-gray-400' : 'bg-emerald-500 text-white shadow-lg shadow-emerald-200 active:scale-90 hover:bg-emerald-600'}`}
                  >
                    <ArrowDownToLine size={20} />
                  </button>
                </div>
              </div>

              {quantity <= minThreshold && quantity > 0 && (
                <div className="absolute -top-2 -right-2 bg-red-500 text-white text-[9px] font-black px-3 py-1.5 rounded-full shadow-xl uppercase border-4 border-white flex items-center gap-1.5">
                  <AlertTriangle size={12} /> Stock Crítico
                </div>
              )}
            </div>
          );
        })}

        {/* BOTÓN "NUEVO PRODUCTO" SIEMPRE AL FINAL */}
        <button 
          onClick={() => setIsNewProductModalOpen(true)}
          className="bg-pink-50/30 border-4 border-dashed border-pink-100 p-8 rounded-[42px] flex flex-col items-center justify-center gap-4 hover:bg-pink-50 hover:border-pink-300 transition-all group min-h-[280px] cursor-pointer"
        >
          <div className="w-16 h-16 rounded-full bg-white border-2 border-pink-50 flex items-center justify-center text-pink-400 group-hover:scale-110 group-hover:text-pink-600 transition-all shadow-sm">
            <PlusCircle size={32} />
          </div>
          <div className="text-center">
            <p className="font-black text-gray-700 uppercase text-xs tracking-widest">Añadir Nuevo Producto</p>
            <p className="text-[10px] text-pink-300 font-bold mt-2 uppercase tracking-tighter">Crear entrada en el catálogo Rauletti</p>
          </div>
        </button>
      </div>

      {/* Modal Alta de Producto */}
      {isNewProductModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-gray-900/80 backdrop-blur-xl">
          <div className="bg-white w-full max-w-lg rounded-[56px] shadow-2xl overflow-hidden border border-pink-100 animate-in zoom-in-95 duration-300">
            <div className="p-10 bg-pink-500 text-white flex justify-between items-center relative overflow-hidden">
               {/* Decoración modal */}
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
              
              <div className="relative z-10">
                <h3 className="text-4xl font-black italic tracking-tighter leading-none">Nueva Torta</h3>
                <p className="text-pink-100 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">Registro de Producto Terminado</p>
              </div>
              <button onClick={() => setIsNewProductModalOpen(false)} className="relative z-10 bg-white/20 p-3 rounded-full hover:bg-white/40 transition-all">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleCreateNewProduct} className="p-10 space-y-8">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Nombre del Producto</label>
                <input 
                  autoFocus
                  required
                  placeholder="Ej: Torta Tres Leches Sabor Oreo..."
                  className="w-full px-6 py-5 border-2 border-pink-50 rounded-[24px] bg-gray-50/50 font-bold text-gray-700 outline-none focus:border-pink-400 transition-all"
                  value={newProduct.name}
                  onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Unidad</label>
                  <input 
                    required
                    className="w-full px-6 py-4 border-2 border-pink-50 rounded-[20px] font-bold bg-white text-sm"
                    value={newProduct.unit}
                    onChange={e => setNewProduct({...newProduct, unit: e.target.value})}
                  />
                </div>
                <div className="flex items-end">
                  <div className="bg-emerald-50 text-emerald-600 px-4 py-4 rounded-[20px] font-black text-[9px] uppercase w-full text-center border border-emerald-100/50 flex items-center justify-center gap-2">
                    <Check size={14} /> Producto Terminado
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsNewProductModalOpen(false)}
                  className="flex-1 py-5 font-black text-gray-400 bg-gray-50 rounded-[24px] hover:bg-gray-100 transition-all uppercase text-xs tracking-widest"
                >
                  Cerrar
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-5 font-black text-white bg-pink-500 rounded-[24px] shadow-2xl shadow-pink-100 hover:bg-pink-600 transition-all uppercase text-xs tracking-widest active:scale-95"
                >
                  Dar de Alta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryList;
