import { dictionary } from "@/content/dictionary";

export default function HomePage() {
  const { placeholder } = dictionary.mn;
  return (
    <main className="grid min-h-dvh place-content-center gap-3 p-6 text-center">
      <h1 className="font-display text-5xl">{placeholder.heading}</h1>
      <p>{placeholder.body}</p>
    </main>
  );
}
