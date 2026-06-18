import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { cn } from '@/lib/utils';
import { buttonVariants } from './ui/button';

export function UnAuthenticatedSidebar() {
    return (
        <div className="sticky top-20">
            <Card>
                <CardHeader>
                    <CardTitle className="text-center text-xl font-semibold">
                        Добро пожаловать!
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-center text-muted-foreground mb-4">
                        Войдите, чтобы получить доступ к своему профилю и общаться с другими
                        пользователями.
                    </p>

                    <Link
                        href="/login"
                        className={cn(buttonVariants({ variant: 'outline' }), 'w-full')}
                    >
                        Войти
                    </Link>

                    <Link
                        href="/register"
                        className={cn(buttonVariants({ variant: 'default' }), 'w-full mt-2')}
                    >
                        Зарегистрироваться
                    </Link>
                </CardContent>
            </Card>
        </div>
    );
}
