import { Container } from '@/components/layout/container';
import { Spinner } from '@/components/ui/spinner';

export default function PollLoading() {
  return (
    <Container size="md" className="flex min-h-[60vh] items-center justify-center py-10">
      <Spinner size="lg" aria-label="Carregando enquete" />
    </Container>
  );
}
