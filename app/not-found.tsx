import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BackButton } from '@/components/back-button';

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-background via-background to-muted/20 p-4">
            <div className="max-w-2xl w-full text-center space-y-8">
                <div className="relative">
                    <div className="text-[150px] font-bold leading-none tracking-tighter select-none">
                        <span className="bg-linear-to-r from-primary/80 via-primary to-primary/80 bg-clip-text text-transparent">
                            404
                        </span>
                    </div>
                </div>

                <div className="space-y-4">
                    <h1 className="text-3xl font-bold tracking-tight">Страница не найдена</h1>
                    <p className="text-muted-foreground max-w-md mx-auto">
                        Извините, мы не смогли найти страницу, которую вы ищете. Возможно, она была
                        удалена или перемещена.
                    </p>
                </div>

                <div className="pt-4">
                    <Link
                        href="/"
                        className={cn(
                            buttonVariants({ variant: 'default', size: 'lg' }),
                            'gap-2 min-w-35'
                        )}
                    >
                        <Home className="w-4 h-4" />
                        На главную
                    </Link>
                </div>

                <div className="pt-4">
                    <BackButton />
                </div>

                <div className="relative pt-8">
                    <div className="absolute left-1/2 -translate-x-1/2 w-32 h-px bg-linear-to-r from-transparent via-border to-transparent" />
                    <div className="pt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground/60">
                        <span>Ошибка 404</span>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                        <span>Страница не найдена</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
