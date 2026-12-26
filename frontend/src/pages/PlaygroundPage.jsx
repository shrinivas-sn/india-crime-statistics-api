import { useEffect, useState } from 'react';
import CodeSnippet from '../components/CodeSnippet';
import CustomSelect from '../components/CustomSelect';
import JsonViewer from '../components/JsonViewer';
import StatusBadge from '../components/StatusBadge';
import { DEFAULT_SITE_URL } from '../content/site';

export default function PlaygroundPage({ origin }) {
  const [endpoint, setEndpoint] = useState('states');
  const [state, setState] = useState('');
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [displayBase, setDisplayBase] = useState(origin || DEFAULT_SITE_URL);

  useEffect(() => {
    if (!origin && typeof window !== 'undefined') setDisplayBase(window.location.origin);
  }, [origin]);

  const qs = state.trim() ? `?state=${encodeURIComponent(state.trim())}` : '';
  const path = endpoint === 'states' ? '/v1/states' : endpoint === 'meta' ? '/v1/meta' : `/v1/${endpoint}${qs}`;

  async function runRequest(e) {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(path);
      setStatus(res.status);
      setResult(await res.json());
    } catch (err) {
      setStatus(0);
      setResult({ error: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wrap section">
      <h1>Playground</h1>
      <p className="lede">Query checked NCRB tables and inspect row-level provenance.</p>
      <form className="playground-form" onSubmit={runRequest}>
        <CustomSelect
          id="endpoint-select"
          label="Endpoint"
          value={endpoint}
          onChange={setEndpoint}
          options={[
            { value: 'states', label: 'GET /v1/states' },
            { value: 'cybercrime', label: 'GET /v1/cybercrime' },
            { value: 'missing-persons', label: 'GET /v1/missing-persons' },
            { value: 'meta', label: 'GET /v1/meta' },
          ]}
        />
        {(endpoint === 'cybercrime' || endpoint === 'missing-persons') && (
          <label className="field" htmlFor="state-input">
            <span>State (optional)</span>
            <input id="state-input" type="text" value={state} onChange={(e) => setState(e.target.value)} placeholder="Andhra Pradesh" />
          </label>
        )}
        <button type="submit" className="button" disabled={loading}>{loading ? 'Loading...' : 'Send request'}</button>
      </form>
      <CodeSnippet label="curl" text={`curl -s "${displayBase}${path}"`} />
      {result && (
        <section className="section--tight">
          <div style={{ marginBottom: '0.5rem' }}><StatusBadge tone={status >= 200 && status < 300 ? 'ok' : 'warn'}>HTTP {status}</StatusBadge></div>
          <JsonViewer label="Response body" data={result} />
        </section>
      )}
    </div>
  );
}
