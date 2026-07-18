import { createClient } from "@/lib/db/supabase-server";
import { RulesList } from "@/components/RulesList";

export default async function RulesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: rules } = await supabase
    .from("rules")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Auto-Reply Rules</h1>
          <p className="text-gray-600 mt-1">
            {rules?.length || 0} active rules
          </p>
        </div>
        <a
          href="/rules/new"
          className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition"
        >
          + New Rule
        </a>
      </div>

      <RulesList rules={rules || []} />
    </div>
  );
}
