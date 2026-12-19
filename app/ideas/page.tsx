import TopBar from "@/components/TopBar";
import IdeasBoard from "@/components/IdeasBoard";

export default function IdeasPage() {
  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="font-hand text-5xl font-bold">💡 Ideas</h1>
        <IdeasBoard />
      </main>
    </>
  );
}
