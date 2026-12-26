import { Link } from 'react-router-dom';
import CodeSnippet from '../components/CodeSnippet';
import snapshot from '../generated/snapshot.json';
import { DEFAULT_SITE_URL, NOTE } from '../content/site';

export default function HomePage({ origin }) {
  const base = origin || DEFAULT_SITE_URL;
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <span className="hero-kicker">KEYLESS REST API · CORS * · GODL</span>
          <h1>Official NCRB crime tables, traceable by row</h1>
          <p className="lede">
            Query checked National Crime Records Bureau tables published on data.gov.in. Every record preserves its exact resource ID, source URL, and original state label.
          </p>
          <div className="hero-actions">
            <Link to="/playground" className="button">Try the playground</Link>
            <Link to="/docs" className="button button--secondary">Read API docs</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Checked table families ({snapshot.families_count})</h2>
          <div className="card-grid">
            <div className="card">
              <h3>Cybercrime motives (2023)</h3>
              <p className="muted">State/UT-wise cybercrime cases classified by motive from resource <code>2565c1b6...</code>.</p>
            </div>
            <div className="card">
              <h3>Missing and traced women (2020–2023)</h3>
              <p className="muted">State/UT-wise counts from resource <code>416c7682...</code>.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="wrap measure">
          <h2>Quick start</h2>
          <CodeSnippet label="curl" text={`curl -s "${base}/v1/states"`} />
          <p className="notice">{NOTE}</p>
        </div>
      </section>
    </>
  );
}
