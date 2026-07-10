export function Footer() {
  return (
    <footer className="mt-24 border-t border-indigo-100 bg-indigo-900 text-indigo-100">
      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="font-display text-lg font-bold text-white">LokSaarthi</div>
            <p className="mt-2 text-sm text-indigo-200">AI that listens, predicts, and helps cities act.</p>
          </div>
          <div>
            <div className="text-sm font-semibold text-white">Platform</div>
            <ul className="mt-2 space-y-1 text-sm text-indigo-200">
              <li>NagarVaani grievance pipeline</li>
              <li>AquaSentinel groundwater intelligence</li>
              <li>Research hub &amp; open datasets</li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold text-white">Data &amp; privacy</div>
            <p className="mt-2 text-sm text-indigo-200">
              This demo runs entirely on seeded, synthetic data. No real citizen PII is collected or stored.
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold text-white">Status</div>
            <p className="mt-2 text-sm text-indigo-200">Local development build · v1.0.0</p>
          </div>
        </div>
        <div className="mt-8 border-t border-indigo-800 pt-6 text-xs text-indigo-300">
          © {new Date().getFullYear()} LokSaarthi Civic AI Platform. Released under the MIT License.
        </div>
      </div>
    </footer>
  );
}
