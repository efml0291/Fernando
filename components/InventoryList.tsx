
import React, { useState } from 'react';
import { InventoryItem, Category } from '../types';
import { Search, Plus, Trash2, AlertTriangle, ArrowUpCircle, Package, X } from 'lucide-react';
import { CATEGORIES, STANDARD_PRODUCTS } from '../constants';

interface InventoryListProps {
  items: InventoryItem[];
  onUpdate: (id: string, delta: number) => void;
  onDeleteItem: (id: string) => void;
  onAddItem: (item: Omit<InventoryItem, 'id' | 'lastUpdated' | 'locationId'>) => void;
}

const InventoryList: React.FC<InventoryListProps> = ({ items, onUpdate, onDeleteItem, onAddItem }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<Category | 'Todos'>('Todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isIngresoModalOpen, setIsIngresoModalOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [ingresoAmount, setIngresoAmount] = useState(0);

  const [newItem, setNewItem] = useState<Omit<InventoryItem, 'id' | 'lastUpdated' | 'locationId'>>({
    name: STANDARD_PRODUCTS[0],
    category: 'Producto Terminado',
    quantity: 0,
    unit: 'unid',
    minThreshold: 5
  });

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'Todos' || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleIngreso = () => {
    if (selectedItemId && ingresoAmount > 0) {
      onUpdate(selectedItemId, ingresoAmount);
      setIsIngresoModalOpen(false);
      setIngresoAmount(0);
    }
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-gray-800">Gestión de Stock</h2>
          <p className="text-gray-500 text-sm italic">Cargue suministros o productos elaborados a esta sede.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-pink-500 text-white font-black px-6 py-3.5 rounded-2xl flex items-center justify-center gap-2 hover:bg-pink-600 transition-all shadow-xl shadow-pink-100 active:scale-95"
        >
          <Plus size={22} />
          CREAR PRODUCTO
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-300" size={20} />
          <input 
            type="text" 
            placeholder="Buscar en el catálogo de Rauletti..."
            className="w-full pl-12 pr-4 py-4 bg-white border-2 border-pink-50 rounded-2xl focus:border-pink-300 focus:outline-none transition-all shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar items-center">
          <button 
            onClick={() => setFilterCategory('Todos')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap text-xs font-black uppercase tracking-widest transition-all ${filterCategory === 'Todos' ? 'bg-pink-500 text-white shadow-lg' : 'bg-white text-pink-300 border-2 border-pink-50'}`}
          >
            Todos
          </button>
          {CATEGORIES.map(cat => (
            <button 
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-4 py-2 rounded-xl whitespace-nowrap text-xs font-black uppercase tracking-widest transition-all ${filterCategory === cat ? 'bg-pink-500 text-white shadow-lg' : 'bg-white text-pink-300 border-2 border-pink-50'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map(item => (
          <div key={item.id} className="bg-white p-5 rounded-[32px] border-2 border-pink-50 shadow-sm hover:border-pink-200 transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-2xl ${item.quantity <= item.minThreshold ? 'bg-red-50 text-red-500' : 'bg-pink-50 text-pink-500'}`}>
                <Package size={24} />
              </div>
              <button 
                onClick={() => onDeleteItem(item.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-gray-300 hover:text-red-500 transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
            
            <h3 className="font-black text-gray-800 text-lg leading-tight mb-1">{item.name}</h3>
            <p className="text-[10px] font-bold text-pink-300 uppercase tracking-widest mb-4">{item.category}</p>
            
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Stock Disponible</p>
                <p className={`text-4xl font-black ${item.quantity <= item.minThreshold ? 'text-red-500' : 'text-gray-800'}`}>
                  {item.quantity} <span className="text-xs text-gray-400 font-bold">{item.unit}</span>
                </p>
              </div>
              
              <button 
                onClick={() => {
                  setSelectedItemId(item.id);
                  setIsIngresoModalOpen(true);
                }}
                className="flex items-center gap-1.5 bg-emerald-500 text-white px-4 py-2 rounded-xl font-black text-xs shadow-lg shadow-emerald-100 hover:bg-emerald-600 transition-all active:scale-95"
              >
                <ArrowUpCircle size={16} />
                INGRESO
              </button>
            </div>

            {item.quantity <= item.minThreshold && (
              <div className="mt-4 flex items-center gap-2 text-red-500 font-black text-[10px] uppercase bg-red-50 p-2 rounded-xl">
                <AlertTriangle size={14} />
                Abastecimiento Necesario
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal de Ingreso Stock */}
      {isIngresoModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/70 backdrop-blur-md">
          <div className="bg-white w-full max-w-sm rounded-[48px] p-8 shadow-2xl border-4 border-emerald-100">
            <h3 className="text-2xl font-black text-gray-800 mb-2">Ingreso de Mercadería</h3>
            <p className="text-gray-500 text-sm mb-6 font-bold">Sumar unidades recibidas.</p>
            <div className="space-y-4">
              <input 
                type="number"
                autoFocus
                className="w-full text-center text-5xl font-black py-6 bg-emerald-50 border-none rounded-3xl text-emerald-600 focus:ring-0"
                value={ingresoAmount}
                onChange={e => setIngresoAmount(Number(e.target.value))}
              />
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setIsIngresoModalOpen(false)}
                  className="flex-1 py-4 font-black text-gray-400 bg-gray-100 rounded-2xl"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleIngreso}
                  className="flex-1 py-4 font-black text-white bg-emerald-500 rounded-2xl shadow-xl shadow-emerald-100"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nuevo Producto - CORREGIDO POSICIÓN Y INPUTS */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/70 backdrop-blur-md">
          <div className="bg-white w-full max-w-lg rounded-[48px] shadow-2xl overflow-hidden border border-pink-100">
            <div className="p-8 bg-pink-500 text-white flex justify-between items-center">
              <div>
                <h3 className="text-3xl font-black italic tracking-tighter leading-none">Alta de Inventario</h3>
                <p className="text-pink-100 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">Pastelería Rauletti Corporativo</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-all">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              onAddItem(newItem);
              setIsModalOpen(false);
            }} className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Seleccione Producto del Catálogo</label>
                <select 
                  required
                  className="w-full px-5 py-4 border-2 border-pink-50 rounded-2xl bg-gray-50 font-bold text-gray-700 outline-none focus:border-pink-300 transition-all appearance-none cursor-pointer"
                  value={newItem.name}
                  onChange={e => setNewItem({...newItem, name: e.target.value})}
                >
                  {STANDARD_PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Categoría</label>
                  <select 
                    className="w-full px-5 py-3.5 border-2 border-pink-50 rounded-2xl bg-white font-bold text-sm"
                    value={newItem.category}
                    onChange={e => setNewItem({...newItem, category: e.target.value as Category})}
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Unidad</label>
                  <input 
                    className="w-full px-5 py-3.5 border-2 border-pink-50 rounded-2xl font-bold bg-white text-sm"
                    value={newItem.unit}
                    onChange={e => setNewItem({...newItem, unit: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Cantidad Inicial</label>
                  <input 
                    type="number"
                    required
                    className="w-full px-5 py-3.5 border-2 border-pink-50 rounded-2xl font-bold bg-white text-lg"
                    value={newItem.quantity}
                    onChange={e => setNewItem({...newItem, quantity: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Stock Crítico (Alerta)</label>
                  <input 
                    type="number"
                    required
                    className="w-full px-5 py-3.5 border-2 border-pink-50 rounded-2xl font-bold bg-white text-lg"
                    value={newItem.minThreshold}
                    onChange={e => setNewItem({...newItem, minThreshold: Number(e.target.value)})}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 font-black text-gray-400 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all uppercase text-xs"
                >
                  Cerrar
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 font-black text-white bg-pink-500 rounded-2xl shadow-xl shadow-pink-100 hover:bg-pink-600 transition-all uppercase text-xs"
                >
                  Registrar en Stock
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
