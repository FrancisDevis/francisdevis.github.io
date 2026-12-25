import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from '@/components/slab'

/**
 * QuietLeadCost - the owner's own numbers, in the AI automation lane (25 Dec 2026).
 * Why: buyers pay for money and hours saved, and no page said what a missed follow-up costs
 * (Kuys RJ's portfolio review). Every number is the visitor's. The starting ones are an example
 * and say so. It never claims what a client of his saved: there is no such number yet.
 */
type Field = { id: 'quiet' | 'win' | 'sale'; label: string; min: number; max: number; step: number; cap: number; money?: boolean }

const FIELDS: Field[] = [
  { id: 'quiet', label: 'Leads a month nobody followed up', min: 0, max: 100, step: 1, cap: 100000 },
  { id: 'win', label: 'Out of 10 like them, how many would buy if someone did', min: 0, max: 10, step: 1, cap: 10 },
  { id: 'sale', label: 'Your average sale, in dollars', min: 0, max: 5000, step: 50, cap: 10000000, money: true },
]

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

export default function QuietLeadCost() {
  // Kept as text, so a visitor can clear a box and type a new number.
  const [v, setV] = useState({ quiet: '10', win: '2', sale: '200' })
  const num = (f: Field) => Math.min(f.cap, Math.max(0, Number(v[f.id]) || 0))
  const [quiet, win, sale] = FIELDS.map(num)
  const sales = (quiet * win) / 10
  const month = sales * sale
  const count = Number.isInteger(sales) ? sales.toLocaleString('en-US') : sales.toLocaleString('en-US', { maximumFractionDigits: 1 })

  return (
    <section className="qcost" aria-labelledby="qcost-title">
      <div className="qcost__in">
        <h3 className="qcost__title" id="qcost-title">
          What do quiet leads cost you?
        </h3>
        <p className="qcost__lede">These are example numbers. Change them to yours.</p>
        {FIELDS.map((f) => (
          <div key={f.id} className="qcost__field">
            <label htmlFor={`qcost-${f.id}`}>{f.label}</label>
            <input
              id={`qcost-${f.id}`}
              type="number"
              inputMode="numeric"
              min={0}
              max={f.cap}
              value={v[f.id]}
              onChange={(e) => setV({ ...v, [f.id]: e.target.value })}
              onBlur={() => setV((o) => ({ ...o, [f.id]: String(num(f)) }))}
            />
            <input
              type="range"
              aria-label={f.label}
              min={f.min}
              max={f.max}
              step={f.step}
              value={Math.min(f.max, num(f))}
              onChange={(e) => setV({ ...v, [f.id]: e.target.value })}
            />
          </div>
        ))}
      </div>
      <div className="qcost__out" aria-live="polite">
        <p className="qcost__big">
          {money(month)} <span>a month</span>
        </p>
        <p className="qcost__year">{money(month * 12)} a year</p>
        <p>
          {sales === 0
            ? 'Nothing is slipping by these numbers. Good.'
            : `That is about ${count} ${sales === 1 ? 'sale' : 'sales'} a month you never got the chance to win.`}
        </p>
        <p className="qcost__fine">Your numbers and your guess, not a promise. A follow-up does not win every lead.</p>
        <Link to="/projects/follow-up-keeper-v5">
          See the build that drafts them
          <ArrowRight size={13} weight="bold" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
