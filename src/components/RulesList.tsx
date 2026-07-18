"use client";

interface Rule {
  id: string;
  name: string;
  trigger_type: "keyword" | "faq" | "ai" | "hybrid";
  trigger_keywords: string[] | null;
  reply_template: string | null;
  use_ai: boolean;
  enabled: boolean;
  created_at: string;
}

const triggerIcons = {
  keyword: "🔑",
  faq: "❓",
  ai: "🤖",
  hybrid: "🔀",
};

const triggerLabels = {
  keyword: "Keyword",
  faq: "FAQ",
  ai: "AI Generated",
  hybrid: "Hybrid",
};

export function RulesList({ rules }: { rules: Rule[] }) {
  if (rules.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-gray-300 rounded-lg">
        <p className="text-gray-500">No rules yet.</p>
        <p className="text-sm text-gray-400 mt-1">
          Create a rule to start auto-replying.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {rules.map((rule) => (
        <div
          key={rule.id}
          className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 flex items-start justify-between"
        >
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{triggerIcons[rule.trigger_type]}</span>
              <h3 className="font-semibold">{rule.name}</h3>
              <span
                className={`px-2 py-0.5 text-xs rounded-full ${
                  rule.enabled
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {rule.enabled ? "Active" : "Disabled"}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-2">
              Type: {triggerLabels[rule.trigger_type]}
              {rule.use_ai && " + AI"}
            </p>
            {rule.trigger_keywords && rule.trigger_keywords.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {rule.trigger_keywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            )}
            {rule.reply_template && (
              <p className="text-sm text-gray-700 bg-gray-50 dark:bg-gray-900 p-2 rounded">
                {rule.reply_template}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
