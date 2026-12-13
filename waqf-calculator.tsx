'use client';

import { useState } from 'react';
import { Calculator, Baby } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export function WaqfCalculator() {
  const [branches, setBranches] = useState('10');
  const [waqfCount, setWaqfCount] = useState('2');

  const branchCount = Math.max(0, parseInt(branches) || 0);
  const waqfBranches = Math.min(branchCount, Math.max(0, parseInt(waqfCount) || 0));
  // Each Waqf branch (20% profit share) sustainably feeds 5 orphans per month (baseline estimate)
  const orphansFed = waqfBranches * 5;

  return (
    <section>
      <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
        <Calculator className="h-5 w-5 text-amber-600" /> Waqf Calculator
      </h2>
      <p className="text-sm text-muted-foreground mb-6">
        See the eternal impact of your branches. Every branch marked as Waqf gives 20% of its
        profit to orphans - forever.
      </p>
      <Card>
        <CardContent className="pt-6 grid gap-6 md:grid-cols-2 items-center">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="branches">How many branches do you have?</Label>
              <Input
                id="branches"
                type="number"
                min={0}
                value={branches}
                onChange={(e) => setBranches(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="waqf">How many of them are Waqf (20%)?</Label>
              <Input
                id="waqf"
                type="number"
                min={0}
                value={waqfCount}
                onChange={(e) => setWaqfCount(e.target.value)}
              />
            </div>
          </div>
          <div className="royal-gradient rounded-lg p-6 text-primary-foreground text-center">
            <Baby className="h-8 w-8 text-amber-400 mx-auto mb-3" />
            <p className="text-4xl font-bold gold-text">{orphansFed}</p>
            <p className="text-sm text-primary-foreground/80 mt-2">
              orphans fed every month, forever, from your {waqfBranches} Waqf{' '}
              {waqfBranches === 1 ? 'branch' : 'branches'} - as long as the branches operate
            </p>
            {waqfBranches < branchCount && (
              <p className="text-xs text-amber-300 mt-3">
                Convert more branches to Waqf to multiply the reward.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
