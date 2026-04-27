import { useMessages } from './localization/useMessages';

export default function App() {
  const { language, messages } = useMessages();

  return (
    <main className="app-shell" lang={language}>
      <section className="hero" aria-labelledby="app-title">
        <p className="eyebrow">{messages.app.eyebrow}</p>
        <h1 id="app-title">{messages.app.title}</h1>
        <p className="intro">{messages.app.intro}</p>
      </section>
    </main>
  );
}
