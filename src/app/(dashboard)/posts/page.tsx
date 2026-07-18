import { createClient } from "@/lib/db/supabase-server";
import { PostsList } from "@/components/PostsList";

export default async function PostsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: posts } = await supabase
    .from("posts")
    .select("*")
    .eq("user_id", user!.id)
    .order("posted_at", { ascending: false })
    .limit(50);

  const { data: igAccount } = await supabase
    .from("social_accounts")
    .select("*")
    .eq("user_id", user!.id)
    .eq("platform", "instagram")
    .single();

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Your Posts</h1>
          <p className="text-gray-600 mt-1">
            {posts?.length || 0} posts from connected accounts
          </p>
        </div>
        {igAccount && <SyncButton />}
      </div>

      <PostsList posts={posts || []} />
    </div>
  );
}

function SyncButton() {
  return (
    <form action="/api/posts" method="POST">
      <button
        type="submit"
        className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition"
      >
        Refresh from Instagram
      </button>
    </form>
  );
}
