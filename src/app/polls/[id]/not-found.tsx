import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Container } from '@/components/layout/container';
import { ROUTES } from '@/constants/routes';

export default function PollNotFound() {
  return (
    <Container size="md" className="py-24">
      <div className="mx-auto max-w-md space-y-6 text-center">
        <p className="font-mono text-sm text-muted-foreground">404</p>
        <h1 className="text-3xl font-semibold tracking-tight">Enquete não encontrada</h1>
        <p className="text-sm text-muted-foreground">
          O link pode ter expirado ou a enquete pode ter sido removida.
        </p>
        <Button asChild>
          <Link href={ROUTES.home}>Voltar para a Home</Link>
        </Button>
      </div>
    </Container>
  );
}
