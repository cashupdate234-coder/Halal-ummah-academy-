'use client';

import { useState } from 'react';
import { AdminGate } from './admin-gate';
import {
  AdminClient,
  type MerchantSubmission,
  type LectureCommentRow,
  type LectureRow,
  type LevelOption,
} from './admin-client';
import { supabase } from '@/lib/supabase';
import type { BrotherhoodMember, Merchant, WaqfDeed, MudarabahPair } from '@/lib/types';

interface AdminRows {
  members: BrotherhoodMember[];
  merchants: Merchant[];
  deeds: WaqfDeed[];
  pairs: MudarabahPair[];
  submissions: MerchantSubmission[];
  comments: LectureCommentRow[];
  lectures: LectureRow[];
  levels: LevelOption[];
}

export default function AdminPageClient() {
  const [unlocked, setUnlocked] = useState(false);
  const [creds, setCreds] = useState<{ email: string; password: string } | null>(null);
  const [rows, setRows] = useState<AdminRows | null>(null);
  const [loadError, setLoadError] = useState('');

  async function loadAll() {
    setLoadError('');
    const safe = async <T,>(p: PromiseLike<{ data: T[] | null }>): Promise<T[]> => {
      try {
        return ((await p).data ?? []) as T[];
      } catch {
        return [] as T[];
      }
    };
    try {
      const [members, merchants, deeds, pairs, submissions, comments, lectureRows, levelsRes] = await Promise.all([
        safe(supabase.from('brotherhood_members').select('*').order('created_at', { ascending: false }).limit(300)),
        safe(supabase.from('merchants').select('*').order('created_at', { ascending: false }).limit(300)),
        safe(supabase.from('waqf_deeds').select('*').order('created_at', { ascending: false }).limit(100)),
        safe(supabase.from('mudarabah_pairs').select('*').order('created_at', { ascending: false }).limit(100)),
        safe(supabase.from('merchant_submissions').select('*').order('submitted_at', { ascending: false }).limit(100)),
        safe(supabase.from('lecture_comments').select('id, lecture_id, student_name, body, created_at').order('created_at', { ascending: false }).limit(200)),
        safe(supabase.from('lectures').select('id, title, lecture_number, level_id, is_published, created_at').order('created_at', { ascending: false }).limit(300)),
        safe(supabase.from('levels').select('id, level_number, title').order('level_number')),
      ]);
      setRows({
        members,
        merchants,
        deeds,
        pairs,
        submissions,
        comments,
        lectures: lectureRows as LectureRow[],
        levels: levelsRes as LevelOption[],
      });
    } catch {
      setLoadError('Could not load dashboard data. Check your connection and try again.');
    }
  }

  async function handleUnlocked(email: string, password: string) {
    setCreds({ email, password });
    setUnlocked(true);
    if (!rows) await loadAll();
  }

  if (!unlocked) {
    return <AdminGate onUnlocked={handleUnlocked} />;
  }

  if (loadError) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2 mb-4">{loadError}</p>
        <button
          onClick={() => loadAll()}
          className="text-sm underline text-muted-foreground hover:text-foreground"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!rows) {
    return <p className="text-center text-muted-foreground py-24">Loading dashboard…</p>;
  }

  return (
    <AdminClient
      members={rows.members}
      merchants={rows.merchants}
      deeds={rows.deeds}
      pairs={rows.pairs}
      submissions={rows.submissions}
      comments={rows.comments}
      lectures={rows.lectures}
      levels={rows.levels}
      onLock={() => {
        setUnlocked(false);
        setCreds(null);
      }}
      adminEmail={creds?.email ?? ''}
      adminPassword={creds?.password ?? ''}
    />
  );
}
