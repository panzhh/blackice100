import { describe, money, when } from '../booking.js'

// The list of bookings, shared by the cart, the checkout and the confirmation.
export default function Lines({ items, zh, heading: H = 'h3', children }) {
  return (
    <ul className="lines">
      {items.map((item) => {
        const d = describe(item, zh)
        return (
          <li key={item.id}>
            <H>{d.name}</H>
            <p className="price">{money(d.price)}</p>
            <p className="time">{when(item, zh)}{d.extra > 0 && (zh ? `（含加时${d.extra}小时）` : ` (includes ${d.extra} extra ${d.extra === 1 ? 'hour' : 'hours'})`)}</p>
            {children?.(item, d)}
          </li>
        )
      })}
    </ul>
  )
}
