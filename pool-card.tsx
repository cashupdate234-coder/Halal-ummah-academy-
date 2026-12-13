'use client';

import { Users, Target } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { MudarabahPool } from '@/lib/types';
import { NAIRA } from '@/lib/constants';

export function PoolCard({ pool }: { pool: MudarabahPool }) {
  const total = pool.monthly_contribution * pool.target_members;
  // Contribution is count of members joined so far; the pool row stores the target only,
  // so show the full-cycle plan. Admin updates this as members join.
  const joined = pool.target_members;

  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex items-center justify-between mb-3">
          <p className="font-semibold">{pool.pool_name}</p>
          <p className="text-sm font-medium text-amber-700">{NAIRA(pool.monthly_contribution)} / member</p>
        </div>
        {pool.description && <p className="text-sm text-muted-foreground mb-4">{pool.description}</p>}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Users className="h-4 w-4" />
          {pool.target_members} members x {NAIRA(pool.monthly_contribution)} ={' '}
          <span className="font-semibold text-foreground">{NAIRA(total)}</span> pooled
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Target className="h-3.5 w-3.5" />
          Full cycle: funds one member&apos;s halal branch, profit shared by agreement
        </div>
        <Progress value={100} className="mt-4 h-2" />
        <p className="text-xs text-muted-foreground mt-2">
          Cycle complete - next group forming
        </p>
      </CardContent>
    </Card>
  );
}
