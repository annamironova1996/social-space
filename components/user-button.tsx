import { Session } from 'next-auth';
import { LogoutButton } from './logout-button';
import { Button } from './ui/button';
import {
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenu,
} from './ui/dropdown-menu';
import { getUserById } from '@/actions/user/user.action';

export default async function UserButton({ user }: { user: Session['user'] }) {
    if (!user) return null;

    const userId = await getUserById(user.id as string);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button className="rounded-full w-8 h-8 p-0">
                    <img
                        src={userId?.image ?? '/avatar.png'}
                        alt={userId?.username ?? 'изображение'}
                        className="w-8 h-8 rounded-full"
                    />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuGroup>
                    <DropdownMenuItem>
                        <LogoutButton />
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
