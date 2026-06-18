'use server';

import { signIn } from '@/auth';
import { hashPassword } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';

export type RegisterState = {
    error?: string;
};

/* Функция регистрации */
export async function registerAction(
    _prevState: RegisterState,
    formData: FormData
): Promise<RegisterState> {
    const name = formData.get('name') as string;
    const username = formData.get('username') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!name || !email || !password) {
        return {
            error: 'Заполните все обязательные поля',
        };
    }

    try {
        /* Проверяем, есть ли уже такой пользователь */
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [{ email: email }, { name: name }],
            },
        });

        /* Если пользователь с таким email уже зарегистрирован */
        if (existingUser) {
            if (existingUser.email === email) {
                return {
                    error: 'Пользователь с таким email уже зарегистрирован',
                };
            }
            if (existingUser.name === name) {
                return {
                    error: 'Пользователь с таким никнеймом уже зарегистрирован',
                };
            }
            return {
                error: 'Пользователь с такими данными уже зарегистрирован',
            };
        }

        /* Хэшируем пароль */
        const hashedPassword = await hashPassword(password);

        /* Создаем пользователя */
        await prisma.user.create({
            data: {
                name,
                email,
                username: username ?? '',
                password: hashedPassword,
            },
        });

        /* Авторизуем пользователя сразу после регистрации */
        await signIn('credentials', {
            email,
            password,
            redirect: false,
        });

        /* Перенаправляем на главную */
        redirect('/');
    } catch (error) {
        if (error instanceof Error && error.message === 'NEXT_REDIRECT') {
            // Это ожидаемое поведение, пробрасываем дальше
            throw error;
        }

        console.error('Ошибка регистрации:', error);
        return {
            error: 'Произошла ошибка при регистрации. Попробуйте позже.',
        };
    }
}
