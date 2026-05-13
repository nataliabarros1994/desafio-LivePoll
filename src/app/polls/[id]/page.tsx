import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Container } from '@/components/layout/container';
import { PollDetail } from '@/app/polls/[id]/poll-detail';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { pollsService } from '@/services/polls.service';

interface PollPageProps {
  params: Promise<{ id: string }>;
}

/**
 * SSR: prefetch the poll on the server so the page renders with data on
 * first paint. The client component then takes over with realtime + voting.
 */
export async function generateMetadata({ params }: PollPageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const result = await pollsService.getById(supabase, id);

  if (!result.ok) {
    return { title: 'Enquete não encontrada' };
  }

  return {
    title: result.data.title,
    description: `Vote agora: ${result.data.title}. Votação em tempo real no LivePoll.`,
  };
}

export default async function PollDetailPage({ params }: PollPageProps) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const result = await pollsService.getById(supabase, id);

  if (!result.ok) {
    if (result.error.status === 404) notFound();
    // Other errors fall through to the client component, which retries via
    // React Query and can show its own error state.
  }

  return (
    <Container size="md" className="py-10">
      <PollDetail pollId={id} initialPoll={result.ok ? result.data : undefined} />
    </Container>
  );
}
