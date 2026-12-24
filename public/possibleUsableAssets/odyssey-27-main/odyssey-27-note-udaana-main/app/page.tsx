import NoteUdaana from '@/components/NoteUdaana';

// The element on the three kinds of section the Odyssey site uses: cream, pink and maroon,
// each with a gaddi of a different note.
export default function Home() {
  return (
    <main className="panels">
      <section className="panel cream">
        <NoteUdaana size="min(320px, 88%)" denomination={500} />
        <p className="hint">click to flick one note, hold to udaao the whole gaddi</p>
      </section>
      <section className="panel pink">
        <NoteUdaana size="min(320px, 88%)" denomination={100} />
        <p className="hint">₹100 on pink</p>
      </section>
      <section className="panel maroon">
        <NoteUdaana size="min(320px, 88%)" denomination={200} onDark />
        <p className="hint">₹200 on maroon, with onDark</p>
      </section>
    </main>
  );
}
