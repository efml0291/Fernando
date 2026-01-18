
export type Category = 'Ingrediente' | 'Producto Terminado' | 'Empaque';
export type LocationType = 'Planta' | 'Tienda';

export interface Location {
  id: string;
  name: string;
  type: LocationType;
}

export interface InventoryItem {
  id: string;
  locationId: string;
  name: string;
  category: Category;
  quantity: number;
  unit: string;
  minThreshold: number;
  lastUpdated: string;
  price?: number;
}

export interface CatalogItem {
  name: string;
  category: Category;
  unit: string;
}

export type AppTab = 'dashboard' | 'inventory' | 'ai-assistant' | 'settings';
