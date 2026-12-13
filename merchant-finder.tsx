'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { Search, MapPin, BadgeCheck, Award, ShieldCheck, Phone, Star } from 'lucide-react';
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
import type { Merchant, MerchantCategory } from '@/lib/types';
import { CATEGORY_LABELS, BROWSE_GROUPS, whatsappHalalMessage, whatsappLink, HALAL_WARNING_MESSAGE } from '@/lib/constants';
import { MerchantSubmitDialog } from './merchant-submit';

const LeafletMap = dynamic(() => import('./leaflet-map'), {
  ssr: false,
  loading: () => (
    <div className="h-80 rounded-lg bg-muted flex items-center justify-center text-sm text-muted-foreground">
      Loading map...
    </div>
  ),
});

export function MerchantFinder({ merchants }: { merchants: Merchant[] }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<string>('all');
  const [selected, setSelected] = useState<Merchant | null>(null);
  const [warning, setWarning] = useState<Merchant | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const active = BROWSE_GROUPS.find((g) => g.key === group);
    return merchants.filter((m) => {
      if (active && active.key !== 'all' && !active.categories.includes(m.category)) return false;
      if (!q) return true;
      return [m.business_name, m.description, m.location_state, m.location_town]
        .filter(Boolean)
        .some((v) => (v as string).toLowerCase().includes(q));
    });
  }, [merchants, query, group]);

  const pinned = filtered.filter((m) => m.latitude != null && m.longitude != null);

  const contact = (m: Merchant) => {
    if (m.gender_owner === 'sister') {
      setWarning(m);
      return;
    }
    openWhatsApp(m);
  };

  const openWhatsApp = (m: Merchant) => {
    const phone = m.whatsapp_business ?? '0000000000';
    window.open(whatsappLink(phone, whatsappHalalMessage('', m.business_name)), '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Search + categories */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Try "Find Halal Tailor near me" or "Borehole Driller in Kaduna"'
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {BROWSE_GROUPS.map((g) => (
            <Button
              key={g.key}
              size="sm"
              variant={group === g.key ? 'default' : 'outline'}
              onClick={() => setGroup(g.key)}
            >
              {g.label}
            </Button>
          ))}
        </div>
        <div className="flex justify-center sm:justify-start">
          <MerchantSubmitDialog />
        </div>
      </div>

      {/* Map */}
      <div className="rounded-lg overflow-hidden border">
        <LeafletMap merchants={pinned} onSelect={(m) => setSelected(m)} />
      </div>

      {/* Results */}
      <p className="text-sm text-muted-foreground">
        {filtered.length} merchant{filtered.length === 1 ? '' : 's'} found
      </p>

      {filtered.length === 0 ? (
        <div className="text-center py-16 border rounded-lg bg-card">
          <p className="text-muted-foreground">No merchants match yet. Check back soon.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m) => (
            <Card key={m.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="font-semibold leading-tight">{m.business_name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3" />
                      {[m.location_town, m.location_state].filter(Boolean).join(', ') || 'Nigeria'}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-xs shrink-0">
                    {CATEGORY_LABELS[m.category]}
                  </Badge>
                </div>

                {m.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{m.description}</p>
                )}

                {/* Halal certificate */}
                {m.halal_certificate && (
                  <div className="mt-3 rounded-md bg-emerald-50 border border-emerald-200 p-2.5">
                    <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> Halal Certificate (self-declared)
                    </p>
                    <p className="text-[11px] text-emerald-700 mt-1">
                      No Riba · No Free Mixing · No Music · Halal Source
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {m.is_verified && (
                    <Badge className="bg-emerald-600 hover:bg-emerald-600 gap-1 text-xs">
                      <BadgeCheck className="h-3 w-3" /> Verified
                    </Badge>
                  )}
                  {m.is_waqf_business && (
                    <Badge className="bg-amber-500 hover:bg-amber-500 text-emerald-950 gap-1 text-xs">
                      <Award className="h-3 w-3" /> Waqf Business
                    </Badge>
                  )}
                  {m.reviews_count > 0 && (
                    <Badge variant="outline" className="gap-1 text-xs">
                      <Star className="h-3 w-3 text-amber-500 fill-amber-400" />
                      {Number(m.rating).toFixed(1)} ({m.reviews_count})
                    </Badge>
                  )}
                </div>

                <Button
                  size="sm"
                  className="w-full mt-4 bg-emerald-700 hover:bg-emerald-600"
                  onClick={() => contact(m)}
                >
                  <Phone className="h-3.5 w-3.5 mr-1.5" /> Contact on WhatsApp
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Sister merchant adab dialog */}
      <Dialog open={!!warning} onOpenChange={(open) => !open && setWarning(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adab Reminder</DialogTitle>
            <DialogDescription>{HALAL_WARNING_MESSAGE}</DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Only the business WhatsApp line of {warning?.business_name} is shared - never a
            personal number. This contact is logged for the safety of both parties.
          </p>
          <Button
            className="bg-emerald-700 hover:bg-emerald-600"
            onClick={() => {
              if (warning) openWhatsApp(warning);
              setWarning(null);
            }}
          >
            I understand - Open Business Contact
          </Button>
        </DialogContent>
      </Dialog>

      {/* Selected merchant panel is handled through card list; map click opens dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.business_name}</DialogTitle>
            <DialogDescription>
              {selected && CATEGORY_LABELS[selected.category]} ·{' '}
              {[selected?.location_town, selected?.location_state].filter(Boolean).join(', ')}
            </DialogDescription>
          </DialogHeader>
          {selected?.description && <p className="text-sm">{selected.description}</p>}
          <Button
            className="bg-emerald-700 hover:bg-emerald-600"
            onClick={() => {
              if (selected) contact(selected);
              setSelected(null);
            }}
          >
            Contact on WhatsApp
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
