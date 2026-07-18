import { createClient } from "@/lib/db/supabase-server";
import { InstagramConnectButton } from "@/components/InstagramConnectButton";

export default async function AccountsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: accounts } = await supabase
    .from("social_accounts")
    .select("*")
    .eq("user_id", user!.id);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Connected Accounts</h1>
      <p className="text-gray-600 mb-8">
        Connect your social media accounts to start auto-replying.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PlatformCard
          name="Instagram"
          icon="📷"
          description="Replies to comments on your posts and reels"
          connected={accounts?.some((a) => a.platform === "instagram")}
        >
          <InstagramConnectButton connected={accounts?.some((a) => a.platform === "instagram") || false} />
        </PlatformCard>

        <PlatformCard
          name="Facebook"
          icon="👤"
          description="Replies to comments on your Facebook page posts"
          connected={false}
        >
          <button
            disabled
            className="px-4 py-2 bg-gray-200 text-gray-500 rounded-lg cursor-not-allowed"
          >
            Coming in Phase 3
          </button>
        </PlatformCard>

        <PlatformCard
          name="TikTok"
          icon="🎵"
          description="Replies to comments on your TikTok videos"
          connected={false}
        >
          <button
            disabled
            className="px-4 py-2 bg-gray-200 text-gray-500 rounded-lg cursor-not-allowed"
          >
            Coming in Phase 3
          </button>
        </PlatformCard>

        <PlatformCard
          name="X / Twitter"
          icon="🐦"
          description="Replies to mentions and replies on your posts"
          connected={false}
        >
          <button
            disabled
            className="px-4 py-2 bg-gray-200 text-gray-500 rounded-lg cursor-not-allowed"
          >
            Coming in Phase 5
          </button>
        </PlatformCard>
      </div>
    </div>
  );
}

function PlatformCard({
  name,
  icon,
  description,
  connected,
  children,
}: {
  name: string;
  icon: string;
  description: string;
  connected: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <span className="text-2xl">{icon}</span>
            {name}
          </h3>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>
        {connected && (
          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
            Connected
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
