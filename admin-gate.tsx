'use client';

import { useState } from 'react';
import { Lock, MoonStar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export function AdminGate({ onUnlocked }: { onUnlocked: (email: string, password: string) => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: String(form.get('email') ?? ''),
          password: String(form.get('password') ?? ''),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || 'Incorrect email or password.');
        setBusy(false);
        return;
      }
      onUnlocked(String(form.get('email') ?? '').trim(), String(form.get('password') ?? ''));
    } catch {
      setError('Something went wrong. Please try again.');
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <Card className="border-t-2 border-t-amber-500/60">
        <CardContent className="pt-8 pb-8">
          <div className="text-center mb-6">
            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold">Admin Access</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Sign in with the administrator email and password.
            </p>
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2 mb-4 text-center">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required placeholder="admin@example.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Administrator password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="Enter the admin password"
              />
            </div>
            <Button
              type="submit"
              disabled={busy}
              className="w-full bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold"
            >
              <MoonStar className="mr-2 h-4 w-4" /> {busy ? 'Checking…' : 'Unlock Dashboard'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
