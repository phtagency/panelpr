import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { getAdminSession } from "@/lib/admin/session";
import { hasMongoConfiguration } from "@/lib/mongodb";
import { listUsers } from "@/lib/users/mongodb";
import UsersTable from "./UsersTable";
import { isoDaysAgo } from "@/lib/format";

export const metadata = { title: "Users" };

function UsersFallback() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-7 w-40" />
      </div>
      <Skeleton className="h-11 w-full rounded-control" />
      <Skeleton className="h-72 w-full rounded-card" />
    </div>
  );
}

async function UsersData() {
  const { user } = await getAdminSession();
  if (!user) return null;

  if (user.role !== "admin") {
    return (
      <Card className="max-w-xl text-center">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-warning/30 bg-warning-bg text-warning">
          <ShieldCheck size={20} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-xl font-bold">Administrator access required</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Only administrators can review accounts or change roles.
        </p>
      </Card>
    );
  }

  const initial = hasMongoConfiguration()
    ? await listUsers(50, null)
    : { users: [], hasMore: false, nextCursor: null };

  return (
    <UsersTable
      initialUsers={initial.users}
      initialHasMore={initial.hasMore}
      initialNextCursor={initial.nextCursor}
      currentUid={user.uid}
      pendingWindowStart={isoDaysAgo(14)}
    />
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<UsersFallback />}>
      <UsersData />
    </Suspense>
  );
}
