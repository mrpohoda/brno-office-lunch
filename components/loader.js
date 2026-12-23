// Skeleton karty — fallback pro Suspense, dokud se menu načítá
export function Loader () {
    return (
        <article className="card card--loading" aria-busy="true" aria-live="polite">
            <header className="card__head">
                <span className="skeleton skeleton--title" />
                <span className="sr-only">Načítám menu…</span>
            </header>
            <div className="card__body" aria-hidden="true">
                <span className="skeleton skeleton--soup" />
                <div className="skeleton-line"><span className="skeleton" /><span className="skeleton" /></div>
                <div className="skeleton-line"><span className="skeleton" /><span className="skeleton" /></div>
                <div className="skeleton-line"><span className="skeleton" /><span className="skeleton" /></div>
            </div>
        </article>
    )
}
