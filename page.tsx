import Link from 'next/link';
import {
  MoonStar,
  BookOpen,
  Users,
  MapPin,
  HandHeart,
  BookMarked,
  ShieldCheck,
  ArrowRight,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LEVELS_PREVIEW } from '@/lib/levels-preview';

const PILLARS = [
  {
    icon: BookOpen,
    title: 'Learn the Deen of Business',
    body: '7 levels of structured lectures: from "Halal Earning is Fard" to leading the Brotherhood economy. Ayah, hadith with grade, and 5 practical steps in every lecture.',
    href: '/lectures',
    cta: 'Enter the Library',
  },
  {
    icon: Users,
    title: 'Brother to Brother',
    body: 'Register your skill, offer what you have, state what you need. Buy from each other with one tap on WhatsApp using a pre-filled halal message.',
    href: '/brotherhood',
    cta: 'Join the Grid',
  },
  {
    icon: MapPin,
    title: 'Find Halal Anywhere',
    body: 'A halal merchant finder like a map: tailors, drillers, teachers, designers. Every merchant carries a self-declared halal certificate.',
    href: '/merchants',
    cta: 'Open the Map',
  },
  {
    icon: HandHeart,
    title: 'Waqf & Mudarabah',
    body: 'Skill-for-equity matching pairs hands with capital. Waqf deeds, 5K cooperative pools, and orphans fed from perpetual branches.',
    href: '/waqf',
    cta: 'See the Waqf',
  },
  {
    icon: BookMarked,
    title: 'Kitabah - Write Every Naira',
    body: 'Simple bookkeeping inside the platform: income, expense, daily to monthly reports. No external app needed.',
    href: '/kitabah',
    cta: 'Start Writing',
  },
];

export default function HomePage() {
  return (
    <div className="pattern-geo">
      {/* Hero */}
      <section className="royal-gradient text-primary-foreground relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-28 text-center animate-fade-up">
          <div className="flex justify-center mb-6">
            <MoonStar className="h-12 w-12 text-amber-400" />
          </div>
          <Badge variant="outline" className="mb-6 border-amber-400/50 text-amber-300 bg-transparent">
            Brother to Brother - The Brotherhood Economy
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold leading-tight tracking-tight">
            Build 1000 Halal Branches
            <span className="block gold-text">Without Riba. Without Compromise.</span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-primary-foreground/85 text-lg leading-relaxed">
            Halal Ummah Academy trains the ummah to earn pure: structured lectures, a brotherhood
            that buys from each other, Mudarabah partnerships, and Waqf that feeds orphans forever.
          </p>

          <div className="mt-8 max-w-xl mx-auto" dir="rtl">
            <p className="font-arabic text-2xl md:text-3xl text-amber-300 leading-loose">
              وَقُلْ أَعْمَلُوا فَسَيَرَى اللَّهُ عَمَلَكُمْ
            </p>
            <p className="text-sm text-primary-foreground/75 mt-2" dir="ltr">
              &quot;And say: Work, for Allah will see your work&quot; [9:105]
            </p>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/lectures">
              <Button size="lg" className="bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold w-full sm:w-auto">
                Unlock All Levels - ₦3,000 for Full Access <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/brotherhood/register">
              <Button
                size="lg"
                variant="outline"
                className="border-amber-400/60 text-amber-300 hover:bg-amber-400/10 hover:text-amber-200 w-full sm:w-auto"
              >
                Register Your Skill
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Compliance strip */}
      <section className="border-b bg-card">
        <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { icon: ShieldCheck, label: 'No Riba' },
            { icon: Users, label: 'No Free Mixing' },
            { icon: MoonStar, label: 'No Music' },
            { icon: Star, label: 'Halal Source Only' },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-center gap-2 text-sm font-medium text-foreground/80">
              <item.icon className="h-4 w-4 text-amber-600" />
              {item.label}
            </div>
          ))}
        </div>
      </section>

      {/* Pillars */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-2">The Five Pillars of the Platform</h2>
        <p className="text-center text-muted-foreground mb-10">One path from learning to leading</p>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((p) => (
            <Card key={p.title} className="group hover:shadow-lg transition-shadow border-t-2 border-t-amber-500/60">
              <CardContent className="pt-6">
                <div className="h-11 w-11 rounded-lg bg-primary text-primary-foreground flex items-center justify-center mb-4">
                  <p.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{p.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{p.body}</p>
                <Link
                  href={p.href}
                  className="text-sm font-semibold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1"
                >
                  {p.cta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Levels path */}
      <section className="bg-secondary/50 border-y py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-2">The 7 Level Path</h2>
          <p className="text-center text-muted-foreground mb-10">
            From servant of halal rizq to Amir of the Brotherhood economy
          </p>
          <div className="space-y-3">
            {LEVELS_PREVIEW.map((lvl) => (
              <Link
                key={lvl.level_number}
                href="/lectures"
                className="flex items-center gap-4 rounded-lg border bg-card p-4 hover:border-amber-500/60 hover:shadow transition-all"
              >
                <div
                  className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center font-bold text-sm ${
                    lvl.level_number === 1
                      ? 'bg-amber-500 text-emerald-950'
                      : 'bg-primary/10 text-primary'
                  }`}
                >
                  {lvl.level_number}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{lvl.title}</p>
                  <p className="text-xs text-muted-foreground">{lvl.badge_text}</p>
                </div>
                {lvl.level_number === 1 && (
                  <Badge className="bg-amber-500 hover:bg-amber-500 text-emerald-950">Open Now</Badge>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Closing ayah + CTA */}
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="font-arabic text-3xl leading-loose text-primary" dir="rtl">
          لَن تَنَالُوا الْبِرَّ حَتَّىٰ تُنفِقُوا مِمَّا تُحِبُّونَ
        </p>
        <p className="text-muted-foreground mt-3">
          &quot;Never will you attain righteousness until you spend from that which you love&quot; [3:92]
        </p>
        <Link href="/waqf" className="inline-block mt-8">
          <Button size="lg" className="bg-primary hover:bg-primary/90">
            Plant Your Waqf <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </section>
    </div>
  );
}
