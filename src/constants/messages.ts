/**
 * User-facing strings.
 * Centralized to keep tone consistent and to make eventual i18n a single
 * search-and-replace job.
 */

export const MESSAGES = {
  errors: {
    generic: 'Algo deu errado. Tente novamente.',
    network: 'Não conseguimos falar com o servidor. Verifique sua conexão.',
    notFound: 'Não encontramos o que você procurava.',
    validation: 'Revise os campos destacados.',
    pollClosed: 'Esta enquete já foi encerrada.',
    pollNotStarted: 'Esta enquete ainda não começou.',
  },
  poll: {
    created: 'Enquete criada com sucesso!',
    voted: 'Voto registrado.',
    voteFailed: 'Não foi possível registrar seu voto.',
    listError: 'Não foi possível carregar as enquetes.',
  },
  copy: {
    linkCopied: 'Link copiado para a área de transferência.',
    linkCopyError: 'Não foi possível copiar o link.',
  },
  empty: {
    pollsTitle: 'Nenhuma enquete por aqui ainda',
    pollsDescription: 'Crie a primeira enquete e comece a coletar votos em tempo real.',
    filteredTitle: 'Nada bate com esses filtros',
    filteredDescription: 'Tente limpar os filtros ou ajustar a busca.',
  },
} as const;
