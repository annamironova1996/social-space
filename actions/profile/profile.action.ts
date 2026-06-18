'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

/* Получить профиль пользователя */
export async function getProfileByName(name: string) {
    try {
        const user = await prisma.user.findUnique({
            where: {
                name,
            },
            select: {
                id: true,
                name: true,
                username: true,
                image: true,
                bio: true,
                location: true,
                website: true,
                createdAt: true,
                _count: {
                    select: {
                        followers: true,
                        following: true,
                        posts: true,
                    },
                },
            },
        });

        return user;
    } catch (error) {
        console.error('Не удалось получить профиль пользователя:', error);
        throw new Error('Не удалось получить профиль пользователя');
    }
}

/* Получить посты данного пользователя */
export async function getUserPosts(userId: string) {
    try {
        const posts = await prisma.post.findMany({
            where: {
                authorId: userId,
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        image: true,
                    },
                },
                comments: {
                    include: {
                        author: {
                            select: {
                                id: true,
                                name: true,
                                username: true,
                                image: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'asc',
                    },
                },
                likes: {
                    select: {
                        userId: true,
                    },
                },
                _count: {
                    select: {
                        comments: true,
                        likes: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return posts;
    } catch (error) {
        console.error('Не удалось получить посты пользователя:', error);
        throw new Error('Не удалось получить посты пользователя');
    }
}

/* Получить лайкнутые посты данным пользователем */
export async function getUserLikedPosts(userId: string) {
    try {
        const likedPost = await prisma.post.findMany({
            where: {
                likes: {
                    some: {
                        userId,
                    },
                },
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        image: true,
                    },
                },
                comments: {
                    include: {
                        author: {
                            select: {
                                id: true,
                                name: true,
                                username: true,
                                image: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                likes: {
                    select: {
                        userId: true,
                    },
                },
                _count: {
                    select: {
                        likes: true,
                        comments: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return likedPost;
    } catch (error) {
        console.error('Не удалось получить лайкнутые посты пользователя:', error);
        throw new Error('Не удалось получить лайкнутые посты пользователя');
    }
}

/* Обновление профиля пользователя */
export async function updateProfile(formData: FormData) {
    try {
        const session = await auth();
        if (!session?.user) throw new Error('Пользователь не авторизован');

        const id = session.user.id;

        const username = formData.get('username') as string;
        const bio = formData.get('bio') as string;
        const location = formData.get('location') as string;
        const website = formData.get('website') as string;

        const user = await prisma.user.update({
            where: {
                id,
            },
            data: {
                username,
                bio,
                location,
                website,
            },
        });

        revalidatePath('/profile');
        return { success: true, user };
    } catch (error) {
        console.error('Не удалось обновить профиль пользователя:', error);
        return { success: false, error: 'Не удалось обновить профиль пользователя' };
    }
}

/* Проверить, подписан ли текущий пользователь на пользователя */
export async function isFollowing(userId: string) {
    const session = await auth();
    if(!session?.user) return false;

    const currentUserId = session.user.id;
    if(!currentUserId) return false;

    try {
        const follow = await prisma.follows.findUnique({
            where: {
                followerId_followingId: {
                    followerId: currentUserId,
                    followingId: userId,
                }
            }
        })

        return !!follow;
    }
    catch(error) {
        console.error('Не удалось проверить подписку:', error);
        return false;
    }
}