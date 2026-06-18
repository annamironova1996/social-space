'use client';

import { createComment, deletePost, getPosts, toggleLike } from '@/actions/post/post.action';
import { useSession } from 'next-auth/react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Card, CardContent } from './ui/card';
import Link from 'next/link';
import { Avatar, AvatarImage } from './ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { DeleteAlertDialog } from './delete-alert-dialog';
import { cn } from '@/lib/utils';
import { Button, buttonVariants } from './ui/button';
import { HeartIcon, LogInIcon, MessageCircleIcon, SendIcon } from 'lucide-react';
import { Textarea } from './ui/textarea';

type Posts = Awaited<ReturnType<typeof getPosts>>;
type Post = Posts[number];

export function PostCard({ post, userId }: { post: Post; userId: string | undefined }) {
    const { data: session } = useSession();

    const [newComment, setNewComment] = useState('');
    const [isCommenting, setIsCommenting] = useState(false);
    const [isLiking, setIsLiking] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [hasLiked, setHasLiked] = useState(post.likes.some((like) => like.userId === userId));
    const [optimisticLikes, setOptimisticLikes] = useState(post._count.likes);
    const [showComments, setShowComments] = useState(false);

    const handleLike = async () => {
        if (isLiking) return;

        try {
            setIsLiking(true);
            setHasLiked((prev) => !prev);
            setOptimisticLikes((prev) => (prev += hasLiked ? -1 : 1));
            await toggleLike(post.id);
        } catch (error) {
            setOptimisticLikes(post._count.likes);
            setHasLiked(post.likes.some((like) => like.userId === userId));
        } finally {
            setIsLiking(false);
        }
    };
    const handleAddComment = async () => {
        if (!newComment.trim() || isCommenting) return;

        try {
            setIsCommenting(true);
            const result = await createComment(post.id, newComment);
            if (result?.success) {
                toast.success('Комментарии добавлен');
                setNewComment('');
            }
        } catch (error) {
            toast.error('Не удалось добавить комментарий');
        } finally {
            setIsCommenting(false);
        }
    };
    const handleDeletePost = async () => {
        if (isDeleting) return;
        try {
            setIsDeleting(true);
            const result = await deletePost(post.id);
            if (result?.success) {
                toast.success('Пост удален');
            } else {
                throw new Error(result?.error);
            }
        } catch (error) {
            toast.error('Не удалось удалить пост');
        } finally {
            setIsDeleting(false);
        }
    };
    return (
        <Card className={cn('overflow-hidden', isDeleting && 'opacity-60')}>
            <CardContent className="p-4 sm:p-6">
                <div className="space-y-4">
                    <div className="flex space-x-3 sm:space-x-4">
                        <Link href={`/profile/${post.author.name}`}>
                            <Avatar className="size-8 sm:w-10 sm:h-10">
                                <AvatarImage src={post.author.image ?? '/avatar.png'} />
                            </Avatar>
                        </Link>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-2 truncate">
                                    <Link
                                        href={`/profile/${post.author.name}`}
                                        className="font-semibold truncate"
                                    >
                                        {post.author.name}
                                    </Link>
                                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                        <Link href={`/profile/${post.author.name}`}>
                                            @{post.author.name}
                                        </Link>
                                        <span>•</span>
                                        <span>
                                            {formatDistanceToNow(new Date(post.createdAt), {
                                                addSuffix: true,
                                                locale: ru,
                                            })}
                                        </span>
                                    </div>
                                </div>

                                {session?.user?.id === post.author.id && (
                                    <DeleteAlertDialog
                                        isDeleting={isDeleting}
                                        onDelete={handleDeletePost}
                                    />
                                )}
                            </div>
                            <p className="mt-2 text-sm text-foreground wrap-break-word">
                                {post.content}
                            </p>
                        </div>
                    </div>
                    {/* POST IMAGE */}
                    {post.image && (
                        <div className="rounded-lg overflow-hidden">
                            <img
                                src={post.image}
                                alt="Изображение поста"
                                className="w-full h-auto object-cover"
                            />
                        </div>
                    )}
                    <div className="flex items-center pt-2 space-x-4">
                        {session?.user ? (
                            <Button
                                variant="ghost"
                                size="sm"
                                className={`text-muted-foreground gap-2 ${
                                    hasLiked
                                        ? 'text-red-500 hover:text-red-600'
                                        : 'hover:text-red-500'
                                }`}
                                onClick={handleLike}
                            >
                                {hasLiked ? (
                                    <HeartIcon className="size-5 fill-current" />
                                ) : (
                                    <HeartIcon className="size-5" />
                                )}
                                <span>{optimisticLikes}</span>
                            </Button>
                        ) : (
                            <Link
                                href="/login"
                                className={cn(
                                    buttonVariants({ variant: 'ghost', size: 'sm' }),
                                    'text-muted-foreground gap-2'
                                )}
                            >
                                <HeartIcon className="size-5" />
                                <span>{optimisticLikes}</span>
                            </Link>
                        )}

                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground gap-2 hover:text-blue-500"
                            onClick={() => setShowComments((prev) => !prev)}
                        >
                            <MessageCircleIcon
                                className={`size-5 ${
                                    showComments ? 'fill-blue-500 text-blue-500' : ''
                                }`}
                            />
                            <span>{post.comments.length}</span>
                        </Button>
                    </div>
                    {showComments && (
                        <div className="space-y-4 pt-4 border-t">
                            <div className="space-y-4">
                                {post.comments.map((comment) => (
                                    <div key={comment.id} className="flex space-x-3">
                                        <Avatar className="size-8 shrink-0">
                                            <AvatarImage
                                                src={comment.author.image ?? '/avatar.png'}
                                            />
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                                <span className="font-medium text-sm">
                                                    {comment.author.username}
                                                </span>
                                                <span className="text-sm text-muted-foreground">
                                                    @{comment.author.name}
                                                </span>
                                                <span className="text-sm text-muted-foreground">
                                                    ·
                                                </span>
                                                <span className="text-sm text-muted-foreground">
                                                    {formatDistanceToNow(
                                                        new Date(comment.createdAt),
                                                        {
                                                            addSuffix: true,
                                                            locale: ru,
                                                        }
                                                    )}
                                                </span>
                                            </div>
                                            <p className="text-sm wrap-break-word">
                                                {comment.content}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {session?.user ? (
                                <div className="flex space-x-3">
                                    <Avatar className="size-8 shrink-0">
                                        <AvatarImage src={session?.user?.image || '/avatar.png'} />
                                    </Avatar>
                                    <div className="flex-1">
                                        <Textarea
                                            placeholder="Write a comment..."
                                            value={newComment}
                                            onChange={(e) => setNewComment(e.target.value)}
                                            className="min-h-20 resize-none"
                                        />
                                        <div className="flex justify-end mt-2">
                                            <Button
                                                size="sm"
                                                onClick={handleAddComment}
                                                className="flex items-center gap-2"
                                                disabled={!newComment.trim() || isCommenting}
                                            >
                                                {isCommenting ? (
                                                    'Отправляем...'
                                                ) : (
                                                    <>
                                                        <SendIcon className="size-4" />
                                                        Отправить
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex justify-center p-4 border rounded-lg bg-muted/50">
                                    <Link
                                        href="/login"
                                        className={cn(
                                            buttonVariants({ variant: 'outline' }),
                                            'gap-2'
                                        )}
                                    >
                                        <LogInIcon className="size-4" />
                                        Войдите, чтобы оставить комментарий
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
