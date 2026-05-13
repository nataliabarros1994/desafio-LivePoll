'use client';

import { Check, Link2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { APP_URL } from '@/constants/config';
import { MESSAGES } from '@/constants/messages';
import { ROUTES } from '@/constants/routes';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useToast } from '@/hooks/use-toast';

interface CopyLinkButtonProps {
  pollId: string;
}

export function CopyLinkButton({ pollId }: CopyLinkButtonProps) {
  const { copy, copied } = useCopyToClipboard();
  const toast = useToast();
  const fullUrl = `${APP_URL}${ROUTES.poll(pollId)}`;

  const handleClick = async () => {
    const success = await copy(fullUrl);
    if (success) toast.success(MESSAGES.copy.linkCopied);
    else toast.error(MESSAGES.copy.linkCopyError);
  };

  return (
    <Button variant="outline" size="sm" onClick={handleClick}>
      {copied ? <Check className="size-4 text-success" /> : <Link2 className="size-4" />}
      {copied ? 'Copiado' : 'Compartilhar'}
    </Button>
  );
}
