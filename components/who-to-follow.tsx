import { getRandomUsers } from '@/actions/user/user.action';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import Link from 'next/link';
import { Avatar, AvatarImage } from './ui/avatar';
import { FollowButton } from './follow-button';

export async function WhoToFollow() {
    const users = await getRandomUsers();

    if (users.length === 0) return null;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Рекомендации</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {users.map((user) => (
                        <div key={user.id} className="flex gap-2 items-center justify-between ">
                            <div className="flex items-center gap-2">
                                <Link href={`/profile/${user.name}`}>
                                    <Avatar>
                                        <AvatarImage src={user.image ?? '/avatar.png'} />
                                    </Avatar>
                                </Link>
                                <div className="text-xs">
                                    <Link
                                        href={`/profile/${user.name}`}
                                        className="font-medium cursor-pointer"
                                    >
                                        {user.username}
                                    </Link>
                                    <p className="text-muted-foreground">@{user.name}</p>
                                    <p className="text-muted-foreground">
                                        {user._count.followers} подписчиков
                                    </p>
                                </div>
                            </div>
                            <FollowButton userId={user.id} />
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
