// /privacy: a plain privacy note for Meta's app review and for anyone who messages Saathi once a messaging channel is connected.
// B10: WhatsApp is the next channel, not live, so the page speaks of "a messaging channel" and opens with the site's own line.
// Plain words, no legal boilerplate; contact is the GitHub repo, never a personal email (founder, 30 Nov 2026).
import { Link } from '../lib/router'
import { Mark } from '../components/bits'
import { CHAPTERS } from '../lib/story'
import './privacy.css'

const REPO = 'https://github.com/Zugzwang-world/indore-saathi'

export default function PrivacyPage() {
  return (
    <main className="privacy">
      <header>
        <Mark size={44} />
        <h1>Privacy</h1>
        <p className="lede">{CHAPTERS[0].line}</p>
      </header>

      <section>
        <h2>A hackathon prototype</h2>
        <p>
          Saathi is a prototype built for the Build 2036 hackathon at the TiE Global Summit 2026 in Indore. It is not a
          government service. Most of what the map and the officials' screens show is simulated data made for the demo.
        </p>
      </section>

      <section>
        <h2>What Saathi stores when you send a report</h2>
        <ul>
          <li><strong>The report text</strong>: what you wrote, or what Saathi understood from it.</li>
          <li><strong>The voice transcript</strong>: when you send a voice note, the text of what you said.</li>
          <li><strong>The place</strong>: the spot in Indore the report is about, so it can go on the map.</li>
          <li>
            <strong>An anonymous id per phone number</strong>: when a messaging channel is connected, your number is turned
            into a short code that cannot be turned back into the number. Saathi uses it to keep your conversation together
            and to tell you when your report is fixed. Your number itself is not shown on the map or to officials.
          </li>
          <li>
            <strong>Photos</strong>: a photo you send is seen by officials only. It appears on that issue's public page only
            when an AI check clears it: the photo shows the problem you reported, and no person and no readable number plate.
            Photos never go on the map itself.
          </li>
        </ul>
      </section>

      <section>
        <h2>What Saathi does not do</h2>
        <p>
          It does not sell or share your data with advertisers, it does not ask for your name, and on a messaging channel it
          does not message you unless you wrote to it first.
        </p>
      </section>

      <section>
        <h2>Questions, or removing your data</h2>
        <p>
          Open an issue on the project's GitHub repository:{' '}
          <a className="link" href={REPO} target="_blank" rel="noreferrer">github.com/Zugzwang-world/indore-saathi</a>.
        </p>
      </section>

      <footer>
        <Link className="link" href="/">← Back to Indore Saathi</Link>
        <span className="updated">Last updated 30 November 2026</span>
      </footer>
    </main>
  )
}
