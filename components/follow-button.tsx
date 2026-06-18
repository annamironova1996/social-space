'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import { Loader2Icon } from 'lucide-react';
import toast from 'react-hot-toast';
import { toggleFollow } from '@/actions/user/user.action';

export function FollowButton({ userId }: { userId: string }) {
    const [isLoading, setIsLoading] = useState(false);

    const handleFollow = async () => {
        setIsLoading(true);
        try {
            await toggleFollow(userId);
            toast.success('Вы подписались');
        } catch (error) {
            console.log('Не удалось подписаться');
            toast.error('Не удалось подписаться');
        } finally {
            setIsLoading(false);
        }
    };
    return (
        <Button
            size={'sm'}
            variant={'secondary'}
            onClick={handleFollow}
            disabled={isLoading}
        >
            {isLoading ? <Loader2Icon className="size-4 animate-spin" /> : 'Подписаться'}
        </Button>
    );
}
