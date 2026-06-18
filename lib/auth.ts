import bcrypt from 'bcryptjs';

/* Хэширование пароля */

export const hashPassword = async (password: string): Promise<string> => {
    return bcrypt.hash(password, 12);
};

/* Проверка пароля */
export const verifyPassword = async (
    password: string,
    hashedPassword: string
): Promise<boolean> => {
    return bcrypt.compare(password, hashedPassword);
};
