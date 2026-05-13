import { z } from 'zod';

import { POLL_LIMITS } from '@/constants/config';

export const pollTitleSchema = z
  .string()
  .trim()
  .min(POLL_LIMITS.titleMinLength, `O título precisa ter pelo menos ${POLL_LIMITS.titleMinLength} caracteres`)
  .max(POLL_LIMITS.titleMaxLength, `Use no máximo ${POLL_LIMITS.titleMaxLength} caracteres`);

export const pollOptionInputSchema = z.object({
  text: z
    .string()
    .trim()
    .min(POLL_LIMITS.optionMinLength, 'O texto da opção é obrigatório')
    .max(POLL_LIMITS.optionMaxLength, `Use no máximo ${POLL_LIMITS.optionMaxLength} caracteres`),
});

/**
 * Zod schema for the "create poll" form.
 *
 * Domain rules enforced:
 *  - mínimo 3 e máximo 10 opções
 *  - opções únicas (case-insensitive)
 *  - end_date estritamente maior que start_date
 *  - datas obrigatórias e válidas
 */
export const createPollSchema = z
  .object({
    title: pollTitleSchema,
    startDate: z
      .string()
      .min(1, 'Informe a data e hora de início')
      .refine((v) => !Number.isNaN(new Date(v).getTime()), 'Data de início inválida'),
    endDate: z
      .string()
      .min(1, 'Informe a data e hora de término')
      .refine((v) => !Number.isNaN(new Date(v).getTime()), 'Data de término inválida'),
    options: z
      .array(pollOptionInputSchema)
      .min(POLL_LIMITS.minOptions, `Adicione pelo menos ${POLL_LIMITS.minOptions} opções`)
      .max(POLL_LIMITS.maxOptions, `Máximo de ${POLL_LIMITS.maxOptions} opções`),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.startDate).getTime();
    const end = new Date(data.endDate).getTime();

    if (end <= start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'A data de término precisa ser depois da data de início',
      });
    }

    const seen = new Set<string>();
    data.options.forEach((option, index) => {
      const key = option.text.toLowerCase();
      if (seen.has(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options', index, 'text'],
          message: 'Opções não podem ser duplicadas',
        });
      }
      seen.add(key);
    });
  });

export type CreatePollInput = z.infer<typeof createPollSchema>;
export type PollOptionInput = z.infer<typeof pollOptionInputSchema>;
