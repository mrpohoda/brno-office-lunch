import {RestaurantCard} from './restaurant-card'

export async function SimpleRestaurant({name, restaurantKey}) {
    return (
        <RestaurantCard name={name} restaurantKey={restaurantKey} variant="simple">
            <p className="notice">
                <span className="notice__icon" aria-hidden="true">i</span>
                <span>Menu není k dispozici online.</span>
            </p>
        </RestaurantCard>
    )
}
