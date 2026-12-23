import {getRedis} from '../utils/redis'
import {revalidatePath} from 'next/cache'
import Anthropic from '@anthropic-ai/sdk'
import axios from 'axios'
import {RestaurantCard, Soup, MenuSection, Dish} from './restaurant-card'

const PROMPT = `Přečti týdenní jídelníček z tohoto obrázku.
Vrať POUZE validní JSON v tomto formátu (bez markdown bloku, bez komentářů):
{"1":{"polevka":"název polévky nebo prázdný řetězec","dishes":[{"name":"název jídla","price":"149,-"}]},"2":{},"3":{},"4":{},"5":{}}
Klíče 1–5 odpovídají po–pá. Ceny formátuj jako "149,-". Pokud den nemá polévku, použij prázdný řetězec.
DŮLEŽITÉ: V názvech jídel ani polévek NIKDY nepoužívej uvozovky (ani ", ani „, ani "). Pokud je v názvu uvozovka, vynech ji nebo nahraď apostrofem.`

async function updateMenu(formData) {
    'use server'
    const imageUrl = formData.get('url')?.trim()
    if (!imageUrl) return

    try {
        // Facebook blokuje přímý přístup z Anthropic — stáhneme obrázek sami
        const imageResponse = await axios.get(imageUrl, {responseType: 'arraybuffer', timeout: 15000})
        const imageBase64 = Buffer.from(imageResponse.data).toString('base64')
        const mediaType = imageResponse.headers['content-type']?.split(';')[0] || 'image/jpeg'

        const client = new Anthropic({apiKey: process.env.ANTHROPIC_API_KEY})
        const response = await client.messages.create({
            model: 'claude-opus-4-5',
            max_tokens: 2048,
            messages: [{
                role: 'user',
                content: [
                    {type: 'image', source: {type: 'base64', media_type: mediaType, data: imageBase64}},
                    {type: 'text', text: PROMPT}
                ]
            }]
        })

        const text = response.content[0].text.trim()
        console.log('[Camel] Claude raw response:', text)

        // Claude někdy obalí JSON do ```json...``` i přes instrukci — odstraníme wrapper
        const jsonStr = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/m, '').trim()
        const parsed = JSON.parse(jsonStr)
        parsed.updatedAt = new Date().toISOString()

        const redis = getRedis()
        await redis.set('camel-menu', JSON.stringify(parsed), 'EX', 8 * 24 * 60 * 60)
        revalidatePath('/')
        console.log('[Camel] Menu uloženo do Redis')
    } catch (err) {
        console.error('[Camel] updateMenu selhal:', err)
    }
}

async function clearMenu() {
    'use server'
    const redis = getRedis()
    await redis.del('camel-menu')
    revalidatePath('/')
}

export async function Camel() {
    let menu = null
    try {
        const redis = getRedis()
        const raw = redis ? await redis.get('camel-menu') : null
        menu = raw ? JSON.parse(raw) : null
    } catch {
        // Redis není dostupný (lokální vývoj bez env proměnných)
    }

    const dayIndex = new Date().getDay()
    const todayMenu = menu?.[dayIndex]

    return (
        <RestaurantCard
            name="Camel"
            restaurantKey="camel"
            url="https://www.facebook.com/profile.php?id=61578163988783"
            note={menu?.updatedAt && (
                <span className="card__updated">
                    aktualizováno {new Date(menu.updatedAt).toLocaleDateString('cs-CZ')}
                </span>
            )}
        >
            {todayMenu ? (
                <>
                    {todayMenu.polevka && <Soup>{todayMenu.polevka}</Soup>}
                    <MenuSection>
                        {(todayMenu.dishes || []).map((dish, i) => (
                            <Dish key={i} name={dish.name} price={dish.price} />
                        ))}
                    </MenuSection>
                    <form action={clearMenu} className="camel-footer">
                        <button type="submit" className="link-button">
                            Aktualizovat menu
                        </button>
                    </form>
                </>
            ) : (
                <>
                    <p className="field-help">
                        Vlož URL obrázku týdenního menu z Facebooku:
                    </p>
                    <form action={updateMenu} className="inline-form">
                        <input
                            name="url"
                            type="url"
                            placeholder="https://..."
                            className="input"
                            required
                        />
                        <button type="submit" className="btn">
                            Načíst
                        </button>
                    </form>
                </>
            )}
        </RestaurantCard>
    )
}
