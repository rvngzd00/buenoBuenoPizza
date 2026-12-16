import { LocaleProvider } from './LocaleProvider'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Hero } from '../sections/Hero'
import { Menu } from '../sections/Menu'
import { Story } from '../sections/Story'
import { Visit } from '../sections/Visit'

export default function App() {
  return (
    <LocaleProvider>
      <Header />
      <main id="content" tabIndex="-1">
        <Hero />
        <Menu />
        <Story />
        <Visit />
      </main>
      <Footer />
    </LocaleProvider>
  )
}
