import { z } from 'zod';

export const voteSchema = z.object({
  pollId: z.string().uuid('Identificador da enquete inválido'),
  optionId: z.string().uuid('Opção inválida'),
});

export type VoteInput = z.infer<typeof voteSchema>;
