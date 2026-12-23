import { Link } from 'react-router-dom'

/**
 * Laptop Home, the band under the lane buttons (22 Dec 2026): four proof facts, each opening
 * its evidence. It replaced the tools strip there; the tools strip moved to Services (phones keep it on Home).
 * Numbers come from EVA_Evidence_Log and the v5 case study. "1 second": the planted break of
 * 10 Dec, run stopped 6:50:44 PM, alarm workflow started 6:50:45 PM.
 */
const PROOF = [
  { n: '~6,000', label: 'emails sorted by hand in four days', to: '/projects/founder-inbox' },
  { n: '81', label: 'client pages audited before handover', to: '/projects?lane=notion' },
  { n: '1 second', label: 'from stopped test run to alarm', to: '/projects/follow-up-keeper-v5' },
  { n: '3', label: 'written testimonials, two public on LinkedIn', to: '/testimonials' },
]

export default function HomeProof() {
  return (
    <ul className="hproofs" role="list" aria-label="Proof">
      {PROOF.map((p) => (
        <li key={p.n}>
          <Link to={p.to} className="hproofs__item">
            <span className="hproofs__n">{p.n}</span>
            <span className="hproofs__label">{p.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
