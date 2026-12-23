import {loadData} from "../utils/load";
import {markTomato} from "../utils/tomato";
import {getCachedMenu} from "../utils/menuCache";
import {ErrorCard} from "./error-card";
import {RestaurantCard, Soup, MenuSection, Dish} from "./restaurant-card";


async function getResult() {
  const dayIndex = new Date().getDay() // 1=Po, 2=Út, ... 5=Pá

  const jsonText = await loadData('https://padthairestaurace.cz/data.json')
  if (!jsonText) return null

  let json
  try {
    json = typeof jsonText === 'string' ? JSON.parse(jsonText) : jsonText
  } catch {
    return null
  }

  const day = json.days?.[String(dayIndex)]
  if (!day) return { polevka: '', dishes: [], weeklySpecials: [] }

  const polevka = day.polevka?.cs?.name || ''
  const dishes = (day.hlavniChody || []).map(h => ({
    name: h.cs?.name || '',
    desc: h.cs?.desc || '',
    price: h.price + ',-'
  }))
  const specials = (json.weeklySpecials || []).map(s => ({
    name: s.cs?.name || '',
    desc: s.cs?.desc || '',
    price: s.price + ',-'
  }))

  const result = { polevka, dishes, weeklySpecials: specials }
  markTomato(result)
  return result
}

export async function PadThai() {
  let result
  try {
    result = await getCachedMenu('padthai-menu', getResult)
  } catch {
    return <ErrorCard name="Pad Thai" />
  }
  if (!result) return <ErrorCard name="Pad Thai" />
  if (result.dishes.length === 0) return <ErrorCard name="Pad Thai" message="Menu pro dnešní den není dostupné" url="https://padthairestaurace.cz/denni-menu" />

  return (
      <RestaurantCard name="Pad Thai" restaurantKey="padthai" url="https://padthairestaurace.cz/denni-menu">
          {result.weeklySpecials.length > 0 && (
            <MenuSection title="Týdenní speciální nabídka" special>
              {result.weeklySpecials.map((dish, i) => (
                <Dish key={i} name={dish.name} price={dish.price} desc={dish.desc} />
              ))}
            </MenuSection>
          )}

          {result.polevka && <Soup>{result.polevka}</Soup>}
          <MenuSection>
            {result.dishes.map((dish, i) => (
              <Dish key={i} name={dish.name} price={dish.price} desc={dish.desc} />
            ))}
          </MenuSection>
      </RestaurantCard>
  )
}
