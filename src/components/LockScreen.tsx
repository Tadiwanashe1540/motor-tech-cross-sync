import { useState } from 'react';
import { Lock, Shield, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';

export function LockScreen() {
  const { profile, unlock, signOut } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const success = await unlock(pin);
    if (!success) {
      setError('Incorrect PIN. Try again.');
      setPin('');
    }
    setIsLoading(false);
  };

  const handlePinInput = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      setError('');
      
      // Auto-submit when 4 digits entered
      if (newPin.length === 4) {
        setTimeout(async () => {
          setIsLoading(true);
          const success = await unlock(newPin);
          if (!success) {
            setError('Incorrect PIN. Try again.');
            setPin('');
          }
          setIsLoading(false);
        }, 100);
      }
    }
  };

  const handleBackspace = () => {
    setPin(prev => prev.slice(0, -1));
    setError('');
  };

  return (
    <div className="lock-overlay animate-fade-in">
      <div className="w-full max-w-md px-6">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 mb-6 animate-pulse-glow">
            <Shield className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold mb-2">System Locked</h1>
          <p className="text-muted-foreground">
            {profile?.pin_hash ? 'Enter your PIN to unlock' : 'Enter any 4 digits to unlock'}
          </p>
          {profile && (
            <p className="text-sm text-muted-foreground mt-2">
              Logged in as: {profile.full_name}
            </p>
          )}
        </div>

        <form onSubmit={handleUnlock} className="space-y-6">
          {/* PIN Display */}
          <div className="flex justify-center gap-3 mb-6">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-14 h-14 rounded-lg border-2 flex items-center justify-center text-2xl font-bold transition-all duration-200 ${
                  pin.length > i
                    ? 'border-primary bg-primary/20 text-primary'
                    : 'border-border bg-secondary'
                }`}
              >
                {pin.length > i ? '•' : ''}
              </div>
            ))}
          </div>

          {error && (
            <div className="flex items-center justify-center gap-2 text-destructive text-sm animate-fade-in">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          {/* Number Pad */}
          <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handlePinInput(num.toString())}
                className="h-14 rounded-lg bg-secondary hover:bg-accent text-xl font-semibold transition-all duration-150 active:scale-95"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={handleBackspace}
              className="h-14 rounded-lg bg-secondary hover:bg-accent text-sm font-medium transition-all duration-150 active:scale-95"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => handlePinInput('0')}
              className="h-14 rounded-lg bg-secondary hover:bg-accent text-xl font-semibold transition-all duration-150 active:scale-95"
            >
              0
            </button>
            <button
              type="submit"
              disabled={pin.length !== 4 || isLoading}
              className="h-14 rounded-lg bg-primary text-primary-foreground font-semibold transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Lock className="w-5 h-5 mx-auto" />
            </button>
          </div>

          <div className="pt-4 border-t border-border">
            <Button
              type="button"
              variant="ghost"
              className="w-full text-muted-foreground hover:text-destructive"
              onClick={signOut}
            >
              Sign out instead
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
