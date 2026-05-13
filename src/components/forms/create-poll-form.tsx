'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useFieldArray, useForm, type Resolver } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { FormField } from '@/components/forms/form-field';
import { POLL_LIMITS } from '@/constants/config';
import { MESSAGES } from '@/constants/messages';
import { ROUTES } from '@/constants/routes';
import { useCreatePollMutation } from '@/hooks/use-create-poll-mutation';
import { useToast } from '@/hooks/use-toast';
import { createPollSchema, type CreatePollInput } from '@/schemas/poll.schema';

/**
 * Defaults: start = next round 5 minutes, end = +1 hour.
 * Keeps the form usable without scrolling pickers every time.
 */
function defaultDates() {
  const now = new Date();
  const start = new Date(now);
  start.setMinutes(Math.ceil(start.getMinutes() / 5) * 5, 0, 0);

  const end = new Date(start);
  end.setHours(end.getHours() + 1);

  const pad = (n: number) => String(n).padStart(2, '0');
  const toLocal = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

  return { start: toLocal(start), end: toLocal(end) };
}

const INITIAL_OPTIONS = Array.from({ length: POLL_LIMITS.minOptions }, () => ({ text: '' }));

export function CreatePollForm() {
  const router = useRouter();
  const toast = useToast();
  const createPoll = useCreatePollMutation();
  const dates = defaultDates();

  const form = useForm<CreatePollInput>({
    resolver: zodResolver(createPollSchema) as Resolver<CreatePollInput>,
    mode: 'onBlur',
    defaultValues: {
      title: '',
      startDate: dates.start,
      endDate: dates.end,
      options: INITIAL_OPTIONS,
    },
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = form;

  const { fields, append, remove } = useFieldArray({ control, name: 'options' });

  // Auto-focus the new field as it's added.
  useEffect(() => {
    if (fields.length > POLL_LIMITS.minOptions) {
      const last = document.getElementById(`option-${fields.length - 1}`);
      last?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields.length]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      const poll = await createPoll.mutateAsync(values);
      toast.success(MESSAGES.poll.created);
      router.push(ROUTES.poll(poll.id));
    } catch (error) {
      toast.error(MESSAGES.errors.generic, (error as Error).message);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate>
      <FormField
        label="Título da enquete"
        htmlFor="title"
        required
        error={errors.title?.message}
        hint={`Entre ${POLL_LIMITS.titleMinLength} e ${POLL_LIMITS.titleMaxLength} caracteres`}
      >
        <Input
          placeholder="Qual o melhor framework full-stack em 2026?"
          autoComplete="off"
          {...register('title')}
        />
      </FormField>

      <fieldset className="grid gap-4 rounded-xl border border-border/70 bg-card/40 p-4 sm:grid-cols-2">
        <legend className="-mt-2 ml-1 inline-flex items-center gap-2 bg-background px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <CalendarClock className="size-3.5" aria-hidden />
          Período de votação
        </legend>
        <FormField
          label="Início"
          htmlFor="startDate"
          required
          error={errors.startDate?.message}
        >
          <Input type="datetime-local" {...register('startDate')} />
        </FormField>
        <FormField label="Término" htmlFor="endDate" required error={errors.endDate?.message}>
          <Input type="datetime-local" {...register('endDate')} />
        </FormField>
      </fieldset>

      <section className="space-y-3">
        <header className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold">Opções</h2>
          <p className="text-xs text-muted-foreground">
            Mínimo {POLL_LIMITS.minOptions} · Máximo {POLL_LIMITS.maxOptions}
          </p>
        </header>

        <ul className="space-y-2.5">
          <AnimatePresence initial={false}>
            {fields.map((field, index) => (
              <motion.li
                key={field.id}
                layout
                initial={{ opacity: 0, height: 0, y: -8 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex items-start gap-2"
              >
                <FormField
                  label={`Opção ${index + 1}`}
                  htmlFor={`option-${index}`}
                  className="flex-1"
                  error={errors.options?.[index]?.text?.message}
                >
                  <Input
                    placeholder={`Opção ${index + 1}`}
                    {...register(`options.${index}.text` as const)}
                  />
                </FormField>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="mt-7 text-muted-foreground hover:text-destructive"
                  onClick={() => remove(index)}
                  disabled={fields.length <= POLL_LIMITS.minOptions}
                  aria-label={`Remover opção ${index + 1}`}
                >
                  <Trash2 className="size-4" />
                </Button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {typeof errors.options?.message === 'string' ? (
          <p className="text-xs text-destructive">{errors.options.message}</p>
        ) : null}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ text: '' })}
          disabled={fields.length >= POLL_LIMITS.maxOptions}
        >
          <Plus className="size-4" />
          Adicionar opção
        </Button>
      </section>

      <footer className="flex items-center justify-end gap-2 border-t border-border/60 pt-4">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push(ROUTES.home)}
          disabled={isSubmitting || createPoll.isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={!isValid || isSubmitting || createPoll.isPending}>
          {isSubmitting || createPoll.isPending ? (
            <>
              <Spinner size="xs" />
              Publicando…
            </>
          ) : (
            'Publicar enquete'
          )}
        </Button>
      </footer>
    </form>
  );
}
