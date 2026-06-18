'use client';

import { cn } from '@/lib/utils';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useActionState } from 'react';
import { loginAction, LoginState } from '@/actions/auth/login.action';
import Link from 'next/link';
import { Alert } from './ui/alert';

export function LoginForm({ className, ...props }: React.ComponentProps<'div'>) {
    const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {
        error: undefined,
    });
    return (
        <div className={cn('flex flex-col gap-6', className)} {...props}>
            <Card>
                <CardHeader>
                    <CardTitle>Войдите в свой аккаунт</CardTitle>
                    <CardDescription>Введите ваш email ниже, чтобы войти в аккаунт</CardDescription>
                </CardHeader>
                <CardContent>
                    <form action={action}>
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="email">Email</FieldLabel>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="m@example.com"
                                    required
                                />
                            </Field>
                            <Field>
                                <div className="flex items-center">
                                    <FieldLabel htmlFor="password">Пароль</FieldLabel>
                                </div>
                                <Input id="password" type="password" name="password" required />
                            </Field>
                            {state.error && (
                                <Field>
                                    <Alert variant="destructive">{state.error}</Alert>
                                </Field>
                            )}
                            <Field>
                                <Button type="submit" disabled={pending}>
                                    Войти
                                </Button>

                                <FieldDescription className="text-center">
                                    Нет аккаунта? <Link href="/register">Зарегистрироваться</Link>
                                </FieldDescription>
                            </Field>
                        </FieldGroup>
                        <Link href="/" className={cn(buttonVariants({ variant: 'ghost' }), 'w-full mt-4')}>Вернуться на главную страницу</Link>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
