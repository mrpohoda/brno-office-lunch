import * as cheerio from 'cheerio';
import {loadData} from "../utils/load";
import {markTomato} from "../utils/tomato";
import {getCachedMenu} from "../utils/menuCache";
import {ErrorCard} from "./error-card";
import {RestaurantCard, Soup, MenuSection, Dish} from "./restaurant-card";

async function getResult() {
  const dayIndex = new Date().getDay() - 1;
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

  const urlNepal = 'https://nepalbrno.cz/NepalBrno/poledni.php';
  const nepalData = await loadData(urlNepal)
  if (!nepalData) return null
  const $nepal = cheerio.load(nepalData)

  const nepalCurrentDay = $nepal(".day-title:contains(" + days[dayIndex] + ")").closest('.day-section')

  const polevkaGroup = nepalCurrentDay.find('.category-group').filter((i, el) => {
    return $nepal(el).find('.category-name').text().trim() === 'POLEVKA'
  })
  const polevka = polevkaGroup.find('.menu-item h3').first().text().replace('Polévka:', '').trim()

  const dishes = []
  nepalCurrentDay.find('.category-group').each((i, categoryGroup) => {
    if ($nepal(categoryGroup).find('.category-name').text().trim() === 'POLEVKA') return
    $nepal(categoryGroup).find('.menu-item').each((j, item) => {
      dishes.push({
        name: $nepal(item).find('h3').text().trim(),
        price: Math.round(parseFloat($nepal(item).find('span').text())) + ',-',
      })
    })
  })

  const result = { polevka, dishes }
  markTomato(result)

  return result
}


export async function Nepal() {
  let result
  try {
    result = await getCachedMenu('nepal-menu', getResult)
  } catch {
    return <ErrorCard name="Nepal" />
  }
  if (!result) return <ErrorCard name="Nepal" />
  if (result.dishes.length === 0) return <ErrorCard name="Nepal" message="Menu pro dnešní den není dostupné" phone="774 184 422" url="https://nepalbrno.cz/NepalBrno/poledni.php" />

  return (
      <RestaurantCard name="Nepal" restaurantKey="nepal" phone="774 184 422" url="https://nepalbrno.cz/NepalBrno/poledni.php">
          {result.polevka && <Soup>{result.polevka}</Soup>}
          <MenuSection>
            {result.dishes.map((dish, i) => (
              <Dish key={i} name={dish.name} price={dish.price} />
            ))}
          </MenuSection>
      </RestaurantCard>
  )
}
