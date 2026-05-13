import { describe, expect, it } from 'vitest';

import { createPollSchema } from './poll.schema';

const futureStart = new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16);
const futureEnd = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString().slice(0, 16);

const validInput = {
  title: 'Qual seu framework favorito?',
  startDate: futureStart,
  endDate: futureEnd,
  options: [{ text: 'Next.js' }, { text: 'Remix' }, { text: 'SvelteKit' }],
};

describe('createPollSchema', () => {
  it('aceita um payload válido', () => {
    expect(createPollSchema.safeParse(validInput).success).toBe(true);
  });

  it('exige no mínimo 3 opções', () => {
    const result = createPollSchema.safeParse({
      ...validInput,
      options: [{ text: 'Yes' }, { text: 'No' }],
    });
    expect(result.success).toBe(false);
  });

  it('rejeita opções duplicadas (case-insensitive)', () => {
    const result = createPollSchema.safeParse({
      ...validInput,
      options: [{ text: 'Yes' }, { text: 'yes' }, { text: 'Maybe' }],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some((issue) => issue.message === 'Opções não podem ser duplicadas'),
      ).toBe(true);
    }
  });

  it('rejeita endDate menor ou igual a startDate', () => {
    const result = createPollSchema.safeParse({
      ...validInput,
      endDate: validInput.startDate,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.message === 'A data de término precisa ser depois da data de início',
        ),
      ).toBe(true);
    }
  });

  it('rejeita título com menos do que o mínimo', () => {
    const result = createPollSchema.safeParse({ ...validInput, title: 'oi' });
    expect(result.success).toBe(false);
  });
});
