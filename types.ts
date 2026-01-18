
export type Category = 'Ingrediente' | 'Producto Terminado' | 'Empaque';
export type LocationType = 'Planta' | 'Tienda';

export interface Location {
  id: string;
  name: string;
  type: LocationType;
}

export interface InventoryItem {
  id: string;
  locationId: string; // Vínculo con la sede
  name: string;
  category: Category;
  quantity: number;
  unit: string;
  minThreshold: number;
  lastUpdated: string;
  price?: number;
}

export interface StockLog {
  id: string;
  itemId: string;
  locationId: string;
  itemName: string;
  change: number;
  type: 'Entrada' | 'Salida' | 'Transferencia';
  timestamp: string;
  note?: string;
}

export type AppTab = 'dashboard' | 'inventory' | 'ai-assistant' | 'settings';
