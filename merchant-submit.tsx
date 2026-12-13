'use client';

import { useState } from 'react';
import { Store, Loader2, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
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
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { supabase } from '@/lib/supabase';
import { MERCHANT_CATEGORIES, CATEGORY_LABELS } from '@/lib/constants';

export function MerchantSubmitDialog() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    business_name: '',
    category: '',
    description: '',
    location_state: '',
    location_town: '',
    whatsapp_business: '',
  });

  const set = (key: keyof typeof form, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.business_name.trim() || !form.category || !form.whatsapp_business.trim()) {
      setError('Business name, category, and WhatsApp number are required.');
      return;
    }
    setSaving(true);
    const { error: err } = await supabase.from('merchant_submissions').insert({
      business_name: form.business_name.trim().slice(0, 120),
      category: form.category,
      description: form.description.trim().slice(0, 1000) || null,
      location_state: form.location_state.trim().slice(0, 60) || null,
      location_town: form.location_town.trim().slice(0, 60) || null,
      whatsapp_business: form.whatsapp_business.trim().slice(0, 30),
    });
    setSaving(false);
    if (err) {
      setError('Could not submit your shop. Please try again.');
      return;
    }
    setDone(true);
  };

  const reset = () => {
    setDone(false);
    setForm({
      business_name: '',
      category: '',
      description: '',
      location_state: '',
      location_town: '',
      whatsapp_business: '',
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          reset();
          setOpen(true);
        }}
        className="inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-800 underline-offset-4 hover:underline"
      >
        <Store className="h-4 w-4" /> List your shop in the directory
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>List Your Halal Shop</DialogTitle>
            <DialogDescription>
              Submit your business for the discovery directory. The admin reviews every
              submission before it appears on the map.
            </DialogDescription>
          </DialogHeader>

          {done ? (
            <div className="text-center py-6">
              <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto mb-4" />
              <p className="font-semibold">Submission received</p>
              <p className="text-sm text-muted-foreground mt-1">
                Jazakallahu khairan. Your shop will appear on the map once the admin verifies it.
              </p>
              <Button variant="outline" className="mt-4" onClick={() => setOpen(false)}>
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ms-name">Business name *</Label>
                <Input
                  id="ms-name"
                  value={form.business_name}
                  onChange={(e) => set('business_name', e.target.value)}
                  placeholder="e.g. Al-Barakah Stitches"
                  maxLength={120}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Category *</Label>
                  <Select value={form.category} onValueChange={(v) => set('category', v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {MERCHANT_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {CATEGORY_LABELS[c]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ms-whatsapp">Business WhatsApp *</Label>
                  <Input
                    id="ms-whatsapp"
                    type="tel"
                    value={form.whatsapp_business}
                    onChange={(e) => set('whatsapp_business', e.target.value)}
                    placeholder="e.g. 2348012345678"
                    maxLength={30}
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ms-state">State</Label>
                  <Input
                    id="ms-state"
                    value={form.location_state}
                    onChange={(e) => set('location_state', e.target.value)}
                    placeholder="e.g. Kaduna"
                    maxLength={60}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ms-town">Town / City</Label>
                  <Input
                    id="ms-town"
                    value={form.location_town}
                    onChange={(e) => set('location_town', e.target.value)}
                    placeholder="e.g. Zaria"
                    maxLength={60}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ms-desc">What do you sell?</Label>
                <Textarea
                  id="ms-desc"
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="Describe your halal product or service"
                  rows={3}
                  maxLength={1000}
                />
                <p className="text-xs text-muted-foreground">
                  By submitting you declare: no riba, no free mixing, no music, halal source.
                </p>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <Button
                type="submit"
                disabled={saving}
                className="w-full bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold"
              >
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Store className="h-4 w-4 mr-2" />}
                {saving ? 'Submitting...' : 'Submit for Review'}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
