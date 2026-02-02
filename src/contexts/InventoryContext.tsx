import React, { createContext, useContext, useState, useCallback } from 'react';

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  quantity: number;
  sellingPrice: number;
  costPrice: number;
  minStock: number;
  lastUpdated: Date;
}

export interface Purchase {
  id: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  quantity: number;
  costPrice: number;
  totalCost: number;
  date: Date;
  addedBy: string;
}

export interface Sale {
  id: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  quantity: number;
  sellingPrice: number;
  totalAmount: number;
  date: Date;
  soldBy: string;
}

interface InventoryContextType {
  inventory: InventoryItem[];
  purchases: Purchase[];
  sales: Sale[];
  addItem: (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => void;
  updateItem: (id: string, updates: Partial<InventoryItem>) => void;
  deleteItem: (id: string) => void;
  addPurchase: (purchase: Omit<Purchase, 'id' | 'date'>) => void;
  addSale: (sale: Omit<Sale, 'id' | 'date'>) => void;
  getItemById: (id: string) => InventoryItem | undefined;
  getItemByCode: (code: string) => InventoryItem | undefined;
  getLowStockItems: () => InventoryItem[];
  getTotalStockValue: () => number;
  getTotalRevenue: () => number;
  getTotalProfit: () => number;
  clearAllData: () => void;
}

const InventoryContext = createContext<InventoryContextType | null>(null);

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  const addItem = useCallback((item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    const existingItem = inventory.find(i => i.code === item.code);
    if (existingItem) {
      // Merge quantities for same item code
      setInventory(prev => prev.map(i => 
        i.code === item.code 
          ? { ...i, quantity: i.quantity + item.quantity, lastUpdated: new Date() }
          : i
      ));
    } else {
      const newItem: InventoryItem = {
        ...item,
        id: crypto.randomUUID(),
        lastUpdated: new Date(),
      };
      setInventory(prev => [...prev, newItem]);
    }
  }, [inventory]);

  const updateItem = useCallback((id: string, updates: Partial<InventoryItem>) => {
    setInventory(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates, lastUpdated: new Date() } : item
    ));
  }, []);

  const deleteItem = useCallback((id: string) => {
    setInventory(prev => prev.filter(item => item.id !== id));
  }, []);

  const addPurchase = useCallback((purchase: Omit<Purchase, 'id' | 'date'>) => {
    const newPurchase: Purchase = {
      ...purchase,
      id: crypto.randomUUID(),
      date: new Date(),
    };
    setPurchases(prev => [newPurchase, ...prev]);
    
    // Update inventory quantity
    setInventory(prev => prev.map(item =>
      item.id === purchase.itemId
        ? { ...item, quantity: item.quantity + purchase.quantity, lastUpdated: new Date() }
        : item
    ));
  }, []);

  const addSale = useCallback((sale: Omit<Sale, 'id' | 'date'>) => {
    const newSale: Sale = {
      ...sale,
      id: crypto.randomUUID(),
      date: new Date(),
    };
    setSales(prev => [newSale, ...prev]);
    
    // Deduct from inventory
    setInventory(prev => prev.map(item =>
      item.id === sale.itemId
        ? { ...item, quantity: Math.max(0, item.quantity - sale.quantity), lastUpdated: new Date() }
        : item
    ));
  }, []);

  const getItemById = useCallback((id: string) => {
    return inventory.find(item => item.id === id);
  }, [inventory]);

  const getItemByCode = useCallback((code: string) => {
    return inventory.find(item => item.code === code);
  }, [inventory]);

  const getLowStockItems = useCallback(() => {
    return inventory.filter(item => item.quantity <= item.minStock);
  }, [inventory]);

  const getTotalStockValue = useCallback(() => {
    return inventory.reduce((sum, item) => sum + (item.quantity * item.costPrice), 0);
  }, [inventory]);

  const getTotalRevenue = useCallback(() => {
    return sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  }, [sales]);

  const getTotalProfit = useCallback(() => {
    return sales.reduce((sum, sale) => {
      const item = inventory.find(i => i.id === sale.itemId);
      const costPrice = item?.costPrice || 0;
      return sum + (sale.sellingPrice - costPrice) * sale.quantity;
    }, 0);
  }, [sales, inventory]);

  const clearAllData = useCallback(() => {
    setInventory([]);
    setPurchases([]);
    setSales([]);
  }, []);

  return (
    <InventoryContext.Provider
      value={{
        inventory,
        purchases,
        sales,
        addItem,
        updateItem,
        deleteItem,
        addPurchase,
        addSale,
        getItemById,
        getItemByCode,
        getLowStockItems,
        getTotalStockValue,
        getTotalRevenue,
        getTotalProfit,
        clearAllData,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
}
