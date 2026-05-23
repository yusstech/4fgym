'use client';

import { Button } from '@4fx/ui';
import { signOutAction } from './actions';

export function SignOutButton() {
  return (
    <form action={signOutAction}>
      <Button type="submit" variant="ghost" size="sm">
        Sign out
      </Button>
    </form>
  );
}
