import { z } from 'zod';

export const registerSchema = z.object({
    name: z
        .string() // никнейм
        .min(3, 'Никнейм должен содержать минимум 3 символа')
        .max(30, 'Никнейм не должен превышать 30 символов')
        .regex(
            /^[a-zA-Z0-9_]+$/,
            'Никнейм может содержать только буквы, цифры и символ подчеркивания'
        ),

    username: z
        .string() // полное имя
        .min(2, 'Имя должно содержать минимум 2 символа')
        .max(50, 'Имя не должно превышать 50 символов'),

    email: z.string().email('Введите корректный email адрес'),

    password: z.string().min(8, 'Пароль должен содержать минимум 8 символов'),
});

export const loginSchema = z.object({
    email: z.string().email('Введите корректный email адрес').min(1, 'Email обязателен'),

    password: z.string().min(1, 'Пароль обязателен'),
});

export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
