'use client'
import {useState, useEffect} from 'react'

export function VoteButton({restaurantKey, voters, toggleVote}) {
    const [name, setName] = useState('')
    const [inputName, setInputName] = useState('')
    const [askName, setAskName] = useState(false)
    const [pending, setPending] = useState(false)

    useEffect(() => {
        setName(localStorage.getItem('lunch-name') || '')
        const handler = (e) => setName(e.detail)
        window.addEventListener('lunch-name-changed', handler)
        return () => window.removeEventListener('lunch-name-changed', handler)
    }, [])

    const hasVoted = name && voters.includes(name)

    async function handleVote() {
        if (!name) {
            setAskName(true)
            return
        }
        setPending(true)
        await toggleVote(restaurantKey, name)
        setPending(false)
    }

    async function handleSetName(e) {
        e.preventDefault()
        const trimmed = inputName.trim()
        if (!trimmed) return
        localStorage.setItem('lunch-name', trimmed)
        window.dispatchEvent(new CustomEvent('lunch-name-changed', {detail: trimmed}))
        setName(trimmed)
        setAskName(false)
        setInputName('')
        setPending(true)
        await toggleVote(restaurantKey, trimmed)
        setPending(false)
    }

    return (
        <div className="vote">
            <div className="vote__head">
                <span>Chci jít</span>
                {voters.length > 0 && <span className="vote__count" aria-label={`Počet hlasů: ${voters.length}`}>{voters.length}</span>}
            </div>

            {voters.length > 0 && (
                <div className="vote__row">
                    {voters.map(voter => (
                        voter === name ? (
                            <button key={voter} onClick={handleVote} disabled={pending}
                                    className="chip chip--me"
                                    title="Klikni pro zrušení hlasu"
                                    aria-label={`${voter} — to jsi ty, klikni pro zrušení hlasu`}>
                                ✓ {voter} <span className="chip__x" aria-hidden="true">×</span>
                            </button>
                        ) : (
                            <span key={voter} className="chip">{voter}</span>
                        )
                    ))}
                </div>
            )}

            {askName ? (
                <form onSubmit={handleSetName} className="vote__form">
                    <input
                        type="text"
                        value={inputName}
                        onChange={e => setInputName(e.target.value)}
                        placeholder="Tvoje jméno"
                        aria-label="Tvoje jméno"
                        className="input"
                        autoFocus
                        maxLength={20}
                    />
                    <button type="submit" className="btn btn--solid">OK</button>
                    <button type="button" className="link-button"
                            onClick={() => setAskName(false)}>Zrušit</button>
                </form>
            ) : !hasVoted ? (
                <div className="vote__row">
                    <button
                        onClick={handleVote}
                        disabled={pending}
                        className="btn"
                    >
                        + Chci jít
                    </button>
                    {name && (
                        <button
                            className="vote__as"
                            onClick={() => {setInputName(name); setAskName(true)}}
                        >
                            jako {name}
                        </button>
                    )}
                </div>
            ) : null}
        </div>
    )
}
