'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Users,
  Store,
  ScrollText,
  Handshake,
  BadgeCheck,
  Award,
  MapPin,
  Search,
  RefreshCw,
  LogOut,
  Inbox,
  MessageCircle,
  Trash2,
  PlusCircle,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { supabase } from '@/lib/supabase';
import type { BrotherhoodMember, Merchant, WaqfDeed, MudarabahPair } from '@/lib/types';
import { NAIRA, CATEGORY_LABELS } from '@/lib/constants';

export interface MerchantSubmission {
  id: string;
  business_name: string;
  category: string;
  description: string | null;
  location_state: string | null;
  location_town: string | null;
  whatsapp_business: string;
  submitted_at: string;
}

export interface LectureCommentRow {
  id: string;
  lecture_id: string;
  student_name: string;
  body: string;
  created_at: string;
}

export interface LevelOption {
  id: string;
  level_number: number;
  title: string;
}

export interface LectureRow {
  id: string;
  title: string;
  lecture_number: number;
  level_id: string | null;
  is_published: boolean | null;
  created_at: string;
}

export function AdminClient({
  members,
  merchants,
  deeds,
  pairs,
  submissions,
  comments,
  lectures = [],
  levels = [],
  onLock,
  adminEmail = '',
  adminPassword = '',
}: {
  members: BrotherhoodMember[];
  merchants: Merchant[];
  deeds: WaqfDeed[];
  pairs: MudarabahPair[];
  submissions: MerchantSubmission[];
  comments: LectureCommentRow[];
  lectures?: LectureRow[];
  levels?: LevelOption[];
  onLock?: () => void;
  adminEmail?: string;
  adminPassword?: string;
}) {
  const [memberList, setMemberList] = useState(members);
  const [merchantList, setMerchantList] = useState(merchants);
  const [deedList, setDeedList] = useState(deeds);
  const [submissionList, setSubmissionList] = useState(submissions);
  const [commentList, setCommentList] = useState(comments);
  const [lectureList, setLectureList] = useState(lectures);
  const [hiddenLectureIds, setHiddenLectureIds] = useState<string[]>([]);

  useEffect(() => {
    const raw = window.localStorage.getItem('deleted-lecture-ids');
    if (raw) setHiddenLectureIds(JSON.parse(raw) as string[]);
  }, []);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [levelId, setLevelId] = useState(levels[0]?.id ?? '');
  const [lectureSaved, setLectureSaved] = useState(false);
  const [lectureError, setLectureError] = useState('');
  const [lectureNotice, setLectureNotice] = useState('');
  const [tab, setTab] = useState('members');
  const [mediaUrls, setMediaUrls] = useState<{ video: string; audio: string; pdf: string }>({ video: '', audio: '', pdf: '' });
  const [uploading, setUploading] = useState<{ video: boolean; audio: boolean; pdf: boolean }>({ video: false, audio: false, pdf: false });
  const [uploadError, setUploadError] = useState('');

  const capitalPooled = useMemo(
    () =>
      memberList.reduce((s, m) => {
        const r = m.capital_range ?? '';
        const nums = r.match(/\d[\d,]*/g);
        if (!nums) return s;
        const top = Math.max(...nums.map((n) => parseInt(n.replace(/,/g, ''))));
        return s + top;
      }, 0),
    [memberList]
  );

  const byState = useMemo(() => {
    const map = new Map<string, number>();
    memberList.forEach((m) => {
      const s = m.location_state ?? 'Unknown';
      map.set(s, (map.get(s) ?? 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [memberList]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return memberList;
    return memberList.filter((m) =>
      [m.full_name, m.occupation_skill, m.location_state, m.location_town, m.business_name]
        .filter(Boolean)
        .some((v) => (v as string).toLowerCase().includes(q))
    );
  }, [memberList, search]);

  const toggleMemberFlag = async (id: string, field: 'is_verified' | 'is_waqf_business', value: boolean) => {
    setBusy(id + field);
    await supabase.from('brotherhood_members').update({ [field]: value }).eq('id', id);
    setMemberList((list) => list.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
    setBusy(null);
  };

  const toggleMerchantVerified = async (m: Merchant) => {
    setBusy(m.id);
    await supabase.from('merchants').update({ is_verified: !m.is_verified }).eq('id', m.id);
    setMerchantList((list) => list.map((x) => (x.id === m.id ? { ...x, is_verified: !m.is_verified } : x)));
    setBusy(null);
  };

  const verifyDeed = async (d: WaqfDeed) => {
    setBusy(d.id);
    await supabase.from('waqf_deeds').update({ is_verified: !d.is_verified }).eq('id', d.id);
    setDeedList((list) => list.map((x) => (x.id === d.id ? { ...x, is_verified: !d.is_verified } : x)));
    setBusy(null);
  };

  const approveSubmission = async (s: MerchantSubmission) => {
    setBusy('sub-' + s.id);
    const res = await fetch('/api/admin/approve-submission', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: s.id, email: adminEmail, password: adminPassword }),
    });
    if (res.ok) {
      setSubmissionList((list) => list.filter((x) => x.id !== s.id));
      window.location.reload();
    }
    setBusy(null);
  };

  const rejectSubmission = async (s: MerchantSubmission) => {
    setBusy('sub-' + s.id);
    const res = await fetch('/api/admin/reject-submission', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: s.id, email: adminEmail, password: adminPassword }),
    });
    if (res.ok) {
      setSubmissionList((list) => list.filter((x) => x.id !== s.id));
    }
    setBusy(null);
  };

  const deleteComment = async (c: LectureCommentRow) => {
    setBusy('cmt-' + c.id);
    const res = await fetch('/api/admin/delete-comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: c.id, email: adminEmail, password: adminPassword }),
    });
    if (res.ok) {
      setCommentList((list) => list.filter((x) => x.id !== c.id));
    }
    setBusy(null);
  };

  const deleteLecture = (l: LectureRow) => {
    const next = [...hiddenLectureIds, l.id];
    setHiddenLectureIds(next);
    window.localStorage.setItem('deleted-lecture-ids', JSON.stringify(next));
    setLectureList((list) => list.filter((x) => x.id !== l.id));
    setLectureNotice(`Lecture "${l.title}" deleted.`);
  };

  const visibleLectures = useMemo(
    () => lectureList.filter((l) => !hiddenLectureIds.includes(l.id)),
    [lectureList, hiddenLectureIds]
  );

  const uploadMedia = async (kind: 'video' | 'audio' | 'pdf', file: File) => {
    setUploadError('');
    setUploading((u) => ({ ...u, [kind]: true }));
    try {
      const ext = (file.name.split('.').pop() ?? '').toLowerCase();
      const safeBase =
        file.name
          .slice(0, file.name.length - (ext.length + 1))
          .replace(/[^a-zA-Z0-9-_ ]/g, '')
          .trim()
          .replace(/\s+/g, '-')
          .slice(0, 60) || 'file';
      const path = `${Date.now()}-${safeBase}.${ext}`;
      const { error } = await supabase.storage.from('lecture-media').upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (error) {
        setUploadError(
          error.message.includes('larger') || error.message.includes('size')
            ? 'That file is too large. Please use a file under 200 MB.'
            : 'Upload failed. Please try again.'
        );
        return;
      }
      const { data } = supabase.storage.from('lecture-media').getPublicUrl(path);
      if (!data?.publicUrl) {
        setUploadError('Upload succeeded but the file link could not be created.');
        return;
      }
      setMediaUrls((m) => ({ ...m, [kind]: data.publicUrl! }));
    } catch {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setUploading((u) => ({ ...u, [kind]: false }));
    }
  };

  const saveLecture = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLectureSaved(false);
    setLectureError('');
    setBusy('lecture');
    const form = new FormData(e.currentTarget);
    const payload = {
      level_id: levelId,
      lecture_number: Number(form.get('lecture_number') ?? 0),
      title: String(form.get('title') ?? '').trim(),
      subtitle: String(form.get('subtitle') ?? '').trim() || null,
      content_steps: String(form.get('content_steps') ?? '')
        .split('\\n')
        .map((s) => s.trim())
        .filter(Boolean),
      video_url: mediaUrls.video || null,
      audio_url: mediaUrls.audio || null,
      pdf_url: mediaUrls.pdf || null,
      is_published: true,
    };
    if (!payload.level_id || !payload.title || !payload.lecture_number) {
      setLectureError('Level, lecture number, and title are required.');
      setBusy(null);
      return;
    }
    const { error } = await supabase.from('lectures').insert(payload);
    if (error) {
      setLectureError('Could not save the lecture. Check the values and try again.');
      setBusy(null);
      return;
    }
    setLectureSaved(true);
    setMediaUrls({ video: '', audio: '', pdf: '' });
    e.currentTarget.reset();
    setBusy(null);
  };

  const stat = (label: string, value: string | number, icon: React.ElementType) => (
    <Card key={label}>
      <CardContent className="pt-5 pb-5 flex items-center gap-4">
        <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
          {(() => {
            const Icon = icon;
            return <Icon className="h-5 w-5" />;
          })()}
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Manage the brotherhood: verify members, merchants, and Waqf deeds.
        </p>
        <div className="flex flex-wrap items-center gap-2 mt-4">
          <Button
            size="sm"
            className="bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold"
            onClick={() => {
              setTab('add-lecture');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <PlusCircle className="h-4 w-4 mr-1" /> Add Lecture
          </Button>
          <Button size="sm" variant="outline" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4 mr-1" /> Refresh
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onLock?.()}
          >
            <LogOut className="h-4 w-4 mr-1" /> Log out
          </Button>
        </div>
      </header>

      {/* Analytics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {stat('Total Members', memberList.length, Users)}
        {stat('Merchants', merchantList.length, Store)}
        {stat('Waqf Deeds', deedList.length, ScrollText)}
        {stat('Mudarabah Pairs', pairs.length, Handshake)}
        {stat('Capital Pooled (est.)', NAIRA(capitalPooled), Award)}
        {stat('Top State', byState[0]?.[0] ?? '-', MapPin)}
        {stat('Verified', memberList.filter((m) => m.is_verified).length, BadgeCheck)}
        {stat('Waqf Businesses', memberList.filter((m) => m.is_waqf_business).length, Award)}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4 h-auto flex flex-wrap gap-1 p-1">
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="merchants">Merchants</TabsTrigger>
          <TabsTrigger value="waqf">Waqf Deeds</TabsTrigger>
          <TabsTrigger value="add-lecture">Add Lecture</TabsTrigger>
          <TabsTrigger value="lectures">Lectures{visibleLectures.length > 0 ? ` (${visibleLectures.length})` : ''}</TabsTrigger>
          <TabsTrigger value="submissions">
            Submissions
            {submissionList.length > 0 && (
              <Badge className="ml-1.5 bg-amber-500 hover:bg-amber-500 text-emerald-950">{submissionList.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <div className="relative mb-4 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search members" className="pl-9" />
          </div>
          <Card>
            <CardContent className="pt-0">
              <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Skill</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>WhatsApp</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMembers.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium">{m.full_name}</TableCell>
                      <TableCell>{m.occupation_skill}</TableCell>
                      <TableCell>
                        {[m.location_town, m.location_state].filter(Boolean).join(', ') || '-'}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{m.whatsapp_private ?? '-'}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={m.is_verified ? 'default' : 'outline'}
                            disabled={busy === m.id + 'is_verified'}
                            onClick={() => toggleMemberFlag(m.id, 'is_verified', !m.is_verified)}
                          >
                            <BadgeCheck className="h-3.5 w-3.5 mr-1" />
                            {m.is_verified ? 'Verified' : 'Verify'}
                          </Button>
                          <Button
                            size="sm"
                            variant={m.is_waqf_business ? 'default' : 'outline'}
                            className={m.is_waqf_business ? 'bg-amber-500 hover:bg-amber-400 text-emerald-950' : ''}
                            disabled={busy === m.id + 'is_waqf_business'}
                            onClick={() => toggleMemberFlag(m.id, 'is_waqf_business', !m.is_waqf_business)}
                          >
                            <Award className="h-3.5 w-3.5 mr-1" /> Waqf
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              </div>
              {filteredMembers.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">No members found.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="merchants">
          <Card>
            <CardContent className="pt-0">
              <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Business</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Halal Certificate</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {merchantList.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium">{m.business_name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{m.category}</Badge>
                      </TableCell>
                      <TableCell>
                        {m.halal_certificate ? (
                          <Badge className="bg-emerald-600 hover:bg-emerald-600">Declared</Badge>
                        ) : (
                          <Badge variant="outline">Missing</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {m.is_verified ? (
                          <Badge className="bg-emerald-600 hover:bg-emerald-600 gap-1">
                            <BadgeCheck className="h-3 w-3" /> Green Tick
                          </Badge>
                        ) : (
                          <Badge variant="outline">Pending</Badge>
                        )}
                        {m.is_waqf_business && (
                          <Badge className="ml-1 bg-amber-500 hover:bg-amber-500 text-emerald-950">Waqf</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant={m.is_verified ? 'outline' : 'default'}
                          disabled={busy === m.id}
                          onClick={() => toggleMerchantVerified(m)}
                        >
                          {m.is_verified ? 'Unverify' : 'Approve'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              </div>
              {merchantList.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">No merchants yet.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="add-lecture">
          <Card>
            <CardContent className="pt-6">
              {lectureSaved && (
                <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2 mb-4">
                  Lecture saved. It is now visible on the Lectures page.
                </p>
              )}
              {lectureError && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2 mb-4">
                  {lectureError}
                </p>
              )}
              <form onSubmit={saveLecture} className="space-y-4 max-w-2xl">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Level</Label>
                    <Select value={levelId} onValueChange={setLevelId} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a level" />
                      </SelectTrigger>
                      <SelectContent>
                        {levels.map((l) => (
                          <SelectItem key={l.id} value={l.id}>
                            Level {l.level_number} — {l.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="lecture_number">Lecture number</Label>
                    <Input id="lecture_number" name="lecture_number" type="number" min={1} required placeholder="e.g. 3" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" required placeholder="e.g. The Command to Earn Lawfully" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="subtitle">Subtitle (optional)</Label>
                  <Input id="subtitle" name="subtitle" placeholder="One-line summary" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="content_steps">Content steps (one per line)</Label>
                  <Textarea id="content_steps" name="content_steps" rows={6} placeholder={'First point\\nSecond point\\nThird point'} />
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  {([
                    { kind: 'video', label: 'Video', accept: 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov' },
                    { kind: 'audio', label: 'Audio', accept: 'audio/mpeg,audio/wav,audio/ogg,audio/mp4,.mp3,.wav,.ogg,.m4a' },
                    { kind: 'pdf', label: 'PDF', accept: 'application/pdf,.pdf' },
                  ] as const).map(({ kind, label, accept }) => (
                    <div className="space-y-1.5" key={kind}>
                      <Label htmlFor={`${kind}-file`}>{label} file (optional)</Label>
                      <Input
                        id={`${kind}-file`}
                        type="file"
                        accept={accept}
                        disabled={uploading[kind] || busy === 'lecture'}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadMedia(kind, f);
                        }}
                      />
                      {uploading[kind] && <p className="text-xs text-muted-foreground">Uploading {label.toLowerCase()}…</p>}
                      {mediaUrls[kind] && (
                        <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2 py-1 break-all">
                          {label} uploaded.
                        </p>
                      )}
                    </div>
                  ))}
                </div>
                {uploadError && (
                  <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{uploadError}</p>
                )}
                <Button
                  type="submit"
                  disabled={busy === 'lecture' || levels.length === 0}
                  className="bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold"
                >
                  {busy === 'lecture' ? 'Saving…' : 'Save Lecture'}
                </Button>
                {levels.length === 0 && (
                  <p className="text-xs text-muted-foreground">Loading levels…</p>
                )}
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lectures">
          <Card>
            <CardContent className="pt-0">
              {lectureNotice && (
                <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2 mt-3">{lectureNotice}</p>
              )}
              {lectureError && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2 mt-3">{lectureError}</p>
              )}
              {visibleLectures.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No lectures yet. Use the Add Lecture tab to create the first one.
                </p>
              ) : (
                <div className="divide-y">
                  {visibleLectures.map((l) => {
                    const level = levels.find((lv) => lv.id === l.level_id);
                    return (
                      <div key={l.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {l.title}
                            <span className="text-xs text-muted-foreground font-normal">
                              {' '}· {level ? level.title : 'Unassigned'} · lecture {l.lecture_number}
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {l.is_published === false ? 'Unpublished' : 'Published'} ·{' '}
                            {new Date(l.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive border-destructive/40 hover:bg-destructive/10 shrink-0"
                          onClick={() => deleteLecture(l)}
                        >
                          Delete
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="submissions">
          {submissionList.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No pending merchant submissions. New shop requests will appear here.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {submissionList.map((s) => (
                <Card key={s.id}>
                  <CardContent className="pt-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <p className="font-semibold leading-tight">{s.business_name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {[s.location_town, s.location_state].filter(Boolean).join(', ') || 'Nigeria'} ·{' '}
                          {s.whatsapp_business}
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-xs shrink-0">
                        {CATEGORY_LABELS[s.category as keyof typeof CATEGORY_LABELS] ?? s.category}
                      </Badge>
                    </div>
                    {s.description && (
                      <p className="text-sm text-muted-foreground line-clamp-3">{s.description}</p>
                    )}
                    <div className="flex gap-2 mt-4">
                      <Button
                        size="sm"
                        disabled={busy === 'sub-' + s.id}
                        onClick={() => approveSubmission(s)}
                      >
                        <BadgeCheck className="h-3.5 w-3.5 mr-1" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy === 'sub-' + s.id}
                        className="text-destructive border-destructive/40 hover:bg-destructive/10"
                        onClick={() => rejectSubmission(s)}
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1" /> Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="comments">
          <Card>
            <CardContent className="pt-0">
              {commentList.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No student comments yet.
                </p>
              ) : (
                <div className="divide-y">
                  {commentList.map((c) => (
                    <div key={c.id} className="flex items-start justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium">
                          {c.student_name}
                          <span className="text-xs text-muted-foreground font-normal">
                            {' '}· lecture {c.lecture_id.slice(0, 8)} ·{' '}
                            {new Date(c.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}
                          </span>
                        </p>
                        <p className="text-sm text-muted-foreground whitespace-pre-line break-words">{c.body}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive border-destructive/40 hover:bg-destructive/10 shrink-0"
                        disabled={busy === 'cmt-' + c.id}
                        onClick={() => deleteComment(c)}
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="waqf">
          <div className="grid gap-4 md:grid-cols-2">
            {deedList.map((d) => (
              <Card key={d.id}>
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{d.waqif_name}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Waqf: {d.mawquf_description}
                      </p>
                      <p className="text-sm text-muted-foreground">For: {d.mawquf_alayh}</p>
                      {d.nazir_name && <p className="text-sm text-muted-foreground">Nazir: {d.nazir_name}</p>}
                    </div>
                    <p className="font-arabic text-xl text-amber-600 shrink-0" dir="rtl">هَذَا وَقْفٌ لِلَّهِ</p>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <Badge variant={d.is_verified ? 'default' : 'outline'}>
                      {d.is_verified ? 'Verified' : 'Pending verification'}
                    </Badge>
                    <Button
                      size="sm"
                      variant={d.is_verified ? 'outline' : 'default'}
                      disabled={busy === d.id}
                      onClick={() => verifyDeed(d)}
                    >
                      {d.is_verified ? 'Revoke' : 'Verify Deed'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {deedList.length === 0 && (
              <p className="text-sm text-muted-foreground">No deeds submitted yet.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
