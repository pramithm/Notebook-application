import TopBar from "@/components/TopBar";
import Notebook from "@/components/Notebook";

export default function NotebookPage() {
  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-6xl px-3 py-6">
        <Notebook />
      </main>
    </>
  );
}
