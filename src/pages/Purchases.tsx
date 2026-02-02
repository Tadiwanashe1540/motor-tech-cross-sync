import React, { useState, useMemo } from 'react';
import {
  ShoppingCart,
  Plus,
  ArrowLeft,
  Search,
  Package,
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

export function Purchases() {
  const navigate = useNavigate();
  const { profile, isAdmin } = useAuth();
  const { inventory, purchases, addPurchase } = useInventory();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filteredPurchases = useMemo(() => {
    return purchases.filter((purchase) =>
      purchase.itemName.toLowerCase().includes(search.toLowerCase()) ||
      purchase.itemCode.toLowerCase().includes(search.toLowerCase())
    );
  }, [purchases, search]);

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
            <h1 className="text-3xl font-bold">Purchases</h1>
            <p className="text-muted-foreground">Add new stock to inventory</p>
          </div>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="btn-primary gap-2">
              <Plus className="w-4 h-4" />
              New Purchase
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Purchase</DialogTitle>
            </DialogHeader>
            <PurchaseForm
              inventory={inventory}
              isAdmin={isAdmin}
              userName={profile?.full_name || 'Staff'}
              onSubmit={(data) => {
                addPurchase(data);
                setIsAddDialogOpen(false);
                toast.success('Purchase recorded successfully');
              }}
              onCancel={() => setIsAddDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search purchases..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 input-field"
        />
      </div>

      {/* Purchases List */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-muted-foreground border-b border-border bg-secondary/50">
                <th className="p-4 font-medium">Item</th>
                <th className="p-4 font-medium text-center">Qty</th>
                {isAdmin && <th className="p-4 font-medium text-right">Unit Cost</th>}
                {isAdmin && <th className="p-4 font-medium text-right">Total</th>}
                <th className="p-4 font-medium">Added By</th>
                <th className="p-4 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredPurchases.map((purchase) => (
                <tr key={purchase.id} className="table-row">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center">
                        <ShoppingCart className="w-5 h-5 text-info" />
                      </div>
                      <div>
                        <p className="font-medium">{purchase.itemName}</p>
                        <p className="text-xs text-muted-foreground font-mono">{purchase.itemCode}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-center font-semibold text-success">
                    +{purchase.quantity}
                  </td>
                  {isAdmin && (
                    <td className="p-4 text-right text-muted-foreground">
                      ${purchase.costPrice.toFixed(2)}
                    </td>
                  )}
                  {isAdmin && (
                    <td className="p-4 text-right font-medium">
                      ${purchase.totalCost.toFixed(2)}
                    </td>
                  )}
                  <td className="p-4 text-muted-foreground">{purchase.addedBy}</td>
                  <td className="p-4 text-muted-foreground">
                    {new Date(purchase.date).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredPurchases.length === 0 && (
          <div className="p-12 text-center">
            <ShoppingCart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No purchases recorded</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface PurchaseFormProps {
  inventory: ReturnType<typeof import('@/contexts/InventoryContext').useInventory>['inventory'];
  isAdmin: boolean;
  userName: string;
  onSubmit: (data: {
    itemId: string;
    itemCode: string;
    itemName: string;
    quantity: number;
    costPrice: number;
    totalCost: number;
    addedBy: string;
  }) => void;
  onCancel: () => void;
}

function PurchaseForm({ inventory, isAdmin, userName, onSubmit, onCancel }: PurchaseFormProps) {
  const [selectedItemId, setSelectedItemId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [costPrice, setCostPrice] = useState(0);

  const selectedItem = inventory.find((item) => item.id === selectedItemId);

  const handleItemChange = (itemId: string) => {
    setSelectedItemId(itemId);
    const item = inventory.find((i) => i.id === itemId);
    if (item && isAdmin) {
      setCostPrice(item.costPrice);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    onSubmit({
      itemId: selectedItem.id,
      itemCode: selectedItem.code,
      itemName: selectedItem.name,
      quantity,
      costPrice: isAdmin ? costPrice : selectedItem.costPrice,
      totalCost: quantity * (isAdmin ? costPrice : selectedItem.costPrice),
      addedBy: userName,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Select Item</Label>
        <Select value={selectedItemId} onValueChange={handleItemChange}>
          <SelectTrigger>
            <SelectValue placeholder="Choose an item" />
          </SelectTrigger>
          <SelectContent className="max-h-64">
            {inventory.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">{item.code}</span>
                  <span>{item.name}</span>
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
          <p className="text-xs text-muted-foreground">
            Current stock: {selectedItem.quantity} units
          </p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="quantity">Quantity</Label>
        <Input
          id="quantity"
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          className="input-field"
          required
        />
      </div>

      {isAdmin && (
        <div className="space-y-2">
          <Label htmlFor="costPrice">Cost Price per Unit ($)</Label>
          <Input
            id="costPrice"
            type="number"
            min="0"
            step="0.01"
            value={costPrice}
            onChange={(e) => setCostPrice(parseFloat(e.target.value) || 0)}
            className="input-field"
            required
          />
        </div>
      )}

      {isAdmin && selectedItem && (
        <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
          <p className="text-sm text-muted-foreground">Total Cost</p>
          <p className="text-2xl font-bold text-primary">
            ${(quantity * costPrice).toFixed(2)}
          </p>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="btn-primary" disabled={!selectedItemId}>
          Record Purchase
        </Button>
      </div>
    </form>
  );
}
