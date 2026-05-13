import { describe, expect, it } from 'vitest';

import { StatusBadge } from './status-badge';
import { render, screen } from '@/tests/test-utils';

describe('<StatusBadge />', () => {
  it('renders the long label by default', () => {
    render(<StatusBadge status="in_progress" />);
    expect(screen.getByText('Em andamento')).toBeInTheDocument();
  });

  it('renders the short label when compact', () => {
    render(<StatusBadge status="finished" compact />);
    expect(screen.getByText('Encerrado')).toBeInTheDocument();
  });
});
