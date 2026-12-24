import WeddingDhol from '@/components/WeddingDhol';

// The dhol on the three kinds of section the Odyssey site uses: cream, pink and maroon.
export default function Home() {
  return (
    <main className="panels">
      <section className="panel cream">
        <WeddingDhol size="min(280px, 80%)" />
        <p className="hint">on cream</p>
      </section>
      <section className="panel pink">
        <WeddingDhol size="min(280px, 80%)" />
        <p className="hint">on pink</p>
      </section>
      <section className="panel maroon">
        <WeddingDhol size="min(280px, 80%)" onDark />
        <p className="hint">on maroon, with onDark</p>
      </section>
    </main>
  );
}
