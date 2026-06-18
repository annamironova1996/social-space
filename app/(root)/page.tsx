import { getPosts } from '@/actions/post/post.action';
import { auth } from '@/auth';
import { CreatePost } from '@/components/create-post';
import { PostCard } from '@/components/post-card';
import { WhoToFollow } from '@/components/who-to-follow';

export default async function MainPage() {
    const session = await auth();

    const userId = session?.user?.id;

    const posts = await getPosts();

    return (
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
            <div className="lg:col-span-6">
                {session ? <CreatePost /> : null}

                <div className="space-y-6">
                    {posts.map((post) => (
                        <PostCard key={post.id} post={post} userId={userId} />
                    ))}
                </div>
            </div>

            <div className="hidden lg:block lg:col-span-4 sticky top-20">
                <WhoToFollow />
            </div>
        </div>
    );
}
