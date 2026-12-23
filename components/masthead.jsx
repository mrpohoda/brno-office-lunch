const TZ = 'Europe/Prague'

function part(date, options) {
    return new Intl.DateTimeFormat('cs-CZ', {timeZone: TZ, ...options}).format(date)
}

function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1)
}

// Záhlaví stránky se zvýrazněným dnešním datem (česky, v pražském čase)
export function Masthead() {
    const now = new Date()
    const weekday = capitalize(part(now, {weekday: 'long'}))
    const day = part(now, {day: 'numeric'}).replace('.', '')
    const month = part(now, {month: 'long'})
    const dayMonth = part(now, {day: 'numeric', month: 'long'})
    const year = part(now, {year: 'numeric'})
    const iso = new Intl.DateTimeFormat('en-CA', {timeZone: TZ}).format(now)

    return (
        <header className="masthead">
            <time className="datetile" dateTime={iso} aria-hidden="true">
                <span className="datetile__month">{month}</span>
                <span className="datetile__day">{day}</span>
            </time>
            <div className="masthead__text">
                <p className="kicker">Co dnes na oběd?</p>
                <h1 className="masthead__title">{weekday}</h1>
                <p className="masthead__date">
                    <time dateTime={iso}>{dayMonth} {year}</time> · denní menu v okolí kanceláře
                </p>
            </div>
        </header>
    )
}
