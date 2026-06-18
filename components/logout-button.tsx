'use client';

import { signOut } from 'next-auth/react';
import { Button } from './ui/button';
import { LogOutIcon } from 'lucide-react';

export function LogoutButton() {
    return (
        <Button
            variant="ghost"
            className="flex items-center gap-3 justify-start w-full"
            onClick={() => signOut({ callbackUrl: '/login' })}
        >
            <LogOutIcon className="w-4 h-4" />
            Выйти
        </Button>
    );
}
