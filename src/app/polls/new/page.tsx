import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Container } from '@/components/layout/container';
import { CreatePollForm } from '@/components/forms/create-poll-form';
import { ROUTES } from '@/constants/routes';

export const metadata: Metadata = {
  title: 'Nova enquete',
  description: 'Crie uma enquete em tempo real e compartilhe o link com sua audiência.',
};

export default function NewPollPage() {
  return (
    <Container size="md" className="py-10">
      <div className="mb-8 space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
          <Link href={ROUTES.home}>
            <ArrowLeft className="size-4" />
            Voltar
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Nova enquete</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Defina título, período de votação e pelo menos três opções.
          </p>
        </div>
      </div>

      <CreatePollForm />
    </Container>
  );
}
