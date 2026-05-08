import './App.css';

const BOTERKOEK_URL = 'https://deboterkoekbroers.nl';

export function App() {
  return (
    <div className="page">
      <header className="page__header">
        <span className="wordmark">Bakkerij Randwijck</span>
      </header>

      <main className="page__main">
        <article className="card">
          <p className="eyebrow">Een bericht van Symen &amp; Olle</p>

          <h1 className="title">
            Bakkerij Randwijck heeft <em>haar deuren gesloten</em>
          </h1>

          <p className="lead">
            Na vele mooie jaren ambachtelijk bakken op de Kastelenstraat in
            Amsterdam, zwaaien we af. We willen al onze klanten — buurtgenoten,
            vaste gasten en iedereen die ons vond via de bezorging — van harte
            bedanken voor het vertrouwen en de gezelligheid door de jaren heen.
          </p>

          <hr className="divider" aria-hidden="true" />

          <h2 className="subtitle">We blijven bakken. Alleen anders.</h2>

          <p className="body">
            Onder de naam <strong>De Boterkoekbroers</strong> maken we nu iedere
            dag verse, ambachtelijke boterkoek. In smaken als naturel,
            stroopwafel, Lotus en Oreo — door heel Nederland bezorgd via de
            brievenbus.
          </p>

          <a className="cta" href={BOTERKOEK_URL} rel="noopener">
            <span>Bestel verse boterkoek</span>
            <span className="cta__arrow" aria-hidden="true">→</span>
          </a>

          <p className="hint">
            Of bezoek <a href={BOTERKOEK_URL}>deboterkoekbroers.nl</a>
          </p>
        </article>
      </main>

      <footer className="page__footer">
        <p>
          Met dank, <span className="signature">Symen &amp; Olle</span>
        </p>
        <p className="footer__sub">Bakkerij Randwijck • Amsterdam</p>
      </footer>
    </div>
  );
}
