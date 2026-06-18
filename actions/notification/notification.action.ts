'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

/* Функция получения уведомлений */
export async function getNotifications() {
    try {
        const session = await auth();

        if (!session?.user) return [];

        const userId = session.user.id;

        const notifications = await prisma.notification.findMany({
            where: {
                userId,
            },
            include: {
                creator: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        image: true,
                    },
                },
                post: {
                    select: {
                        id: true,
                        image: true,
                        content: true,
                    },
                },
                comment: {
                    select: {
                        id: true,
                        content: true,
                        createdAt: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        if (!notifications) return [];

        return notifications;
    } catch (error) {
        console.error('Не удалось получить уведомления:', error);
        return [];
    }
}

/* Функция отметки уведомлений как прочитанных */
export async function markNotificationsAsRead(notificationIds: string[]) {
    try {
        await prisma.notification.updateMany({
            where: {
                id: {
                    in: notificationIds,
                },
            },
            data: {
                read: true,
            },
        });

        return { success: true };
    } catch (error) {
        console.error('Не удалось отметить уведомления как прочитанные:', error);
        return { success: false };
    }
}
