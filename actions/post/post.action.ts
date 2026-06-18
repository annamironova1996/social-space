'use server';

import { auth } from '@/auth';
import { NotificationType } from '@/lib/generated/prisma/enums';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

/* Функция создания поста */
export async function createPost(content: string, image: string) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            throw new Error('Пользователь не авторизован');
        }

        const userId = session.user.id;

        const post = await prisma.post.create({
            data: {
                content,
                image,
                authorId: userId,
            },
        });

        revalidatePath('/');
        return { success: true, post };
    } catch (error) {
        console.error('Не удалось создать пост:', error);
        return { success: false, error: 'Не удалось создать пост' };
    }
}

/* Функция получения всех постов */
export async function getPosts() {
    try {
        const posts = await prisma.post.findMany({
            orderBy: {
                createdAt: 'desc',
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        image: true,
                        username: true,
                    },
                },
                comments: {
                    include: {
                        author: {
                            select: {
                                id: true,
                                username: true,
                                image: true,
                                name: true,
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
                        likes: true,
                        comments: true,
                    },
                },
            },
        });

        return posts;
    } catch (error) {
        console.error('Не удалось получить посты:', error);
        throw new Error('Не удалось получить посты');
    }
}

/* Функция + - лайка на посте */
export async function toggleLike(postId: string) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return;
        }

        const userId = session.user.id;

        /* Проверка, есть ли уже лайк на посте */
        const existingLike = await prisma.like.findUnique({
            where: {
                userId_postId: {
                    userId,
                    postId,
                },
            },
        });

        /* Найти этот пост в БД */
        const post = await prisma.post.findUnique({
            where: {
                id: postId,
            },
            select: {
                authorId: true,
            },
        });

        if (!post) throw new Error('Пост не найден');

        if (existingLike) {
            /* убрать лайк с поста  */
            await prisma.like.delete({
                where: {
                    userId_postId: {
                        userId,
                        postId,
                    },
                },
            });
        } else {
            /* Добавить лайк на пост */
            await prisma.$transaction([
                prisma.like.create({
                    data: {
                        userId,
                        postId,
                    },
                }),
                ...(post.authorId !== userId
                    ? [
                          prisma.notification.create({
                              data: {
                                  type: NotificationType.LIKE,
                                  userId: post.authorId,
                                  creatorId: userId,
                                  postId,
                              },
                          }),
                      ]
                    : []),
            ]);
        }

        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('Не удалось лайкнуть пост:', error);
        return { success: false, error: 'Не удалось лайкнуть пост' };
    }
}

/* Функция создания комментария */
export async function createComment(postId: string, content: string) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return;
        }

        const userId = session.user.id;

        if (!content) throw new Error('Комментарии не могут быть пустыми');

        const post = await prisma.post.findUnique({
            where: {
                id: postId,
            },
            select: {
                authorId: true,
            },
        });

        if (!post) throw new Error('Пост не найден');

        /* Создание комментария и уведомления об этом комментарии */
        const [comment] = await prisma.$transaction(async (tx) => {
            /* Сначала создаем комментарий */
            const newComment = await tx.comment.create({
                data: {
                    content,
                    authorId: userId,
                    postId,
                },
            });

            /* Создаем уведомление если комментарий не от автора поста */
            if (post.authorId !== userId) {
                await tx.notification.create({
                    data: {
                        type: NotificationType.COMMENT,
                        userId: post.authorId,
                        creatorId: userId,
                        postId,
                        commentId: newComment.id,
                    },
                });
            }

            return [newComment];
        });

        revalidatePath('/');
        return { success: true, comment };
    } catch (error) {
        console.error('Не удалось создать комментарий:', error);
        return { success: false, error: 'Не удалось создать комментарий' };
    }
}

/* Функция удаления поста */
export async function deletePost(postId: string) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return;
        }

        const userId = session.user.id;

        const post = await prisma.post.findUnique({
            where: {
                id: postId,
            },
            select: {
                authorId: true,
            },
        });

        if (!post) throw new Error('Пост не найден');
        if (post.authorId !== userId) throw new Error('Вы не можете удалить этот пост');

        await prisma.post.delete({
            where: {
                id: postId,
            },
        });

        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('Не удалось удалить пост:', error);
        return { success: false, error: 'Не удалось удалить пост' };
    }
}
