import React from 'react';
import { LucideIcon } from 'lucide-react';

interface CategoryCardProps {
  name: string;
  count: number;
  icon: LucideIcon;
  onClick?: () => void;
}

export function CategoryCard({ name, count, icon: Icon, onClick }: CategoryCardProps) {
  return (
    <button onClick={onClick} className="category-card text-left w-full">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary/10">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{name}</h3>
          <p className="text-sm text-muted-foreground">{count} items</p>
        </div>
      </div>
    </button>
  );
}
