import ModeToggle from './mode-toggle';
import { buttonVariants } from './ui/button';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { BellIcon, HomeIcon, UserIcon } from 'lucide-react';
import UserButton from './user-button';
import { Session } from 'next-auth';

export async function DesktopNavbar({ user }: { user: Session['user'] }) {
    return (
        <div className="hidden md:flex items-center space-x-4">
            <ModeToggle />

            <Link
                href="/"
                className={cn(buttonVariants({ variant: 'ghost' }), 'flex items-center gap-2')}
            >
                <HomeIcon className="w-4 h-4" />
                <span className="hidden lg:inline">Главная</span>
            </Link>

            {user ? (
                <>
                    <Link
                        href="/notifications"
                        className={cn(
                            buttonVariants({ variant: 'ghost' }),
                            'flex items-center gap-2'
                        )}
                    >
                        <BellIcon className="w-4 h-4" />
                        <span className="hidden lg:inline">Уведомления</span>
                    </Link>

                    <Link
                        href={`/profile/${user?.name}`}
                        className={cn(
                            buttonVariants({ variant: 'ghost' }),
                            'flex items-center gap-2'
                        )}
                    >
                        <UserIcon className="w-4 h-4" />
                        <span className="hidden lg:inline">Профиль</span>
                    </Link>

                    <UserButton user={user} />
                </>
            ) : (
                <Link href="/login" className={buttonVariants({ variant: 'default' })}>
                    Войти
                </Link>
            )}
        </div>
    );
}
