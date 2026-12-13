'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, MoonStar, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NAV = [
  { href: '/lectures', label: 'Lectures' },
  { href: '/brotherhood', label: 'Brotherhood' },
  { href: '/merchants', label: 'Merchants' },
  { href: '/waqf', label: 'Waqf' },
  { href: '/kitabah', label: 'Kitabah' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="royal-gradient fixed top-0 inset-x-0 z-50 border-b gold-border">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-primary-foreground" onClick={() => setOpen(false)}>
          <MoonStar className="h-6 w-6 text-amber-400" />
          <span className="font-bold tracking-tight">
            Halal Ummah <span className="gold-text">Academy</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm transition-colors ${
                pathname.startsWith(item.href)
                  ? 'text-amber-400 font-semibold'
                  : 'text-primary-foreground/80 hover:text-amber-300'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/brotherhood/register">
            <Button size="sm" className="bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold">
              Register Your Skill
            </Button>
          </Link>
          <Link
            href="/admin"
            className={`flex items-center gap-1.5 text-sm transition-colors ${
              pathname.startsWith('/admin')
                ? 'text-amber-400 font-semibold'
                : 'text-primary-foreground/80 hover:text-amber-300'
            }`}
          >
            <ShieldCheck className="h-4 w-4" /> Admin
          </Link>
        </nav>

        <button
          className="md:hidden text-primary-foreground p-2"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav className="md:hidden bg-background border-t px-4 py-4 flex flex-col gap-1 shadow-sm">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                pathname.startsWith(item.href)
                  ? 'bg-amber-100 text-amber-800'
                  : 'text-foreground/80 hover:bg-muted hover:text-foreground'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-md text-sm font-medium text-foreground/80 hover:bg-muted hover:text-foreground">
            <ShieldCheck className="h-4 w-4" /> Admin
          </Link>
          <Link href="/brotherhood/register" onClick={() => setOpen(false)} className="mt-2">
            <Button className="w-full bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold">
              Register Your Skill
            </Button>
          </Link>
        </nav>
      )}
    </header>
  );
}
