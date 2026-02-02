import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Plus,
  ArrowLeft,
  Search,
  DollarSign,
  Package,
  BarChart3,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useInventory } from '@/contexts/InventoryContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export function Sales() {
  const navigate = useNavigate();
  const { profile, isAdmin } = useAuth();
  const { inventory, sales, addSale, getTotalRevenue, getTotalProfit } = useInventory();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filteredSales = useMemo(() => {
    if (!isAdmin) return []; // Non-admins can only add sales, not view history
    return sales.filter((sale) =>
      sale.itemName.toLowerCase().includes(search.toLowerCase()) ||
      sale.itemCode.toLowerCase().includes(search.toLowerCase())
    );
  }, [sales, search, isAdmin]);

  const todaySales = useMemo(() => {
    const today = new Date().toDateString();
    return sales.filter((s) => new Date(s.date).toDateString() === today);
  }, [sales]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Sales</h1>
            <p className="text-muted-foreground">
              {isAdmin ? 'Track revenue and record sales' : 'Record new sales'}
            </p>
          </div>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="btn-primary gap-2">
              <Plus className="w-4 h-4" />
              New Sale
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Record Sale</DialogTitle>
            </DialogHeader>
            <SaleForm
              inventory={inventory}
              userName={profile?.full_name || 'Staff'}
              onSubmit={(data) => {
                addSale(data);
                setIsAddDialogOpen(false);
                toast.success('Sale recorded successfully');
              }}
              onCancel={() => setIsAddDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Admin Stats */}
      {isAdmin && (
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="stat-card">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-success/20">
                <DollarSign className="w-5 h-5 text-success" />
              </div>
              <span className="text-sm text-muted-foreground">Total Revenue</span>
            </div>
            <p className="text-2xl font-bold">${getTotalRevenue().toLocaleString()}</p>
          </div>
          <div className="stat-card">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-primary/20">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
              <span className="text-sm text-muted-foreground">Total Profit</span>
            </div>
            <p className="text-2xl font-bold">${getTotalProfit().toLocaleString()}</p>
          </div>
          <div className="stat-card">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-info/20">
                <TrendingUp className="w-5 h-5 text-info" />
              </div>
              <span className="text-sm text-muted-foreground">Today's Sales</span>
            </div>
            <p className="text-2xl font-bold">{todaySales.length}</p>
          </div>
        </div>
      )}

      {/* Non-admin view */}
      {!isAdmin && (
        <div className="glass-card p-6 text-center">
          <TrendingUp className="w-12 h-12 mx-auto text-primary mb-4" />
          <h2 className="text-xl font-semibold mb-2">Record a Sale</h2>
          <p className="text-muted-foreground mb-4">
            Click the "New Sale" button to record a sale transaction.
            <br />
            Stock will be automatically deducted from inventory.
          </p>
          <p className="text-sm text-muted-foreground">
            Today's transactions: {todaySales.length}
          </p>
        </div>
      )}

      {/* Admin: Sales History */}
      {isAdmin && (
        <>
          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search sales..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 input-field"
            />
          </div>

          {/* Sales Table */}
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-muted-foreground border-b border-border bg-secondary/50">
                    <th className="p-4 font-medium">Item</th>
                    <th className="p-4 font-medium text-center">Qty</th>
                    <th className="p-4 font-medium text-right">Unit Price</th>
                    <th className="p-4 font-medium text-right">Total</th>
                    <th className="p-4 font-medium">Sold By</th>
                    <th className="p-4 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSales.map((sale) => (
                    <tr key={sale.id} className="table-row">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-success" />
                          </div>
                          <div>
                            <p className="font-medium">{sale.itemName}</p>
                            <p className="text-xs text-muted-foreground font-mono">{sale.itemCode}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-center font-semibold">{sale.quantity}</td>
                      <td className="p-4 text-right text-muted-foreground">
                        ${sale.sellingPrice.toFixed(2)}
                      </td>
                      <td className="p-4 text-right font-medium text-success">
                        ${sale.totalAmount.toFixed(2)}
                      </td>
                      <td className="p-4 text-muted-foreground">{sale.soldBy}</td>
                      <td className="p-4 text-muted-foreground">
                        {new Date(sale.date).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredSales.length === 0 && (
              <div className="p-12 text-center">
                <TrendingUp className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No sales recorded</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

interface SaleFormProps {
  inventory: ReturnType<typeof import('@/contexts/InventoryContext').useInventory>['inventory'];
  userName: string;
  onSubmit: (data: {
    itemId: string;
    itemCode: string;
    itemName: string;
    quantity: number;
    sellingPrice: number;
    totalAmount: number;
    soldBy: string;
  }) => void;
  onCancel: () => void;
}

function SaleForm({ inventory, userName, onSubmit, onCancel }: SaleFormProps) {
  const [selectedItemId, setSelectedItemId] = useState('');
  const [quantity, setQuantity] = useState(1);

  const selectedItem = inventory.find((item) => item.id === selectedItemId);
  const maxQuantity = selectedItem?.quantity || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    if (quantity > selectedItem.quantity) {
      toast.error('Not enough stock available');
      return;
    }

    onSubmit({
      itemId: selectedItem.id,
      itemCode: selectedItem.code,
      itemName: selectedItem.name,
      quantity,
      sellingPrice: selectedItem.sellingPrice,
      totalAmount: quantity * selectedItem.sellingPrice,
      soldBy: userName,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Select Item</Label>
        <Select value={selectedItemId} onValueChange={setSelectedItemId}>
          <SelectTrigger>
            <SelectValue placeholder="Choose an item" />
          </SelectTrigger>
          <SelectContent className="max-h-64">
            {inventory
              .filter((item) => item.quantity > 0)
              .map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{item.code}</span>
                    <span>{item.name}</span>
                    <span className="text-xs text-success">({item.quantity} in stock)</span>
                  </div>
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

      {selectedItem && (
        <div className="p-3 rounded-lg bg-secondary/50 space-y-1">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">{selectedItem.name}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Available:</span>
            <span className="font-medium">{selectedItem.quantity} units</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Price:</span>
            <span className="font-medium">${selectedItem.sellingPrice.toFixed(2)}</span>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="quantity">Quantity</Label>
        <Input
          id="quantity"
          type="number"
          min="1"
          max={maxQuantity}
          value={quantity}
          onChange={(e) => setQuantity(Math.min(parseInt(e.target.value) || 1, maxQuantity))}
          className="input-field"
          required
        />
        {selectedItem && quantity > maxQuantity && (
          <p className="text-xs text-destructive">Max available: {maxQuantity}</p>
        )}
      </div>

      {selectedItem && (
        <div className="p-3 rounded-lg bg-success/10 border border-success/30">
          <p className="text-sm text-muted-foreground">Total Amount</p>
          <p className="text-2xl font-bold text-success">
            ${(quantity * selectedItem.sellingPrice).toFixed(2)}
          </p>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          className="btn-primary"
          disabled={!selectedItemId || quantity > maxQuantity}
        >
          Record Sale
        </Button>
      </div>
    </form>
  );
}
