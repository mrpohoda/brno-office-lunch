import * as cheerio from 'cheerio';
import {loadData} from "../utils/load";
import {markTomato} from "../utils/tomato";
import {normalize} from "../utils/normalize";
import {getCachedMenu} from "../utils/menuCache";
import {ErrorCard} from "./error-card";
import {RestaurantCard, Soup, MenuSection, Dish} from "./restaurant-card";

async function getResult() {
  const dayIndex = new Date().getDay() - 1;
  const dataDays = ['pondeli', 'utery', 'streda', 'ctvrtek', 'patek'];

  const urlKlub = 'https://www.klubcestovatelubrno.cz/denni-menu/';
  const mainData = await loadData(urlKlub);
  if (!mainData) return null;
  const $main = cheerio.load(mainData);

  const iframeSrc = $main('iframe#menu-frame').attr('src');
  if (!iframeSrc) return null;

  const embedData = await loadData(iframeSrc);
  if (!embedData) return null;
  const $ = cheerio.load(embedData);

  const daySlug = dataDays[dayIndex];
  const dayBlock = $(`[data-day="${daySlug}"]`);
  if (!dayBlock.length) return { polevka: '', dishes: [], tydenNazev: '', tydenCena: '' };

  const polevka = normalize(dayBlock.find('.soup-name').text());

  const dishes = [];
  dayBlock.find('.dish-name').each((i, el) => {
    dishes.push($(el).text().trim());
  });

  let tydenNazev = '', tydenCena = '';
  const specialEl = $('.special-block .special-text');
  if (specialEl.length) {
    const specialClone = specialEl.clone();
    tydenCena = specialClone.find('.special-price').text().replace(/[·\s]+/, '').trim();
    specialClone.find('.special-price').remove();
    tydenNazev = specialClone.text().trim();
  }

  const result = { polevka, dishes, tydenNazev, tydenCena };
  markTomato(result);
  return result;
}

// Když web cenu týdenní speciality nedá do .special-price, zůstane viset na konci
// názvu („… pita chléb (lepek, laktóza) za 200 Kč“). Odděl ji, ať se vysází jako cena.
// Běží nad výsledkem, ne nad parserem, aby se spravila i data už uložená v denní cache.
export function splitTrailingPrice(name, price) {
    if (price || !name) return { name, price };
    const m = name.match(/^(.*?)[\s·,;–—-]*\bza\s+(\d{2,4})\s*(?:,-|,–|\.-)?\s*(?:Kč|CZK)?\.?$/i)
        || name.match(/^(.*?)[\s·–—-]+(\d{2,4})\s*(?:,-|,–|\.-|Kč|CZK)\.?$/i);
    if (!m) return { name, price };
    return { name: m[1].trim().replace(/[·,;–—-]+$/, '').trim(), price: m[2] };
}

export async function Klub() {
  let result
  try {
    result = await getCachedMenu('klub-menu', getResult)
  } catch {
    return <ErrorCard name="Klub cestovatelů" />
  }
  if (!result) return <ErrorCard name="Klub cestovatelů" />
  if (result.dishes.length === 0) return <ErrorCard name="Klub cestovatelů" message="Menu pro dnešní den není dostupné" phone="774 048 589" url="https://www.klubcestovatelubrno.cz/denni-menu/" />

  return (
      <RestaurantCard name="Klub cestovatelů" restaurantKey="klub" phone="774 048 589" url="https://www.klubcestovatelubrno.cz/denni-menu/">
          {result.polevka && <Soup>{result.polevka}</Soup>}
          {result.tydenNazev && (() => {
            const tyden = splitTrailingPrice(result.tydenNazev, result.tydenCena)
            return (
              <MenuSection title="Týdenní nabídka" special>
                <Dish name={tyden.name} price={tyden.price} />
              </MenuSection>
            )
          })()}
          <MenuSection>
            {result.dishes.map((dish, i) => (
              <Dish key={i} name={dish} price={['149,-', '154,-', '159,-'][i] ?? ''} />
            ))}
          </MenuSection>
      </RestaurantCard>
  )
}
