'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Leaf, SendHorizonal, Sprout } from 'lucide-react';

import { useAuth } from '@/components/providers/auth-provider';
import { Button, buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch, ApiRequestError } from '@/lib/api';

type ChatMessage =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'assistant'; text: string; recommendedBatches: Array<{ id: string; title: string }> }
  | { id: string; role: 'error'; text: string; retryMessage: string };

type AssistantResponse = { answer: string; recommendedBatches: Array<{ id: string; title: string }> };

const EXAMPLE_PROMPTS = [
  'আজকে কোন কোন সবজি পাওয়া যাচ্ছে?',
  'Which products are out of stock right now?',
  'রুই মাছ কত টাকা কেজি এবং কত কেজি আছে?',
];

const MAX_MESSAGE = 500;

function roleDashboardHref(role: 'user' | 'operator' | 'admin') {
  if (role === 'operator') return '/dashboard/operator';
  if (role === 'admin') return '/dashboard/admin';
  return '/dashboard/user';
}

export default function AiAssistantPage() {
  const router = useRouter();
  const { user, isPending } = useAuth();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello. I am the KrishiHaat Harvest Assistant. Ask me what products are available now, out of stock, upcoming, or about live price and remaining stock. I use current KrishiHaat catalog data and only recommend orderable batches.',
      recommendedBatches: [],
    },
  ]);
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace('/login?next=%2Fai-assistant');
  }, [isPending, router, user]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  const submitMessage = async (message: string, addUserMessage: boolean) => {
    if (sending) return;
    if (addUserMessage) {
      setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: message }]);
      setInput('');
    }
    setSending(true);
    try {
      const data = await authApiFetch<AssistantResponse>('/api/ai/harvest-assistant', {
        method: 'POST',
        body: JSON.stringify({ message }),
      });
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: data.answer, recommendedBatches: Array.isArray(data.recommendedBatches) ? data.recommendedBatches : [] }]);
    } catch (err) {
      const text = err instanceof ApiRequestError ? err.message : 'The Harvest Assistant could not answer right now. Please try again.';
      setMessages((prev) => [...prev, { id: `e-${Date.now()}`, role: 'error', text, retryMessage: message }]);
    } finally {
      setSending(false);
    }
  };

  const send = (raw: string) => {
    const message = raw.trim();
    if (!message || sending) return;
    if (message.length < 2 || message.length > MAX_MESSAGE) return;
    void submitMessage(message, true);
  };

  const retry = (retryMessage: string, errorId: string) => {
    if (sending) return;
    setMessages((prev) => prev.filter((m) => m.id !== errorId));
    void submitMessage(retryMessage, false);
  };

  if (isPending) {
    return <div className="min-h-[60vh] bg-cream"><div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8"><div className="h-40 animate-pulse rounded-card bg-surface" /></div></div>;
  }
  if (!user) {
    return <div className="min-h-[60vh] bg-cream"><div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8"><p className="text-sm text-muted">Redirecting to login...</p></div></div>;
  }

  if (user.role !== 'user') {
    return (
      <div className="bg-cream">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <Card>
            <CardBody className="p-8">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-primary">Harvest Assistant</p>
              <h1 className="mt-2 text-3xl font-bold text-brand-deep">This assistant is for buyers</h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                The Harvest Assistant helps buyers find currently open harvest batches by crop, district, harvest timing, price, and quantity. Operator and admin accounts use their dashboards to manage listings and platform activity.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={roleDashboardHref(user.role)} prefetch={false} className={buttonStyles()}>Go to dashboard</Link>
                <Link href="/dashboard/profile" prefetch={false} className={buttonStyles({ variant: 'secondary' })}>Go to profile</Link>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    );
  }

  const canSend = input.trim().length >= 2 && input.trim().length <= MAX_MESSAGE && !sending;

  return (
    <div className="bg-cream">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8 overflow-hidden rounded-[2rem] border border-line bg-section-green/40 px-6 py-7 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">Buyer tool</p>
              <h1 className="mt-3 font-display text-3xl font-semibold text-brand-deep sm:text-4xl">Harvest Assistant</h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
                Ask what is available now, out of stock, or upcoming. Get live price, remaining stock, harvest date, and minimum order details from the current KrishiHaat catalog.
              </p>
            </div>
            <Link href="/batches" prefetch={false} className={buttonStyles({ variant: 'secondary', className: 'self-start sm:self-auto' })}>Browse Harvest Batches</Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <Card className="min-w-0">
            <CardBody className="p-0">
              <div ref={listRef} className="max-h-[60vh] min-h-[360px] space-y-4 overflow-y-auto p-4 sm:p-5" aria-live="polite">
                {messages.map((m) => {
                  if (m.role === 'user') {
                    return (
                      <div key={m.id} className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-deep px-4 py-3 text-sm leading-relaxed text-white">
                          {m.text}
                        </div>
                      </div>
                    );
                  }
                  if (m.role === 'error') {
                    return (
                      <div key={m.id} className="flex justify-start">
                        <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-danger/20 bg-danger/5 px-4 py-3">
                          <p className="text-sm leading-relaxed text-danger">{m.text}</p>
                          <button type="button" onClick={() => retry(m.retryMessage, m.id)} disabled={sending} className="mt-3 text-sm font-medium text-brand-deep underline underline-offset-4 disabled:opacity-60">Try again</button>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div key={m.id} className="flex justify-start">
                      <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-cream/60 px-4 py-3">
                        <p className="text-sm leading-relaxed text-ink whitespace-pre-wrap">{m.text}</p>
                        {m.recommendedBatches.length > 0 ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {m.recommendedBatches.map((b) => (
                              <Link key={b.id} href={`/batches/${b.id}`} prefetch={false} className="inline-flex items-center rounded-full border border-brand-primary/20 bg-surface px-3 py-1.5 text-xs font-medium text-brand-deep hover:bg-section-green">
                                View {b.title}
                              </Link>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
                {sending ? (
                  <div className="flex justify-start">
                    <div className="rounded-2xl rounded-bl-md border border-line bg-cream/60 px-4 py-3 text-sm text-muted">
                      <span className="inline-flex items-center gap-2"><span className="h-2 w-2 animate-pulse rounded-full bg-brand-primary" aria-hidden="true" />Finding matching harvest batches...</span>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="border-t border-line p-4 sm:p-5">
                <label htmlFor="assistant-message" className="mb-2 block text-sm font-medium text-ink">Your question</label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <textarea
                    id="assistant-message"
                    value={input}
                    onChange={(e) => setInput(e.target.value.slice(0, MAX_MESSAGE))}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(input); } }}
                    rows={3}
                    maxLength={MAX_MESSAGE}
                    placeholder="Example: I need 10 kg of good mango in Dhaka this month."
                    className="min-h-[88px] w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted/70"
                    disabled={sending}
                  />
                  <Button type="button" onClick={() => void send(input)} disabled={!canSend} className="sm:self-end">
                    <SendHorizonal className="h-4 w-4" aria-hidden="true" />{sending ? 'Sending...' : 'Send'}
                  </Button>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted">
                  <span>Press Enter to send, Shift+Enter for a new line.</span>
                  <span>{input.trim().length}/{MAX_MESSAGE}</span>
                </div>
              </div>
            </CardBody>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardBody className="p-5">
                <div className="flex items-center gap-2 text-brand-deep">
                  <Sprout className="h-5 w-5 text-brand-primary" aria-hidden="true" />
                  <h2 className="text-base font-semibold">Try asking</h2>
                </div>
                <div className="mt-4 space-y-2">
                  {EXAMPLE_PROMPTS.map((p) => (
                    <button key={p} type="button" onClick={() => { setInput(p); }} className="w-full rounded-control border border-line bg-cream/50 px-3 py-3 text-left text-sm text-ink hover:bg-section-green/40">
                      {p}
                    </button>
                  ))}
                </div>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="p-5">
                <div className="flex items-center gap-2 text-brand-deep">
                  <Leaf className="h-5 w-5 text-brand-primary" aria-hidden="true" />
                  <h2 className="text-base font-semibold">How this works</h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  The assistant checks live KrishiHaat catalog, batch, and stock data. It can explain available, out-of-stock, and upcoming products, but it does not place orders or take payments.
                </p>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
