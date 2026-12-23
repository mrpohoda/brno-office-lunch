import {RestaurantCard} from './restaurant-card'

export function ErrorCard({ name, message = 'Menu není dostupné', phone, url }) {
    return (
        <RestaurantCard name={name} variant="error" accent="none" vote={false}>
            <p className="notice">
                <span className="notice__icon" aria-hidden="true">!</span>
                <span>{message}</span>
            </p>
            {(phone || url) && (
                <div className="actions">
                    {phone && <a className="btn" href={`tel:${phone.replace(/\s/g, '')}`}>Zavolat {phone}</a>}
                    {url && <a className="btn" href={url} target="_blank" rel="noopener noreferrer">Otevřít web ↗</a>}
                </div>
            )}
        </RestaurantCard>
    )
}
