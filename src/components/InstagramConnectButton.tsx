"use client";

import { useState } from "react";

export function InstagramConnectButton({ connected }: { connected: boolean }) {
  const [loading, setLoading] = useState(false);

  async function handleConnect() {
    setLoading(true);
    // Redirect to our backend route that builds the Meta OAuth URL
    window.location.href = "/api/auth/instagram/connect";
  }

  async function handleDisconnect() {
    if (!confirm("Disconnect Instagram? Auto-replies will stop.")) return;
    setLoading(true);
    const res = await fetch("/api/auth/instagram/disconnect", {
      method: "POST",
    });
    if (res.ok) window.location.reload();
    setLoading(false);
  }

  if (connected) {
    return (
      <button
        onClick={handleDisconnect}
        disabled={loading}
        className="px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
      >
        {loading ? "Disconnecting..." : "Disconnect"}
      </button>
    );
  }

  return (
    <button
      onClick={handleConnect}
      disabled={loading}
      className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50"
    >
      {loading ? "Connecting..." : "Connect Instagram"}
    </button>
  );
}
