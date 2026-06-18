import type { Metadata } from 'next';
import {
    getProfileByName,
    getUserLikedPosts,
    getUserPosts,
    isFollowing,
} from '@/actions/profile/profile.action';
import { notFound } from 'next/navigation';
import { ProfilePageClient } from '@/components/profile-page-client';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ name: string }>;
}): Promise<Metadata> {
    const { name } = await params;
    const user = await getProfileByName(name);

    if (!user) return {};

    return {
        title: `Профиль | ${user.username}`,
    };
}

export default async function ProfileNamePage({ params }: { params: Promise<{ name: string }> }) {
    const { name } = await params;
    const user = await getProfileByName(name);

    if (!user) notFound();

    const [posts, likedPosts, isCurrentUserFollowing] = await Promise.all([
        getUserPosts(user.id),
        getUserLikedPosts(user.id),
        isFollowing(user.id),
    ]);

    return (
        <ProfilePageClient
            user={user}
            posts={posts}
            likedPosts={likedPosts}
            isFollowing={isCurrentUserFollowing}
        />
    );
}
