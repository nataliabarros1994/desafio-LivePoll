import { Container } from '@/components/layout/container';
import { Spinner } from '@/components/ui/spinner';

export default function RootLoading() {
  return (
    <Container className="flex min-h-[60vh] items-center justify-center py-12">
      <Spinner size="lg" aria-label="Carregando LivePoll" />
    </Container>
  );
}
