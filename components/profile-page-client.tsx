'use client';

import { getProfileByName, getUserPosts, updateProfile } from '@/actions/profile/profile.action';
import { toggleFollow } from '@/actions/user/user.action';
import { useSession } from 'next-auth/react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Card, CardContent } from './ui/card';
import { Avatar, AvatarImage } from './ui/avatar';
import { Separator } from './ui/separator';
import { Button, buttonVariants } from './ui/button';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import {
    CalendarIcon,
    EditIcon,
    FileTextIcon,
    HeartIcon,
    LinkIcon,
    MapPinIcon,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { PostCard } from './post-card';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';

type User = Awaited<ReturnType<typeof getProfileByName>>;
type Posts = Awaited<ReturnType<typeof getUserPosts>>;

interface ProfilePageClientProps {
    user: NonNullable<User>;
    posts: Posts;
    likedPosts: Posts;
    isFollowing: boolean;
}

export function ProfilePageClient({
    user,
    posts,
    likedPosts,
    isFollowing: initialIsFollowing,
}: ProfilePageClientProps) {
    const { data: session } = useSession();
    const [showEditingDialog, setShowEditingDialog] = useState(false);
    const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
    const [isUpdatingFollow, setIsUpdatingFollow] = useState(false);

    const [editForm, setEditForm] = useState({
        username: user.username || '',
        bio: user.bio || '',
        location: user.image || '',
        website: user.website || '',
    });

    /* Обновление профиля */
    const handleSubmit = async () => {
        const formData = new FormData();
        Object.entries(editForm).forEach(([key, value]) => {
            formData.append(key, value);
        });

        const result = await updateProfile(formData);
        if (result.success) {
            setShowEditingDialog(false);
            toast.success('Профиль обновлен');
        }
    };

    /* Подписаться / отписаться */
    const handleFollow = async () => {
        if (!session?.user) return;

        try {
            setIsUpdatingFollow(true);
            await toggleFollow(user.id);
            setIsFollowing(!isFollowing);
        } catch (error) {
            toast.error('Не удалось выполнить действие');
        } finally {
            setIsUpdatingFollow(false);
        }
    };

    /* Проверка, находится ли пользователь в собственном профиле */
    const isOwnProfile = session?.user?.id === user.id;

    /* Форматирование даты */
    const formattedDate = format(new Date(user.createdAt), 'dd MMMM yyyy', {
        locale: ru,
    });

    return (
        <div className="max-w-3xl mx-auto">
            <div className="grid grid-cols-1 gap-6">
                <div className="w-full max-w-lg mx-auto">
                    <Card className="bg-card">
                        <CardContent className="pt-6">
                            <div className="flex flex-col items-center text-center">
                                <Avatar className="w-24 h-24">
                                    <AvatarImage src={user.image ?? '/avatar.png'} />
                                </Avatar>
                                <h1 className="mt-4 text-2xl font-bold">
                                    {user.name ?? user.username}
                                </h1>
                                <p className="text-muted-foreground">@{user.username}</p>
                                <p className="mt-2 text-sm">{user.bio}</p>

                                <div className="w-full mt-6">
                                    <div className="flex justify-between mb-4">
                                        <div className='mx-auto'>
                                            <div className="font-semibold">
                                                {user._count.following.toLocaleString()}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                Подписки
                                            </div>
                                        </div>
                                        <Separator orientation="vertical" />
                                        <div className='mx-auto'>
                                            <div className="font-semibold">
                                                {user._count.followers.toLocaleString()}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                Подписчики
                                            </div>
                                        </div>
                                        <Separator orientation="vertical" />
                                        <div className='mx-auto'>
                                            <div className="font-semibold">
                                                {user._count.posts.toLocaleString()}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                Посты
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {!session?.user ? (
                                    <Link
                                        className={cn(
                                            buttonVariants({ variant: 'default' }),
                                            'w-full mt-4'
                                        )}
                                        href="/login"
                                    >
                                        Подписаться
                                    </Link>
                                ) : isOwnProfile ? (
                                    <Button
                                        className="w-full mt-4"
                                        onClick={() => setShowEditingDialog(true)}
                                    >
                                        <EditIcon className="size-4 mr-2" />
                                        Редактировать профиль
                                    </Button>
                                ) : (
                                    <Button
                                        className="w-full mt-4"
                                        onClick={handleFollow}
                                        disabled={isUpdatingFollow}
                                        variant={isFollowing ? 'outline' : 'default'}
                                    >
                                        {isFollowing ? 'Отписаться' : 'Подписаться'}
                                    </Button>
                                )}

                                <div className="w-full mt-6 space-y-2 text-sm">
                                    {user.location && (
                                        <div className="flex items-center text-muted-foreground">
                                            <MapPinIcon className="size-4 mr-2" />
                                            {user.location}
                                        </div>
                                    )}
                                    {user.website && (
                                        <div className="flex items-center text-muted-foreground">
                                            <LinkIcon className="size-4 mr-2" />
                                            <a
                                                href={
                                                    user.website.startsWith('http')
                                                        ? user.website
                                                        : `https://${user.website}`
                                                }
                                                className="hover:underline"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                {user.website}
                                            </a>
                                        </div>
                                    )}
                                    <div className="flex items-center text-muted-foreground">
                                        <CalendarIcon className="size-4 mr-2" />
                                        Присоединился {formattedDate}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Tabs defaultValue="posts" className="w-full">
                    <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
                        <TabsTrigger
                            value="posts"
                            className="flex items-center gap-2 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary
               data-[state=active]:bg-transparent px-6 font-semibold"
                        >
                            <FileTextIcon className="size-4" />
                            Посты
                        </TabsTrigger>
                        <TabsTrigger
                            value="likes"
                            className="flex items-center gap-2 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary
               data-[state=active]:bg-transparent px-6 font-semibold"
                        >
                            <HeartIcon className="size-4" />
                            Лайки
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="posts" className="mt-6">
                        <div className="space-y-6">
                            {posts.length > 0 ? (
                                posts.map((post) => (
                                    <PostCard key={post.id} post={post} userId={user.id} />
                                ))
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    Пока нет постов
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="likes" className="mt-6">
                        <div className="space-y-6">
                            {likedPosts.length > 0 ? (
                                likedPosts.map((post) => (
                                    <PostCard key={post.id} post={post} userId={user.id} />
                                ))
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    Нет постов с лайками для отображения
                                </div>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>

                <Dialog open={showEditingDialog} onOpenChange={setShowEditingDialog}>
                    <DialogContent className="sm:max-w-125">
                        <DialogHeader>
                            <DialogTitle>Edit Profile</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Имя</Label>
                                <Input
                                    name="name"
                                    value={editForm.username}
                                    onChange={(e) =>
                                        setEditForm({ ...editForm, username: e.target.value })
                                    }
                                    placeholder="Ваше имя"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Биография</Label>
                                <Textarea
                                    name="bio"
                                    value={editForm.bio}
                                    onChange={(e) =>
                                        setEditForm({ ...editForm, bio: e.target.value })
                                    }
                                    className="min-h-25"
                                    placeholder="Расскажите о себе"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Местоположение</Label>
                                <Input
                                    name="location"
                                    value={editForm.location}
                                    onChange={(e) =>
                                        setEditForm({ ...editForm, location: e.target.value })
                                    }
                                    placeholder="Где вы находитесь?"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Сайт</Label>
                                <Input
                                    name="website"
                                    value={editForm.website}
                                    onChange={(e) =>
                                        setEditForm({ ...editForm, website: e.target.value })
                                    }
                                    placeholder="Ваш персональный сайт"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3">
                            <DialogClose asChild>
                                <Button variant="outline">Отменить</Button>
                            </DialogClose>
                            <Button onClick={handleSubmit}>Сохранить изменения</Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}
