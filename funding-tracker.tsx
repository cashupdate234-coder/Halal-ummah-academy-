'use client';

import { useState } from 'react';
import { HeartHandshake, Loader2, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/lib/supabase';
import { NAIRA } from '@/lib/constants';

export interface WaqfDonor {
  id: string;
  donor_name: string;
  amount: number;
  purpose: string;
  created_at: string;
}

const WAQF_GOAL = 500000;
const WAQF_PURPOSES = ['Borehole Waqf', 'Orphan Feeding', 'Masjid Fund', 'Branch Seed Waqf', 'General Waqf'];

export function WaqfFundingTracker({ donors }: { donors: WaqfDonor[] }) {
  const [list, setList] = useState(donors);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [thanks, setThanks] = useState(false);

  const raised = list.reduce((s, d) => s + Number(d.amount), 0);
  const percent = Math.min(100, Math.round((raised / WAQF_GOAL) * 100));

  const donate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const amt = parseFloat(amount);
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!amt || amt <= 0) {
      setError('Enter a valid amount.');
      return;
    }
    if (!purpose) {
      setError('Choose which Waqf to plant in.');
      return;
    }
    setSaving(true);
    const { error: err } = await supabase.from('waqf_donations').insert({
      donor_name: name.trim().slice(0, 80),
      amount: amt,
      purpose,
    });
    setSaving(false);
    if (err) {
      setError('Could not record your donation. Please try again.');
      return;
    }
    setThanks(true);
    setAmount('');
    const { data } = await supabase
      .from('waqf_donations')
      .select('id, donor_name, amount, purpose, created_at')
      .order('created_at', { ascending: false })
      .limit(20);
    setList((data ?? []) as WaqfDonor[]);
  };

  return (
    <section>
      <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
        <HeartHandshake className="h-5 w-5 text-amber-600" /> Waqf Funding Progress
      </h2>
      <p className="text-sm text-muted-foreground mb-6">
        Every naira donated becomes a perpetual branch: the principal is never spent,
        only its profit feeds the orphans.
      </p>

      <div className="grid gap-6 lg:grid-cols-2 items-start">
        {/* Progress + donors */}
        <Card className="border-t-2 border-t-amber-500/60">
          <CardContent className="pt-6">
            <div className="flex items-end justify-between mb-2">
              <div>
                <p className="text-3xl font-bold gold-text">{NAIRA(raised)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  raised towards {NAIRA(WAQF_GOAL)} goal
                </p>
              </div>
              <p className="text-sm font-semibold text-primary">{percent}%</p>
            </div>
            <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-700"
                style={{ width: `${percent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-1.5">
              <span>0</span>
              <span>{NAIRA(WAQF_GOAL)}</span>
            </div>

            <h3 className="text-sm font-semibold mt-6 mb-3 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-amber-600" /> Recent Donors
            </h3>
            {list.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No donations recorded yet. Be the first to plant a Waqf.
              </p>
            ) : (
              <div className="divide-y max-h-72 overflow-y-auto">
                {list.map((d) => (
                  <div key={d.id} className="flex items-center justify-between py-2.5 gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{d.donor_name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {d.purpose} ·{' '}
                        {new Date(d.created_at).toLocaleDateString('en-NG', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-amber-700 shrink-0">
                      {NAIRA(Number(d.amount))}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Donate form */}
        <Card>
          <CardContent className="pt-6">
            {thanks && (
              <div className="mb-4 rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-sm text-emerald-800">
                Jazakallahu khairan! Your donation has been recorded. May Allah make it a
                perpetual charity for you.
              </div>
            )}
            <h3 className="font-semibold text-lg mb-1">Plant Your Waqf</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Record your sadaqah so the ummah can see the barakah grow.
            </p>
            <form onSubmit={donate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="donor-name">Your name *</Label>
                <Input
                  id="donor-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Fatima Abdullah"
                  maxLength={80}
                  required
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="donor-amount">Amount (₦) *</Label>
                  <Input
                    id="donor-amount"
                    type="number"
                    min={1}
                    step="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="5000"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Waqf purpose *</Label>
                  <Select value={purpose} onValueChange={setPurpose}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {WAQF_PURPOSES.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button
                type="submit"
                disabled={saving}
                className="w-full bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold"
              >
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <HeartHandshake className="h-4 w-4 mr-2" />}
                {saving ? 'Recording...' : 'Give Sadaqah'}
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Bank transfer and payment collection are handled offline by the nazir; this
                records your pledge in the public register.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
