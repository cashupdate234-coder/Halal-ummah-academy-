'use client';

import { useCallback, useEffect, useState } from 'react';
import { MessageCircle, Send, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/lib/supabase';

interface LectureComment {
  id: string;
  student_name: string;
  body: string;
  created_at: string;
}

export function LectureComments({ lectureId }: { lectureId: string }) {
  const [comments, setComments] = useState<LectureComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error: err } = await supabase
      .from('lecture_comments')
      .select('id, student_name, body, created_at')
      .eq('lecture_id', lectureId)
      .order('created_at', { ascending: false })
      .limit(100);
    if (!err) setComments((data ?? []) as LectureComment[]);
    setLoading(false);
  }, [lectureId]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !body.trim()) {
      setError('Please write your name and your question.');
      return;
    }
    setSaving(true);
    const { error: err } = await supabase.from('lecture_comments').insert({
      lecture_id: lectureId,
      student_name: name.trim().slice(0, 80),
      body: body.trim().slice(0, 2000),
    });
    setSaving(false);
    if (err) {
      setError('Could not post your comment. Please try again.');
      return;
    }
    setBody('');
    load();
  };

  return (
    <section className="max-w-3xl mx-auto px-4 pb-16">
      <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
        <MessageCircle className="h-5 w-5 text-amber-600" /> Questions &amp; Comments
      </h2>

      <Card className="border-t-2 border-t-amber-500/60 mb-6">
        <CardContent className="pt-6">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-1">
                <Label htmlFor="comment-name">Your name *</Label>
                <Input
                  id="comment-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ahmad I."
                  maxLength={80}
                  required
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="comment-body">Question or comment *</Label>
                <Textarea
                  id="comment-body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Ask the teacher or share a reflection..."
                  rows={3}
                  maxLength={2000}
                  required
                />
              </div>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              disabled={saving}
              className="bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold"
            >
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
              {saving ? 'Posting...' : 'Post Comment'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No comments yet. Be the first to ask a question.
        </p>
      ) : (
        <div className="space-y-3">
          {comments.map((c) => (
            <Card key={c.id}>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-sm font-semibold">{c.student_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(c.created_at).toLocaleDateString('en-NG', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{c.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
