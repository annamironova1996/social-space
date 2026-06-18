'use server';

import { auth } from '@/auth';
import { NotificationType } from '@/lib/generated/prisma/enums';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

/* Получение пользователя по ID */
export async function getUserById(id: string) {
    return await prisma.user.findUnique({
        where: {
            id,
        },
        include: {
            _count: {
                select: {
                    followers: true,
                    following: true,
                    posts: true,
                },
            },
        },
    });
}

/* Получить 3 рандомных пользователя, кроме себя и кроме тех, на кого уже подписан */
export async function getRandomUsers() {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return [];
        }

        const userId = session.user.id;

        const randomUsers = await prisma.user.findMany({
            where: {
                AND: [
                    { NOT: { id: userId } },
                    {
                        NOT: {
                            followers: {
                                some: {
                                    followerId: userId,
                                },
                            },
                        },
                    },
                ],
            },
            select: {
                id: true,
                name: true,
                username: true,
                image: true,
                _count: {
                    select: {
                        followers: true,
                    },
                },
            },
            take: 3,
        });

        return randomUsers;
    } catch (error) {
        console.error('Не удалось получить рандомных пользователей:', error);
        return [];
    }
}

/* Подписаться на пользователя */
export async function toggleFollow(targetUserId: string) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            throw new Error('Пользователь не авторизован');
        }

        const userId = session.user.id;

        if (userId === targetUserId) {
            throw new Error('Нельзя подписаться на самого себя');
        }

        /* Проверяем, есть ли уже данная подписка */
        const existingFollow = await prisma.follows.findUnique({
            where: {
                followerId_followingId: {
                    followerId: userId,
                    followingId: targetUserId,
                },
            },
        });

        if (existingFollow) {
            await prisma.follows.delete({
                where: {
                    followerId_followingId: {
                        followerId: userId,
                        followingId: targetUserId,
                    },
                },
            });
        } else {
            await prisma.$transaction([
                prisma.follows.create({
                    data: {
                        followerId: userId,
                        followingId: targetUserId,
                    },
                }),
                prisma.notification.create({
                    data: {
                        type: NotificationType.FOLLOW,
                        userId: targetUserId /* За кем следят */,
                        creatorId: userId /* Кто следит */,
                    },
                }),
            ]);
        }

        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.log('Не удалось подписаться', error);
        return { success: false, error: 'Не удалось подписаться' };
    }
}
