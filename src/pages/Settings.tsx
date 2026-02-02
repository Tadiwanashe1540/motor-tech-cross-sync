import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  ArrowLeft,
  Shield,
  Database,
  Download,
  Upload,
  Bell,
  Palette,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useInventory } from '@/contexts/InventoryContext';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export function Settings() {
  const navigate = useNavigate();
  const { clearAllData, inventory, purchases, sales } = useInventory();
  const [confirmText, setConfirmText] = useState('');

  const handleExport = (format: string) => {
    toast.success(`Exporting data as ${format.toUpperCase()}...`);
    // In production, this would generate and download the file
  };

  const handleClearAllData = () => {
    if (confirmText === 'DELETE ALL') {
      clearAllData();
      setConfirmText('');
      toast.success('All inventory data has been cleared successfully');
    } else {
      toast.error('Please type "DELETE ALL" to confirm');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage system preferences</p>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {/* Security Settings */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-primary/20">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-semibold">Security</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
              <div>
                <Label className="font-medium">Auto-lock on idle</Label>
                <p className="text-sm text-muted-foreground">
                  Lock system after 5 minutes of inactivity
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
              <div>
                <Label className="font-medium">Lock on tab switch</Label>
                <p className="text-sm text-muted-foreground">
                  Lock system when switching browser tabs
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
              <div>
                <Label className="font-medium">Lock on minimize</Label>
                <p className="text-sm text-muted-foreground">
                  Lock system when app is minimized
                </p>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-warning/20">
              <Bell className="w-5 h-5 text-warning" />
            </div>
            <h2 className="text-xl font-semibold">Notifications</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
              <div>
                <Label className="font-medium">Low stock alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Show notifications for low stock items
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
              <div>
                <Label className="font-medium">Sound alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Play sound for critical alerts
                </p>
              </div>
              <Switch />
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-info/20">
              <Database className="w-5 h-5 text-info" />
            </div>
            <h2 className="text-xl font-semibold">Data Management</h2>
          </div>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-secondary/50 gap-4">
              <div>
                <Label className="font-medium">Export Data</Label>
                <p className="text-sm text-muted-foreground">
                  Download inventory, sales, and purchase data
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleExport('csv')}>
                  <Download className="w-4 h-4 mr-2" />
                  CSV
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleExport('excel')}>
                  <Download className="w-4 h-4 mr-2" />
                  Excel
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleExport('pdf')}>
                  <Download className="w-4 h-4 mr-2" />
                  PDF
                </Button>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-secondary/50 gap-4">
              <div>
                <Label className="font-medium">Import Data</Label>
                <p className="text-sm text-muted-foreground">
                  Upload Excel or PDF files to import inventory
                </p>
              </div>
              <Button variant="outline" size="sm">
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-secondary/50 gap-4">
              <div>
                <Label className="font-medium">Backup & Restore</Label>
                <p className="text-sm text-muted-foreground">
                  Create or restore system backups
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Create Backup
                </Button>
                <Button variant="outline" size="sm">
                  Restore
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="glass-card p-6 border border-destructive/30">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-destructive/20">
              <AlertTriangle className="w-5 h-5 text-destructive" />
            </div>
            <h2 className="text-xl font-semibold text-destructive">Danger Zone</h2>
          </div>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-destructive/10 gap-4">
              <div>
                <Label className="font-medium text-destructive">Clear All Data</Label>
                <p className="text-sm text-muted-foreground">
                  Permanently delete all inventory ({inventory.length} items), purchases ({purchases.length} records), and sales ({sales.length} records)
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear All
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-destructive" />
                      Clear All Inventory Data?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="space-y-4">
                      <p>
                        This action will permanently delete:
                      </p>
                      <ul className="list-disc list-inside space-y-1">
                        <li><strong>{inventory.length}</strong> inventory items</li>
                        <li><strong>{purchases.length}</strong> purchase records</li>
                        <li><strong>{sales.length}</strong> sales records</li>
                      </ul>
                      <p className="text-destructive font-medium">
                        This action cannot be undone!
                      </p>
                      <div className="pt-2">
                        <Label htmlFor="confirm-delete" className="text-sm">
                          Type <strong>DELETE ALL</strong> to confirm:
                        </Label>
                        <input
                          id="confirm-delete"
                          type="text"
                          value={confirmText}
                          onChange={(e) => setConfirmText(e.target.value)}
                          className="mt-2 w-full px-3 py-2 bg-secondary border border-border rounded-md text-foreground"
                          placeholder="DELETE ALL"
                        />
                      </div>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setConfirmText('')}>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleClearAllData}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      disabled={confirmText !== 'DELETE ALL'}
                    >
                      Delete Everything
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-purple-500/20">
              <Palette className="w-5 h-5 text-purple-400" />
            </div>
            <h2 className="text-xl font-semibold">Appearance</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
              <div>
                <Label className="font-medium">Dark Mode</Label>
                <p className="text-sm text-muted-foreground">
                  Use dark theme (recommended for workshops)
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
              <div>
                <Label className="font-medium">Compact View</Label>
                <p className="text-sm text-muted-foreground">
                  Show more items per page
                </p>
              </div>
              <Switch />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
