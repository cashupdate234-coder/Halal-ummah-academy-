'use client';

import { useMemo, useState } from 'react';
import { MapPin, Phone, Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { BrotherhoodMember } from '@/lib/types';
import { whatsappHalalMessage, whatsappLink } from '@/lib/constants';

export function MemberGridClient({ members }: { members: BrotherhoodMember[] }) {
  const [query, setQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<'all' | 'brother' | 'sister'>('all');
  const [selected, setSelected] = useState<BrotherhoodMember | null>(null);
  const [warningOpen, setWarningOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (genderFilter !== 'all' && m.gender !== genderFilter) return false;
      if (!q) return true;
      return [m.full_name, m.occupation_skill, m.business_name, m.location_state, m.location_town, m.what_offer, m.what_need]
        .filter(Boolean)
        .some((v) => (v as string).toLowerCase().includes(q));
    });
  }, [members, query, genderFilter]);

  const contactMember = (m: BrotherhoodMember) => {
    if (m.gender === 'sister') {
      setSelected(m);
      setWarningOpen(true);
      return;
    }
    window.open(
      whatsappLink('0000000000', whatsappHalalMessage(m.full_name, m.business_name ?? 'the Ummah')),
      '_blank'
    );
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skill, name, or location: tailor, Kaduna, borehole..."
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'brother', 'sister'] as const).map((g) => (
            <Button
              key={g}
              size="sm"
              variant={genderFilter === g ? 'default' : 'outline'}
              onClick={() => setGenderFilter(g)}
              className="capitalize"
            >
              {g === 'all' ? 'All' : g === 'brother' ? 'Brothers' : 'Sisters'}
            </Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 border rounded-lg bg-card">
          <p className="text-muted-foreground">
            No members found yet. Be the first to register your skill.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m) => (
            <Card key={m.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <p className="font-semibold leading-tight">{m.full_name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3" />
                      {[m.location_town, m.location_state].filter(Boolean).join(', ') || 'Nigeria'}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-xs shrink-0 ${
                      m.gender === 'sister'
                        ? 'border-rose-300 text-rose-700'
                        : 'border-emerald-600/40 text-emerald-700'
                    }`}
                  >
                    {m.gender === 'sister' ? 'Sister' : 'Brother'}
                  </Badge>
                </div>

                <p className="text-sm font-medium text-primary">{m.occupation_skill}</p>
                {m.business_name && <p className="text-xs text-muted-foreground">{m.business_name}</p>}

                <div className="mt-3 space-y-1.5 text-sm">
                  {m.what_offer && (
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Offers:</span> {m.what_offer}
                    </p>
                  )}
                  {m.what_need && (
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Needs:</span> {m.what_need}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="flex gap-1.5">
                    {m.is_verified && (
                      <Badge className="bg-emerald-600 hover:bg-emerald-600 text-xs">Verified</Badge>
                    )}
                    {m.is_waqf_business && (
                      <Badge className="bg-amber-500 hover:bg-amber-500 text-emerald-950 text-xs">
                        Waqf
                      </Badge>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-emerald-700 border-emerald-600/40 hover:bg-emerald-50"
                    onClick={() => contactMember(m)}
                  >
                    <Phone className="h-3.5 w-3.5 mr-1" /> Contact
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Adab warning for contacting sisters */}
      <Dialog open={warningOpen} onOpenChange={setWarningOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adab Reminder</DialogTitle>
            <DialogDescription>
              You are contacting a sister merchant. Business communication only: state your need
              clearly, keep the conversation professional, and involve a mahram or admin where
              appropriate. Only the business WhatsApp line is shared - never personal numbers.
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">
                Contact {selected.business_name ?? selected.full_name} (business line):
              </p>
              <Button
                className="bg-emerald-700 hover:bg-emerald-600"
                onClick={() =>
                  window.open(
                    whatsappLink('0000000000', whatsappHalalMessage(selected.full_name, selected.business_name ?? 'the Ummah')),
                    '_blank'
                  )
                }
              >
                Open WhatsApp Business Contact
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
