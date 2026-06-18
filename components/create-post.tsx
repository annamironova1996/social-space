'use client';

import { useState } from 'react';
import { ImageUpload } from './image-upload';
import { Avatar, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Textarea } from './ui/textarea';
import { useSession } from 'next-auth/react';
import { ImageIcon, Loader2Icon, SendIcon } from 'lucide-react';
import { createPost } from '@/actions/post/post.action';
import toast from 'react-hot-toast';

export function CreatePost() {
    const { data: session } = useSession();
    const user = session?.user;

    const [imageUrl, setImageUrl] = useState('');
    const [content, setContent] = useState('');

    const [showImageUpload, setShowImageUpload] = useState(false);
    const [isPosting, setIsPosting] = useState(false);

    const handleSubmit = async () => {
        if (!content.trim() && !imageUrl) return;

        setIsPosting(true);
        try {
            const result = await createPost(content, imageUrl);

            if (result.success) {
                setContent('');
                setImageUrl('');
                setShowImageUpload(false);
            }

            toast.success('Пост опубликован!');
        } catch (error) {
            console.error('Не удалось создать пост:', error);
            toast.error('Не удалось создать пост');
        } finally {
            setIsPosting(false);
        }
    };

    return (
        <Card className="mb-6">
            <CardContent className="pt-6">
                <div className="space-y-4">
                    <div className="flex space-x-4">
                        <Avatar className="w-10 h-10">
                            <AvatarImage src={user?.image || '/avatar.png'} />
                        </Avatar>
                        <Textarea
                            placeholder="Что у вас нового?"
                            className="min-h-25 resize-none border-none focus-visible:ring-0 p-3 text-base"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            disabled={isPosting}
                        />
                    </div>

                    {(showImageUpload || imageUrl) && (
                        <div className="border rounded-lg p-4">
                            <ImageUpload
                                endpoint="postImage"
                                value={imageUrl}
                                onChange={(url) => {
                                    setImageUrl(url);
                                    if (!url) setShowImageUpload(false);
                                }}
                            />
                        </div>
                    )}

                    <div className="flex items-center justify-between border-t pt-4">
                        <div className="flex space-x-2">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-muted-foreground hover:text-primary"
                                onClick={() => setShowImageUpload(!showImageUpload)}
                                disabled={isPosting}
                            >
                                <ImageIcon className="size-4 mr-2" />
                                Изображение
                            </Button>
                        </div>
                        <Button
                            className="flex items-center"
                            onClick={handleSubmit}
                            disabled={(!content.trim() && !imageUrl) || isPosting}
                        >
                            {isPosting ? (
                                <>
                                    <Loader2Icon className="size-4 mr-2 animate-spin" />
                                    Отправляем...
                                </>
                            ) : (
                                <>
                                    <SendIcon className="size-4 mr-2" />
                                    Отправить
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
