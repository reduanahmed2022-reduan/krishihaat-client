import Link from 'next/link';
import { Bot, MessageCircle, Sparkles } from 'lucide-react';

import { MotionReveal } from '@/components/shared/motion-reveal';
import { buttonStyles } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const points = [
  { icon: MessageCircle, text: 'Ask by crop, district, harvest timing, budget, or quantity.' },
  { icon: Sparkles, text: 'Get recommendations from currently open harvest batches.' },
] as const;

export function HomeAiSection() {
  return (
    <section className="bg-section-green/40">
      <div className="public-container section-spacing">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <MotionReveal>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">Gemini Harvest Assistant</p>
            <h2 className="mt-4 max-w-xl font-display text-3xl font-semibold leading-tight text-brand-deep sm:text-4xl">
              Need help choosing a harvest?
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
              The Harvest Assistant helps buyers find open batches that match what they need. It
              suggests real available listings and never places orders or takes payments.
            </p>
            <ul className="mt-7 space-y-4">
              {points.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-brand-primary ring-1 ring-line">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="pt-1.5 text-sm leading-relaxed text-ink">{text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link href="/ai-assistant" prefetch={false} className={buttonStyles({ size: 'lg' })}>
                Open AI Assistant
              </Link>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.08}>
            <Card className="overflow-hidden border-line bg-surface p-0 shadow-soft">
              <div className="border-b border-line bg-cream/70 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-deep text-white">
                    <Bot className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-brand-deep">Harvest Assistant</p>
                    <p className="text-xs text-muted">For buyer harvest questions</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4 p-5">
                <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-cream/60 px-4 py-3 text-sm leading-relaxed text-ink">
                  I can help you find currently open harvest batches by crop, district, harvest date, price, or quantity.
                </div>
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-brand-deep px-4 py-3 text-sm leading-relaxed text-white">
                  I need 10 kg of mango in Dhaka this month.
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-cream/60 px-4 py-3 text-sm leading-relaxed text-ink">
                  I can suggest open mango batches that match your district and quantity, with real listing details.
                </div>
              </div>
            </Card>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
