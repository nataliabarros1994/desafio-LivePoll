import Link from 'next/link';

import { APP_NAME, SUPPORT_EMAIL } from '@/constants/config';

export function Footer() {
  return (
    <footer className="border-t">
      <div className="container flex flex-col items-center justify-between gap-3 py-6 text-sm text-muted-foreground sm:flex-row">
        <p>
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
        <Link href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-foreground">
          {SUPPORT_EMAIL}
        </Link>
      </div>
    </footer>
  );
}
