import CodeSnippet from '../components/CodeSnippet';
import { API_ENDPOINTS } from '../content/apiReference';
import { DEFAULT_SITE_URL, NOTE } from '../content/site';

export default function DocsPage({ origin }) {
  const base = origin || DEFAULT_SITE_URL;
  return (
    <div className="wrap section measure">
      <h1>API Documentation</h1>
      <p className="lede">Keyless JSON REST API with CORS <code>*</code> and 100 requests per 15 minutes per IP address on each server instance.</p>
      <p className="notice">{NOTE}</p>
      <section className="section">
        <h2>Base URL</h2>
        <CodeSnippet label="Base URL" text={base} />
      </section>
      <section className="section">
        <h2>Endpoints</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Route</th><th>Description</th></tr></thead>
            <tbody>
              {API_ENDPOINTS.map((ep) => (
                <tr key={ep.path}>
                  <td><code>{ep.method} {ep.path}</code></td>
                  <td>{ep.summary}<div className="muted" style={{ fontSize: '0.84rem', marginTop: '0.2rem' }}>{ep.query}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
