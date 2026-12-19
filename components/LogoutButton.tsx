"use client";
export default function LogoutButton() {
  return (
    <button
      onClick={async () => { await fetch("/api/logout", { method: "POST" }); location.href = "/login"; }}
      className="text-sm text-stone-400 underline-offset-4 hover:underline"
    >
      Sign out
    </button>
  );
}
