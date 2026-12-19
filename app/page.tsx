import Link from "next/link";
import TopBar from "@/components/TopBar";
import LogoutButton from "@/components/LogoutButton";

export default function Home() {
  return (
    <>
      <TopBar />
      <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-16 text-center">
        <h1 className="font-hand text-5xl font-bold">Hey Pramith 👋</h1>
        <p className="mt-2 text-stone-500 dark:text-stone-400">What are we doing today?</p>

        <div className="mt-12 grid w-full gap-6 sm:grid-cols-2">
          <Link href="/ideas"
            className="group rounded-3xl bg-amber-300 p-10 shadow-md transition hover:-translate-y-1 hover:shadow-xl dark:bg-amber-500/90 dark:text-stone-900">
            <div className="text-6xl transition group-hover:scale-110">💡</div>
            <div className="mt-4 font-hand text-4xl font-bold">Ideas</div>
            <div className="mt-1 text-sm opacity-75">Jot it down before it's gone</div>
          </Link>
          <Link href="/notebook"
            className="group rounded-3xl bg-sky-300 p-10 shadow-md transition hover:-translate-y-1 hover:shadow-xl dark:bg-sky-500/90 dark:text-stone-900">
            <div className="text-6xl transition group-hover:scale-110">📓</div>
            <div className="mt-4 font-hand text-4xl font-bold">Notebook</div>
            <div className="mt-1 text-sm opacity-75">Your pages, your topics</div>
          </Link>
        </div>

        <div className="mt-16"><LogoutButton /></div>
      </main>
    </>
  );
}
