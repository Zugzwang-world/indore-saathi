// The static architecture card: channels, one assistant core (AI steps beside code steps), the store, what reads it, and
// (B9) the City Ops agents and the learning model.
export function Architecture() {
  return (
    <figure className="arch" aria-label="How Indore Saathi is built">
      <div className="arch-row arch-channels">
        <div className="arch-box">
          <b>Saathi chat</b>
          <span>Voice or text, in the browser or on a phone</span>
        </div>
        <div className="arch-box" style={{ borderStyle: 'dashed', background: 'transparent' }}>
          <b>Messaging channels (next)</b>
          <span>Thin adapters on the same core. Not live yet.</span>
        </div>
      </div>
      <div className="arch-join" aria-hidden="true" />
      <div className="arch-core">
        <div className="arch-core-head">
          <b>One assistant core</b>
          <span>Every turn, from any channel, runs the same steps and keeps a trace of each one</span>
        </div>
        <div className="arch-split">
          <section className="arch-col ai">
            <h4>AI steps</h4>
            <ul>
              <li><b>Transcribe</b><code>scribe_v3</code></li>
              <li><b>Sort, place words, summary</b><code>claude-sonnet-5-5</code><em>effort medium</em></li>
              <li><b>Reply wording</b><code>claude-sonnet-5-5</code><em>effort low</em></li>
              <li><b>Spoken reply</b><code>eleven_v4_turbo</code></li>
            </ul>
          </section>
          <section className="arch-col code">
            <h4>Code steps</h4>
            <ul>
              <li><b>Scrub</b><span>phone numbers and personal details out</span></li>
              <li><b>Place</b><span>our Indore list, then the shared pin, then a geocoder</span></li>
              <li><b>Merge</b><span>same kind, within the distance and the time window</span></li>
              <li><b>Counts</b><span>every number the memory shows</span></li>
            </ul>
          </section>
        </div>
      </div>
      <div className="arch-join" aria-hidden="true" />
      <div className="arch-store">
        <b>The store</b>
        <span>One table of anonymous reports and pins; the key stays on the server, browsers read it through /api</span>
      </div>
      <div className="arch-join" aria-hidden="true" />
      <div className="arch-row arch-out">
        <div className="arch-box"><b>Live city map</b><span>Merged pins, shared by everyone</span></div>
        <div className="arch-box"><b>Officials’ dashboard</b><span>Assign, close, tell the reporters</span></div>
        <div className="arch-box"><b>The city’s memory</b><span>Replay the last event, plan the next</span></div>
      </div>
      <div className="arch-join" aria-hidden="true" />
      <div className="arch-row arch-channels">
        <div className="arch-box"><b>City Ops agents</b><span>The chief and 8 department agents, with simulated crews</span></div>
        <div className="arch-box"><b>The learning model</b><span>Gradient-boosted trees per agent, trained on simulated history, run live on every report and fix</span></div>
      </div>
    </figure>
  )
}
