"use client";

import { useState } from "react";

interface Post {
  id: string;
  platform: string;
  platform_post_id: string;
  caption: string | null;
  media_url: string;
  permalink: string;
  posted_at: string;
  likes: number;
  comments_count: number;
}

export function PostsList({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-gray-300 rounded-lg">
        <p className="text-gray-500">No posts yet.</p>
        <p className="text-sm text-gray-400 mt-1">
          Connect Instagram and click Refresh to load your posts.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}

function PostCard({ post }: { post: Post }) {
  const [showFullCaption, setShowFullCaption] = useState(false);
  const caption = post.caption || "";
  const truncated = caption.length > 100 ? caption.slice(0, 100) + "..." : caption;

  return (
    <a
      href={post.permalink}
      target="_blank"
      rel="noopener noreferrer"
      className="block border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden hover:border-gray-400 transition"
    >
      <div className="aspect-square bg-gray-100 dark:bg-gray-900 relative">
        <img
          src={post.media_url}
          alt={caption || "Instagram post"}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 text-white text-xs rounded">
          {post.platform}
        </div>
      </div>
      <div className="p-4">
        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2 min-h-[2.5em]">
          {showFullCaption ? caption : truncated}
          {caption.length > 100 && (
            <button
              onClick={(e) => {
                e.preventDefault();
                setShowFullCaption(!showFullCaption);
              }}
              className="ml-1 text-blue-600 text-xs hover:underline"
            >
              {showFullCaption ? "less" : "more"}
            </button>
          )}
        </p>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>❤️ {post.likes}</span>
          <span>💬 {post.comments_count}</span>
          <span>{new Date(post.posted_at).toLocaleDateString()}</span>
        </div>
      </div>
    </a>
  );
}
