import {VoteSection} from './vote-section'

// "149,-" / "149" → "149 Kč"; cokoli jiného necháme beze změny
export function formatPrice(price) {
    if (price === undefined || price === null) return ''
    const text = String(price).trim()
    const match = text.match(/^(\d+)\s*(?:,-|,–|\.-|,-\s*Kč|Kč)?$/i)
    return match ? `${match[1]}\u00a0Kč` : text
}

function telHref(phone) {
    const digits = phone.replace(/\D/g, '')
    return `tel:${digits.length === 9 ? '+420' : '+'}${digits}`
}

export function CardMeta({phone, url, note}) {
    if (!phone && !url && !note) return null
    return (
        <div className="card__meta">
            {note}
            {phone && <a href={telHref(phone)}>{phone}</a>}
            {url && <a href={url} target="_blank" rel="noopener noreferrer">web ↗</a>}
        </div>
    )
}

// Sdílená karta restaurace: záhlaví (název + kontakty), tělo s menu a patička s hlasováním.
// `accent` určuje barvu karty (data-accent v CSS), `restaurantKey` klíč hlasování.
export function RestaurantCard({name, restaurantKey, phone, url, note, variant, vote = true, accent, children}) {
    return (
        <article className={`card${variant ? ` card--${variant}` : ''}`} data-accent={accent || restaurantKey}>
            <header className="card__head">
                <h2 className="card__name">{name}</h2>
                <CardMeta phone={phone} url={url} note={note}/>
            </header>
            <div className="card__body">{children}</div>
            {vote && restaurantKey && (
                <footer className="card__foot">
                    <VoteSection restaurantKey={restaurantKey}/>
                </footer>
            )}
        </article>
    )
}

export function Soup({children}) {
    return (
        <p className="soup">
            <span className="soup__label">Polévka</span>
            <span className="soup__name">{children}</span>
        </p>
    )
}

export function MenuSection({title, special, children}) {
    return (
        <section className={`menu-section${special ? ' menu-section--special' : ''}`}>
            {title && <h3 className="menu-section__title">{title}</h3>}
            <ul className="dishes">{children}</ul>
        </section>
    )
}

export function Dish({name, price, desc}) {
    const formatted = formatPrice(price)
    return (
        <li className="dish">
            <div className="dish__row">
                <span className="dish__name">{name}</span>
                {formatted && <span className="dish__leader" aria-hidden="true"/>}
                {formatted && <span className="dish__price">{formatted}</span>}
            </div>
            {desc && <p className="dish__desc">{desc}</p>}
        </li>
    )
}
