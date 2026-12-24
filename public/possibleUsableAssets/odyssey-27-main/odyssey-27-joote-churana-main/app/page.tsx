import JooteChurana from '@/components/JooteChurana';

// The element on the three kinds of section the Odyssey site uses: cream, pink and maroon.
export default function Home() {
  return (
    <main className="panels">
      <section className="panel cream">
        <JooteChurana size="min(320px, 85%)" />
        <p className="hint">click to steal the shoes, click again to pay the shagun</p>
      </section>
      <section className="panel pink">
        <JooteChurana size="min(320px, 85%)" />
        <p className="hint">on pink</p>
      </section>
      <section className="panel maroon">
        <JooteChurana size="min(320px, 85%)" onDark />
        <p className="hint">on maroon, with onDark</p>
      </section>
    </main>
  );
}
