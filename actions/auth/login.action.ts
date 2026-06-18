'use server';

import { signIn } from '@/auth';
import { redirect } from 'next/navigation';

export type LoginState = {
    error?: string;
};

/* Функция входа */
export async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
        return {
            error: 'Заполните все поля',
        };
    }

    try {
        /* Попытка входа */
        const result = await signIn('credentials', {
            email,
            password,
            redirect: false,
        });

        /* Если произошла ошибка */
        if (result?.error) {
            return {
                error: 'Неверный email или пароль',
            };
        }

        /* Перенаправляем на главную */
        redirect('/');
    } catch (error) {
        if (error instanceof Error && error.message === 'NEXT_REDIRECT') {
            throw error;
        }

        console.error('Ошибка входа:', error);
        return {
            error: 'Произошла ошибка при входе. Попробуйте позже.',
        };
    }
}
