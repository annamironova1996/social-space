'use client';

import { useTheme } from 'next-themes';
import { Button, buttonVariants } from './ui/button';
import {
    BellIcon,
    HomeIcon,
    LogOutIcon,
    MenuIcon,
    MoonIcon,
    SunIcon,
    UserIcon,
} from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { useState } from 'react';
import Link from 'next/link';
import { LogoutButton } from './logout-button';
import { Session } from 'next-auth';
import { cn } from '@/lib/utils';

export function MobileNavbar({ user }: { user: Session['user'] }) {
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const { theme, setTheme } = useTheme();

    return (
        <div className="flex md:hidden items-center space-x-2">
            <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="mr-2"
            >
                <SunIcon className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <MoonIcon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Сменить тему</span>
            </Button>

            {user ? (
                <Sheet open={showMobileMenu} onOpenChange={setShowMobileMenu}>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <MenuIcon className="h-5 w-5" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-75">
                        <SheetHeader>
                            <SheetTitle>Меню</SheetTitle>
                        </SheetHeader>
                        <nav className="flex flex-col space-y-4 mt-6">
                            <Button
                                variant="ghost"
                                className="flex items-center gap-3 justify-start"
                                asChild
                            >
                                <Link href="/">
                                    <HomeIcon className="w-4 h-4" />
                                    Главная
                                </Link>
                            </Button>

                            <Button
                                variant="ghost"
                                className="flex items-center gap-3 justify-start"
                                asChild
                            >
                                <Link href="/notifications">
                                    <BellIcon className="w-4 h-4" />
                                    Уведомления
                                </Link>
                            </Button>
                            <Button
                                variant="ghost"
                                className="flex items-center gap-3 justify-start"
                                asChild
                            >
                                <Link href="/profile">
                                    <UserIcon className="w-4 h-4" />
                                    Профиль
                                </Link>
                            </Button>
                            <LogoutButton />
                        </nav>
                    </SheetContent>
                </Sheet>
            ) : (
                <Link
                    href="/login"
                    className={cn(
                        buttonVariants({ variant: 'ghost' }),
                        'flex items-center gap-3 justify-start w-max'
                    )}
                >
                    <UserIcon className="w-4 h-4" />
                    Войти
                </Link>
            )}
        </div>
    );
}
