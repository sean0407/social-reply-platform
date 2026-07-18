import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/db/supabase-server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/accounts" className="font-semibold text-lg">
            Social Reply
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/accounts" className="hover:text-gray-600">
              Accounts
            </Link>
            <Link href="/posts" className="hover:text-gray-600">
              Posts
            </Link>
            <Link href="/rules" className="hover:text-gray-600">
              Rules
            </Link>
            <span className="text-gray-500 text-xs">{user.email}</span>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-6xl mx-auto px-6 py-8 w-full">
        {children}
      </main>
    </div>
  );
}
