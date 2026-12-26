import StatusBadge from '../components/StatusBadge';
import snapshot from '../generated/snapshot.json';
export default function StatusPage() {
  return (
    <div className="wrap section">
      <h1>Status &amp; Table Inventory</h1>
      <p className="lede">Checked NCRB tables configured for this API.</p>
      <div className="table-wrap" style={{ marginTop: '1.25rem' }}>
        <table>
          <thead><tr><th>Family</th><th>Resource ID</th><th>Status</th></tr></thead>
          <tbody>
            {snapshot.tables.map((t) => (
              <tr key={t.family}>
                <td><code>{t.family}</code></td>
                <td><code>{t.resource_id}</code></td>
                <td><StatusBadge tone={t.ingested ? 'ok' : 'warn'}>{t.ingested ? 'loaded' : 'awaiting_api_key'}</StatusBadge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
