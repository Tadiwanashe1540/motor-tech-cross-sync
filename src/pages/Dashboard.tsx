import React from 'react';
import {
  Package,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  ShoppingCart,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useInventory } from '@/contexts/InventoryContext';
import { StatCard } from '@/components/StatCard';
import { LowStockAlert } from '@/components/LowStockAlert';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

// Category images
import doorHandlesImg from '@/assets/category-door-handles.jpg';
import bumpersImg from '@/assets/category-bumpers.jpg';
import mirrorsImg from '@/assets/category-mirrors.jpg';
import markerLampsImg from '@/assets/category-marker-lamps.jpg';
import doorsImg from '@/assets/category-doors.jpg';
import headlampsImg from '@/assets/category-headlamps.jpg';

const CATEGORY_IMAGES: Record<string, string> = {
  'Bumpers': bumpersImg,
  'Headlamps': headlampsImg,
  'Marker Lamps': markerLampsImg,
  'Door Handles': doorHandlesImg,
  'Mirrors': mirrorsImg,
  'Doors': doorsImg,
};

export function Dashboard() {
  const { profile, isAdmin } = useAuth();
  const { inventory, sales, getLowStockItems, getTotalStockValue, getTotalRevenue, getTotalProfit } = useInventory();

  const lowStockItems = getLowStockItems();
  const totalItems = inventory.reduce((sum, item) => sum + item.quantity, 0);

  // Get categories with counts
  const categories = inventory.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.quantity;
    return acc;
  }, {} as Record<string, number>);

  const recentSales = sales.slice(0, 5);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, <span className="text-gradient">{profile?.full_name?.split(' ')[0] || 'User'}</span>
        </h1>
        <p className="text-muted-foreground">
          Here's what's happening with your inventory today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Items"
          value={totalItems.toLocaleString()}
          subtitle={`${inventory.length} unique products`}
          icon={Package}
        />
        <StatCard
          title="Low Stock"
          value={lowStockItems.length}
          subtitle="Items need restocking"
          icon={AlertTriangle}
          variant="warning"
        />
        {isAdmin && (
          <>
            <StatCard
              title="Stock Value"
              value={`$${getTotalStockValue().toLocaleString()}`}
              subtitle="Total inventory value"
              icon={DollarSign}
              variant="info"
            />
            <StatCard
              title="Revenue"
              value={`$${getTotalRevenue().toLocaleString()}`}
              subtitle={`Profit: $${getTotalProfit().toLocaleString()}`}
              icon={TrendingUp}
              variant="success"
              trend={{ value: 12, isPositive: true }}
            />
          </>
        )}
        {!isAdmin && (
          <>
            <StatCard
              title="Today's Sales"
              value={sales.filter(s => 
                new Date(s.date).toDateString() === new Date().toDateString()
              ).length}
              subtitle="Transactions today"
              icon={ShoppingCart}
              variant="info"
            />
            <StatCard
              title="Categories"
              value={Object.keys(categories).length}
              subtitle="Product categories"
              icon={Package}
            />
          </>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Categories with Images */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Categories</h2>
            <Link to="/inventory">
              <Button variant="ghost" size="sm" className="gap-2">
                View All <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(CATEGORY_IMAGES).map(([name, image]) => {
              const count = categories[name] || 0;
              return (
                <Link
                  key={name}
                  to={`/inventory?category=${encodeURIComponent(name)}`}
                  className="group relative overflow-hidden rounded-xl aspect-[4/3] hover:shadow-xl transition-all duration-300"
                >
                  <img
                    src={image}
                    alt={name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-white font-semibold text-lg">{name}</h3>
                    <p className="text-white/70 text-sm">{count} items</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Low Stock Alert */}
        <div>
          <LowStockAlert items={lowStockItems} />
        </div>
      </div>

      {/* Recent Activity */}
      {isAdmin && recentSales.length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Recent Sales</h2>
            <Link to="/sales">
              <Button variant="ghost" size="sm" className="gap-2">
                View All <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-muted-foreground border-b border-border">
                  <th className="pb-3 font-medium">Item</th>
                  <th className="pb-3 font-medium">Qty</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.map((sale) => (
                  <tr key={sale.id} className="table-row">
                    <td className="py-3">
                      <p className="font-medium">{sale.itemName}</p>
                      <p className="text-xs text-muted-foreground">{sale.itemCode}</p>
                    </td>
                    <td className="py-3">{sale.quantity}</td>
                    <td className="py-3 font-medium text-success">${sale.totalAmount}</td>
                    <td className="py-3 text-sm text-muted-foreground">
                      {new Date(sale.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
