import {Racek} from "../components/racek";
import {Opice} from "../components/opice";
import {Klub} from "../components/klub";
import {Nepal} from "../components/nepal";
import {PadThai} from "../components/padthai";
import {Camel} from "../components/camel";
import {SimpleRestaurant} from "../components/simple-restaurant";
import {Masthead} from "../components/masthead";
import {Suspense} from "react";
import {Loader} from "../components/loader";

export const revalidate = 0
export const maxDuration = 60

export default async function Home() {
    return (
        <div className="page">
            <Masthead />
            <main className="grid">
                <Suspense fallback={<Loader />}><Racek /></Suspense>
                <Suspense fallback={<Loader />}><Opice /></Suspense>
                <Suspense fallback={<Loader />}><Klub /></Suspense>
                <Suspense fallback={<Loader />}><Camel /></Suspense>
                <Suspense fallback={<Loader />}><PadThai /></Suspense>
                <Suspense fallback={<Loader />}><Nepal /></Suspense>
                <SimpleRestaurant name="Starý Vietnam" restaurantKey="stary-vietnam" />
                <SimpleRestaurant name="Nový Vietnam" restaurantKey="novy-vietnam" />
                <SimpleRestaurant name="Kuchyňka" restaurantKey="kuchynka" />
            </main>
            <footer className="footer">
                Menu se automaticky stahují z webů restaurací a mohou obsahovat chyby — v případě pochybností zavolej.
            </footer>
        </div>
    )
}
