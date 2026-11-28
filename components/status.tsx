/**
 * Stated plainly, on purpose. A tool that audits incentive design only earns
 * trust by being equally strict with its own claims.
 */
const facts = [
  { k: "Version", v: "v0.6.0, published on PyPI" },
  { k: "Tests", v: "190 passing, Python 3.10–3.13" },
  { k: "Real users", v: "none yet" },
  {
    k: "Proven",
    v: "the reward model reproduces on-chain incentive across 17 mainnet subnets, median TVD 0.001; the signature conformance vectors match byte-for-byte",
  },
];

export function Status() {
  return (
    <section className="status-stage section-shell" id="status" aria-labelledby="status-title">
      <div className="status-head">
        <p className="eyebrow">Status</p>
        <h2 id="status-title">What is proven,<br /><span>and what is not.</span></h2>
      </div>

      <dl className="status-list">
        {facts.map((f) => (
          <div key={f.k}>
            <dt>{f.k}</dt>
            <dd>{f.v}</dd>
          </div>
        ))}
        <div className="status-unproven">
          <dt>Not proven</dt>
          <dd>that any subnet has been made safer by this</dd>
        </div>
      </dl>

      <p className="status-note">
        Everything here is a simulation around a verified core. The thesis — that a subnet
        owner who runs it will find a real defect before an attacker does — is untested.
        Saying so is cheaper than having a reader discover it.
      </p>
    </section>
  );
}
