
import { InventoryItem, Location } from './types';

export const LOCATIONS: Location[] = [
  { id: 'plant-01', name: 'Planta de Producción Rauletti', type: 'Planta' },
  ...Array.from({ length: 11 }, (_, i) => ({
    id: `store-${i + 1}`,
    name: `Sucursal Rauletti ${i + 1}`,
    type: 'Tienda' as const
  }))
];

// Catálogo oficial para evitar errores de digitación
export const STANDARD_PRODUCTS = [
  'Torta de Tres Leches Sabor Maracuyá',
  'Torta de Tres Leches Sabor Café',
  'Torta de Tres Leches Sabor Fresa',
  'Torta de Tres Leches Sabor Lúcuma',
  'Torta de Tres Leches Sabor Vainilla',
  'Torta de Tres Leches Sabor Chocolate',
  'Empanada Regional Rauletti',
  'Empanada de Pollo Rauletti',
  'Empanada de Lomo Rauletti',
  'Pizza Personal Especial Rauletti',
  'Brownie de Chocolate Rauletti',
  'Beso de Moza Tradicional',
  'Caja de Embalaje Mediana',
  'Caja de Embalaje Grande'
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  // --- PLANTA DE PRODUCCIÓN ---
  { id: 'p-t3l-mar', locationId: 'plant-01', name: 'Torta de Tres Leches Sabor Maracuyá', category: 'Producto Terminado', quantity: 150, unit: 'unid', minThreshold: 20, lastUpdated: new Date().toISOString() },
  { id: 'p-t3l-caf', locationId: 'plant-01', name: 'Torta de Tres Leches Sabor Café', category: 'Producto Terminado', quantity: 120, unit: 'unid', minThreshold: 20, lastUpdated: new Date().toISOString() },
  { id: 'p-emp-lom', locationId: 'plant-01', name: 'Empanada de Lomo Rauletti', category: 'Producto Terminado', quantity: 300, unit: 'unid', minThreshold: 50, lastUpdated: new Date().toISOString() },
  { id: 'p-bro-cho', locationId: 'plant-01', name: 'Brownie de Chocolate Rauletti', category: 'Producto Terminado', quantity: 450, unit: 'unid', minThreshold: 50, lastUpdated: new Date().toISOString() },

  // --- SUCURSALES (Iniciando algunas con stock) ---
  { id: 't1-t3l-mar', locationId: 'store-1', name: 'Torta de Tres Leches Sabor Maracuyá', category: 'Producto Terminado', quantity: 15, unit: 'unid', minThreshold: 5, lastUpdated: new Date().toISOString() },
  { id: 't2-t3l-caf', locationId: 'store-2', name: 'Torta de Tres Leches Sabor Café', category: 'Producto Terminado', quantity: 8, unit: 'unid', minThreshold: 5, lastUpdated: new Date().toISOString() },
  { id: 't3-t3l-mar', locationId: 'store-3', name: 'Torta de Tres Leches Sabor Maracuyá', category: 'Producto Terminado', quantity: 12, unit: 'unid', minThreshold: 5, lastUpdated: new Date().toISOString() },
];

export const CATEGORIES = ['Ingrediente', 'Producto Terminado', 'Empaque'] as const;
