import React, { useRef, useState } from 'react';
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
import * as XLSX from 'xlsx';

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
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  /* ---------------- EXPORT ---------------- */
  const handleExport = (format: string) => {
    toast.success(`Exporting data as ${format.toUpperCase()}...`);
  };

  /* ---------------- IMPORT ---------------- */
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileExt = file.name.split('.').pop()?.toLowerCase();

    try {
      if (fileExt === 'csv') {
        const text = await file.text();
        const rows = text.split('\n').map(row => row.split(','));

        console.log('CSV DATA:', rows);

        // 🔁 Map rows → inventory items here
        // addImportedItems(mappedItems)

        toast.success('CSV imported successfully');
      }

      else if (fileExt === 'xlsx' || fileExt === 'xls') {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet);

        console.log('EXCEL DATA:', json);

        // 🔁 Map json → inventory items here
        // addImportedItems(mappedItems)

        toast.success('Excel file imported successfully');
      }

      else {
        toast.error('Unsupported file type. Use CSV or Excel.');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to import file');
    } finally {
      e.target.value = '';
    }
  };

  /* ---------------- CLEAR DATA ---------------- */
  const handleClearAllData = () => {
    if (confirmText === 'DELETE ALL') {
      clearAllData();
      setConfirmText('');
      toast.success('All inventory data has been cleared');
    } else {
      toast.error('Type "DELETE ALL" to confirm');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage system preferences</p>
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
          {/* Export */}
          <div className="flex justify-between p-4 rounded-lg bg-secondary/50">
            <div>
              <Label className="font-medium">Export Data</Label>
              <p className="text-sm text-muted-foreground">
                Download inventory, sales, and purchases
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => handleExport('csv')}>
                <Download className="w-4 h-4 mr-2" /> CSV
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleExport('excel')}>
                <Download className="w-4 h-4 mr-2" /> Excel
              </Button>
            </div>
          </div>

          {/* Import */}
          <div className="flex justify-between p-4 rounded-lg bg-secondary/50">
            <div>
              <Label className="font-medium">Import Data</Label>
              <p className="text-sm text-muted-foreground">
                Upload CSV or Excel inventory files
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleImportClick}>
              <Upload className="w-4 h-4 mr-2" />
              Import
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileImport}
              hidden
            />
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="glass-card p-6 border border-destructive/30">
        <h2 className="text-xl font-semibold text-destructive mb-4">
          Danger Zone
        </h2>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All Data
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Everything?</AlertDialogTitle>
              <AlertDialogDescription>
                Type <strong>DELETE ALL</strong> to confirm.
                <input
                  className="mt-2 w-full p-2 border rounded"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                />
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                disabled={confirmText !== 'DELETE ALL'}
                onClick={handleClearAllData}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
