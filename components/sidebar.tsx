import { auth } from '@/auth';
import { UnAuthenticatedSidebar } from './un-authenticated-sidebar';
import { getUserById } from '@/actions/user/user.action';
import { Card, CardContent } from './ui/card';
import Link from 'next/link';
import { Separator } from './ui/separator';
import { LinkIcon, MapPinIcon } from 'lucide-react';
import { Avatar, AvatarImage } from './ui/avatar';

export async function Sidebar() {
    const session = await auth();
    if (!session?.user?.id) {
        return <UnAuthenticatedSidebar />;
    }

    const user = await getUserById(session.user.id);
    if (!user) return null;

    return (
        <div className="sticky top-20">
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col items-center text-center">
                        <Link
                            href={`/profile/${user.name}`}
                            className="flex flex-col items-center justify-center"
                        >
                            <Avatar className="w-20 h-20 border-2 ">
                                <AvatarImage src={user.image || '/avatar.png'} />
                            </Avatar>

                            <div className="mt-4 space-y-1">
                                <h3 className="font-semibold">{user.name}</h3>
                                <p className="text-sm text-muted-foreground">{user.username}</p>
                            </div>
                        </Link>

                        {user.bio && (
                            <p className="mt-3 text-sm text-muted-foreground">{user.bio}</p>
                        )}

                        <div className="w-full">
                            <Separator className="my-4" />
                            <div className="flex justify-center">
                                <div className="mx-auto">
                                    <p className="font-medium">{user._count.following}</p>
                                    <p className="text-xs text-muted-foreground">Подписки</p>
                                </div>
                                <Separator orientation="vertical" />
                                <div className="mx-auto">
                                    <p className="font-medium">{user._count.followers}</p>
                                    <p className="text-xs text-muted-foreground">Подписчики</p>
                                </div>
                            </div>
                            <Separator className="my-4" />
                        </div>

                        <div className="w-full space-y-2 text-sm">
                            <div className="flex items-center text-muted-foreground">
                                <MapPinIcon className="w-4 h-4 mr-2" />
                                {user.location || 'Не указано'}
                            </div>
                            <div className="flex items-center text-muted-foreground">
                                <LinkIcon className="w-4 h-4 mr-2 shrink-0" />
                                {user.website ? (
                                    <a
                                        href={`${user.website}`}
                                        className="hover:underline truncate"
                                        target="_blank"
                                    >
                                        {user.website}
                                    </a>
                                ) : (
                                    'Не указано'
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
