export default function JsonViewer({ label = 'JSON Response', data }) {
  return (
    <div className="code-box json-viewer">
      <div className="code-box__bar"><span>{label}</span></div>
      <pre><code>{JSON.stringify(data, null, 2)}</code></pre>
    </div>
  );
}
