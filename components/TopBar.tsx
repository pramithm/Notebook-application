"use client";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import SearchBox from "./SearchBox";

export default function TopBar({ title }: { title?: string }) {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-stone-100/85 backdrop-blur dark:border-stone-800 dark:bg-stone-900/85">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href="/" className="font-hand text-2xl font-bold text-amber-600 dark:text-amber-400 shrink-0">
          ✏️ {title ?? "Pramith's Space"}
        </Link>
        <div className="flex-1" />
        <SearchBox />
        <ThemeToggle />
      </div>
    </header>
  );
}
