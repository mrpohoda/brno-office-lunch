import {Fraunces, Figtree} from 'next/font/google'
import '../styles/globals.css'

const display = Fraunces({
  subsets: ['latin', 'latin-ext'],
  axes: ['opsz'],
  variable: '--font-display-loaded',
  display: 'swap',
})

const body = Figtree({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-body-loaded',
  display: 'swap',
})

export const metadata = {
  title: 'Co dnes na oběd? · Brno office lunch',
  description: 'Denní menu brněnských restaurací v okolí kanceláře a hlasování, kam dnes jdeme.',
  icons: {icon: '/icon.svg'},
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [
    {media: '(prefers-color-scheme: light)', color: '#f3ede0'},
    {media: '(prefers-color-scheme: dark)', color: '#14120e'},
  ],
}

export default function RootLayout({ children }) {
  return (
    <html lang="cs" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  )
}
