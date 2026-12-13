'use client';

import { useState } from 'react';
import { FileText, ScrollText, Plus, Trash2, Download } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';

interface WitnessRow {
  name: string;
  role: string;
}

export function DeedGenerator() {
  const [waqif, setWaqif] = useState('');
  const [contact, setContact] = useState('');
  const [mawquf, setMawquf] = useState('');
  const [alayh, setAlayh] = useState('Orphans');
  const [nazir, setNazir] = useState('');
  const [conditions, setConditions] = useState('');
  const [witnesses, setWitnesses] = useState<WitnessRow[]>([{ name: '', role: '' }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const addWitness = () => setWitnesses((w) => [...w, { name: '', role: '' }]);
  const removeWitness = (i: number) => setWitnesses((w) => w.filter((_, idx) => idx !== i));

  const downloadDeed = () => {
    const w = witnesses.filter((x) => x.name.trim());
    const doc = `
<!DOCTYPE html><html><head><meta charset="utf-8"><title>Waqf Deed</title>
<style>
body{font-family:Georgia,serif;max-width:720px;margin:40px auto;padding:0 24px;color:#1a1a1a;line-height:1.7}
h1{text-align:center;color:#0d2b21}
.arabic{text-align:center;font-size:34px;margin:24px 0;color:#b8860b}
.rule{border:none;border-top:2px solid #d4af37;margin:24px 0}
.label{font-weight:bold}
</style></head><body>
<p class="arabic" dir="rtl">هَذَا وَقْفٌ لِلَّهِ</p>
<h1>Waqf Deed</h1>
<p><em>This is a Waqf for Allah. The principal is restrained and never spent; only its benefit flows to the beneficiary.</em></p>
<hr class="rule"/>
<p><span class="label">Waqif (Endower):</span> ${escapeHtml(waqif)}</p>
<p><span class="label">Mawquf (The Endowment):</span> ${escapeHtml(mawquf)}</p>
<p><span class="label">Mawquf Alayh (Beneficiary):</span> ${escapeHtml(alayh)}</p>
<p><span class="label">Nazir (Trustee):</span> ${escapeHtml(nazir)}</p>
<p><span class="label">Conditions:</span> ${escapeHtml(conditions).replace(/\n/g, '<br/>')}</p>
${w.length ? `<p><span class="label">Witnesses:</span></p><ul>${w.map((x) => `<li>${escapeHtml(x.name)} - ${escapeHtml(x.role)}</li>`).join('')}</ul>` : ''}
<hr class="rule"/>
<p style="text-align:center;font-size:13px;color:#555">Halal Ummah Academy - Waqf Registry. This deed is submitted for admin verification.</p>
</body></html>`;
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(doc);
      win.document.close();
      win.print();
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!waqif.trim() || !mawquf.trim() || !alayh.trim()) {
      setError('Waqif name, the endowment, and the beneficiary are required.');
      return;
    }
    setSaving(true);
    const { data, error: err } = await supabase
      .from('waqf_deeds')
      .insert({
        waqif_name: waqif.trim(),
        waqif_contact: contact.trim() || null,
        mawquf_description: mawquf.trim(),
        mawquf_alayh: alayh.trim(),
        nazir_name: nazir.trim() || null,
        conditions: conditions.trim() || null,
        witnesses: witnesses.filter((x) => x.name.trim()),
      })
      .select('id')
      .maybeSingle();
    setSaving(false);
    if (err || !data) {
      setError('Could not register the deed. Please try again.');
      return;
    }
    setSavedId(data.id);
  };

  return (
    <section>
      <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
        <ScrollText className="h-5 w-5 text-amber-600" /> Waqf Deed Generator
      </h2>
      <p className="text-sm text-muted-foreground mb-6">
        Write your Waqf deed in minutes. It is registered with the Academy and the admin verifies
        it before the gold Waqf badge is granted.
      </p>

      <Card className="border-t-2 border-t-amber-500/60">
        <CardContent className="pt-6">
          {savedId ? (
            <div className="text-center py-8">
              <p className="font-arabic text-3xl text-amber-600 mb-4" dir="rtl">هَذَا وَقْفٌ لِلَّهِ</p>
              <h3 className="font-semibold text-lg mb-2">Your deed is registered</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Download the document, sign it with your witnesses, and the admin will verify it.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button onClick={downloadDeed} className="bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold">
                  <Download className="mr-2 h-4 w-4" /> Download Deed (PDF)
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSavedId(null);
                  }}
                >
                  Write another deed
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="waqif">Waqif Name (Endower) *</Label>
                  <Input id="waqif" value={waqif} onChange={(e) => setWaqif(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact">Contact (private)</Label>
                  <Input id="contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Phone or email" />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="mawquf">Mawquf - which branch / asset? *</Label>
                <Textarea
                  id="mawquf"
                  value={mawquf}
                  onChange={(e) => setMawquf(e.target.value)}
                  required
                  rows={2}
                  placeholder="e.g. My tailoring branch in Kaduna - 20% of monthly profit"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="alayh">Mawquf Alayh (Beneficiary) *</Label>
                  <Input id="alayh" value={alayh} onChange={(e) => setAlayh(e.target.value)} placeholder="Orphans, Masjid, school" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="nazir">Nazir (Trustee)</Label>
                  <Input id="nazir" value={nazir} onChange={(e) => setNazir(e.target.value)} placeholder="Who safeguards the Waqf" />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="conditions">Conditions of the Waqf</Label>
                <Textarea
                  id="conditions"
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  rows={2}
                  placeholder="e.g. The principal is never sold. Profit goes to orphan meals first."
                />
              </div>

              <div className="space-y-3">
                <Label>Witnesses</Label>
                {witnesses.map((w, i) => (
                  <div key={i} className="flex gap-2">
                    <Input
                      value={w.name}
                      onChange={(e) =>
                        setWitnesses((arr) => arr.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))
                      }
                      placeholder="Witness name"
                    />
                    <Input
                      value={w.role}
                      onChange={(e) =>
                        setWitnesses((arr) => arr.map((x, idx) => (idx === i ? { ...x, role: e.target.value } : x)))
                      }
                      placeholder="Role / relation"
                    />
                    {witnesses.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeWitness(i)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={addWitness}>
                  <Plus className="h-4 w-4 mr-1" /> Add witness
                </Button>
              </div>

              {error && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
              )}

              <Button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold"
              >
                <FileText className="mr-2 h-4 w-4" />
                {saving ? 'Registering...' : 'Register Waqf Deed'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
