'use client';

import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { registerAction, RegisterState } from '@/actions/auth/register.action';
import Link from 'next/link';
import { useActionState } from 'react';
import { Alert } from './ui/alert';
import { cn } from '@/lib/utils';

export function SignupForm({ ...props }: React.ComponentProps<typeof Card>) {
    const [state, action, pending] = useActionState<RegisterState, FormData>(registerAction, {
        error: undefined,
    });

    return (
        <Card {...props}>
            <CardHeader>
                <CardTitle>Создать аккаунт</CardTitle>
                <CardDescription>Введите ваши данные, чтобы создать аккаунт</CardDescription>
            </CardHeader>
            <CardContent>
                <form action={action}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="username">Ваше имя</FieldLabel>
                            <Input
                                id="username"
                                type="text"
                                name="username"
                                placeholder="Иван Иванов"
                                required
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="name">Ваш никнейм</FieldLabel>
                            <Input
                                id="name"
                                type="text"
                                name="name"
                                placeholder="ivan_ivanov"
                                required
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="email">Email</FieldLabel>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                placeholder="m@example.com"
                                required
                            />
                            <FieldDescription>
                                Мы будем использовать это для связи с вами. Мы не передадим ваш
                                email третьим лицам.
                            </FieldDescription>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="password">Пароль</FieldLabel>
                            <Input id="password" type="password" name="password" required />
                        </Field>
                        <FieldGroup>
                            {state.error && (
                                <Field>
                                    <Alert variant="destructive">{state.error}</Alert>
                                </Field>
                            )}
                            <Field>
                                <Button type="submit" disabled={pending}>
                                    Создать аккаунт
                                </Button>

                                <FieldDescription className="px-6 text-center">
                                    Уже есть аккаунт? <Link href="/login">Войти</Link>
                                </FieldDescription>
                            </Field>
                        </FieldGroup>
                    </FieldGroup>
                    <Link
                        href="/"
                        className={cn(buttonVariants({ variant: 'ghost' }), 'w-full mt-4')}
                    >
                        Вернуться на главную страницу
                    </Link>
                </form>
            </CardContent>
        </Card>
    );
}
