import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { InventoryItem } from '@/contexts/InventoryContext';

interface LowStockAlertProps {
  items: InventoryItem[];
}

export function LowStockAlert({ items }: LowStockAlertProps) {
  if (items.length === 0) return null;

  return (
    <div className="glass-card p-6 border-warning/30">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-warning/20 low-stock-pulse">
          <AlertTriangle className="w-5 h-5 text-warning" />
        </div>
        <div>
          <h3 className="font-semibold">Low Stock Alert</h3>
          <p className="text-sm text-muted-foreground">{items.length} items need restocking</p>
        </div>
      </div>
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium truncate">{item.name}</p>
              <p className="text-xs text-muted-foreground">{item.code}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-warning">{item.quantity} left</p>
              <p className="text-xs text-muted-foreground">Min: {item.minStock}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
