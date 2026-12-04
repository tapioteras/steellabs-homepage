import Header from './components/Header'
import Hero from './components/Hero'
import Skills from './components/Skills'
import Projects from './components/Projects'
import BlogTeaser from './components/BlogTeaser'
import Careers from './components/Careers'
import BlogIndex from './components/BlogIndex'
import BlogPost from './components/BlogPost'
import Footer from './components/Footer'
import ConsentBanner from './components/ConsentBanner'
import { LanguageProvider } from './i18n/LanguageContext'
import type { Route } from './routes'

function Page({ route }: { route: Route }) {
  switch (route.page) {
    case 'home':
      return (
        <>
          <Hero />
          <Skills />
          <Projects />
          <BlogTeaser />
          <Careers />
        </>
      )
    case 'blog':
      return <BlogIndex />
    case 'post':
      return <BlogPost postId={route.postId} />
  }
}

export default function App({ route }: { route: Route }) {
  return (
    <LanguageProvider route={route}>
      <Header />
      <main>
        <Page route={route} />
      </main>
      <Footer />
      <ConsentBanner />
    </LanguageProvider>
  )
}
