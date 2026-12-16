import { useProductTransition } from '../hooks/useProductTransition'
import { LocaleProvider } from './LocaleProvider'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Hero } from '../sections/Hero'
import { Pasta } from '../sections/Pasta'
import { Menu } from '../sections/Menu'
import { Story } from '../sections/Story'
import { Visit } from '../sections/Visit'

export default function App() {
  const exchange = useProductTransition()
  return (
    <LocaleProvider>
      <Header />
      <main id="content" tabIndex="-1">
        <Hero exchange={exchange} />
        <Pasta />
        <Menu featured={exchange.item} />
        <Story />
        <Visit />
      </main>
      <Footer />
    </LocaleProvider>
  )
}
