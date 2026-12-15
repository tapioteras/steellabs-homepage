export type Locale = 'en' | 'fi'

/** Finnish Business ID (Y-tunnus) of Steel Labs */
export const BUSINESS_ID = '3189290-2'

export const LOCALES: Locale[] = ['en', 'fi']

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'EN',
  fi: 'FI',
}

type NavLink = {
  href: string
  label: string
}

type SkillItem = {
  tag: string
  title: string
  description: string
}

export type ProjectImage = 'pig-balance' | 'recipes' | 'working-hours'

type ProjectItem = {
  name: string
  url: string
  description: string
  /** Screenshot in src/assets/references/<image>.webp */
  image: ProjectImage
  imageAlt: string
}

export type Content = {
  meta: {
    title: string
    description: string
  }
  nav: {
    links: NavLink[]
    cta: string
    linkedin: string
  }
  hero: {
    kicker: string
    titleLine1: string
    titleLine2Prefix: string
    titleLine2Accent: string
    lede: string
    ctaSecondary: string
  }
  skills: {
    eyebrow: string
    heading: string
    intro: string
    items: SkillItem[]
  }
  projects: {
    eyebrow: string
    heading: string
    intro: string
    badge: string
    linkLabel: string
    items: ProjectItem[]
  }
  consent: {
    title: string
    text: string
    accept: string
    decline: string
    settings: string
  }
  footer: {
    eyebrow: string
    heading: string
    linkedinLabel: string
    tagline: string
    copyrightSuffix: string
    businessIdLabel: string
  }
}

export const content: Record<Locale, Content> = {
  en: {
    meta: {
      title: 'Steel Labs – AI Consulting, AI Adoption & Software Engineering',
      description:
        'Steel Labs helps organizations adopt AI step by step: AI coaching, AI bots in production, dev team leadership and hands-on software engineering.',
    },
    nav: {
      links: [
        { href: '#osaaminen', label: 'Skills' },
        { href: '#referenssit', label: 'Work' },
        { href: '#yhteys', label: 'Contact' },
      ],
      cta: 'Get in touch',
      linkedin: 'LinkedIn',
    },
    hero: {
      kicker: 'AI adoption & software engineering',
      titleLine1: 'AI into action.',
      titleLine2Prefix: 'Value made',
      titleLine2Accent: 'visible.',
      lede: 'I help teams and organizations bring AI into everyday work, one step at a time — and I lead, code, and build analytics myself when that’s the best way to create value. Sometimes the answer is code, sometimes it isn’t. Always a visible, demoable result.',
      ctaSecondary: 'See examples',
    },
    skills: {
      eyebrow: '// current expertise',
      heading: 'What I bring to the table',
      intro:
        'The goal is always value creation — sometimes that means writing code, sometimes it means something else. What matters is a visible result you can demo to the client, regularly.',
      items: [
        {
          tag: '01',
          title: 'AI coaching for teams & organizations',
          description:
            'I take AI adoption through step by step — from pilot to everyday use across the whole organization.',
        },
        {
          tag: '02',
          title: 'AI models & AI bots in production',
          description:
            'Solid track record bringing AI models into different parts of organizations, and building custom AI bots.',
        },
        {
          tag: '03',
          title: 'Leading dev teams & hands-on coding',
          description:
            '15+ years in IT: leading teams, hands-on coding, and technical design, all in one package.',
        },
        {
          tag: '04',
          title: 'Analytics & proactive quality management',
          description:
            'Data-driven solutions, for example proactive bug detection before issues ever reach production.',
        },
      ],
    },
    projects: {
      eyebrow: '// examples',
      heading: 'Samples of the work',
      intro:
        'Everything below was built AI-assisted — the same approach I use when building for clients.',
      badge: 'AI-built',
      linkLabel: 'Open site →',
      items: [
        {
          name: 'recipes.steellabs.io',
          url: 'https://recipes.steellabs.io/',
          description:
            'Recipe app for importing recipes from any source and scaling them (e.g. to 1.5x) — originally hand-coded, later refined with AI.',
          image: 'recipes',
          imageAlt: 'Recipe multiplier on a laptop and a phone: recipe search, ingredient tags and the weekly meal planner',
        },
        {
          name: 'working-hours.steellabs.io',
          url: 'https://working-hours.steellabs.io/',
          description: 'Working hours tracking and management, built using AI tooling.',
          image: 'working-hours',
          imageAlt: 'Working Hours on a laptop and a phone: guided tour with a running timer and project goals',
        },
        {
          name: 'steel-balance.steellabs.io',
          url: 'https://steel-balance.steellabs.io/',
          description:
            'Pig Balance – a cartoon balancing game for the mobile browser: pigs drop onto a rocking seesaw and you drag them to safety before the plank tips them into the mud. Levels, trophies, six pig types, wind gusts, a shared ranking — and a sky that follows your clock from sunrise to moonlight. AI-built from an idea that had been simmering for years — the first pig-balancing prototype dates back to 2015. Single HTML file, no build step.',
          image: 'pig-balance',
          imageAlt: 'Pig Balance on a laptop and a phone: pigs on a seesaw at sunset and the colourful title screen',
        },
      ],
    },
    footer: {
      eyebrow: '// contact',
      heading: 'Ready to build the next demoable result?',
      linkedinLabel: 'LinkedIn ↗',
      tagline:
        'Steel Labs — AI adoption, dev team leadership, and value-driven software engineering.',
      copyrightSuffix: 'Steel Labs. All rights reserved.',
      businessIdLabel: 'Business ID',
    },
    consent: {
      title: 'Cookies',
      text: 'We use Google Analytics to see how the site is used. Analytics cookies are only set if you accept them.',
      accept: 'Accept',
      decline: 'Decline',
      settings: 'Cookie settings',
    },
  },
  fi: {
    meta: {
      title: 'Steel Labs – Tekoälykonsultointi, AI-sparraus ja ohjelmistokehitys',
      description:
        'Steel Labs auttaa yrityksiä ottamaan tekoälyn käyttöön vaihe vaiheelta: AI-sparrausta, AI-botit tuotantoon, devtiimien johtamista ja ohjelmistokehitystä.',
    },
    nav: {
      links: [
        { href: '#osaaminen', label: 'Osaaminen' },
        { href: '#referenssit', label: 'Referenssit' },
        { href: '#yhteys', label: 'Yhteys' },
      ],
      cta: 'Ota yhteyttä',
      linkedin: 'LinkedIn',
    },
    hero: {
      kicker: 'AI-jalkautus & ohjelmistokehitys',
      titleLine1: 'Tekoäly käyttöön.',
      titleLine2Prefix: 'Arvo',
      titleLine2Accent: 'näkyväksi.',
      lede: 'Autan tiimejä ja organisaatioita ottamaan AI:n osaksi arkea, vaihe vaiheelta — ja johdan, koodaan ja rakennan analytiikkaa kun se on paras tapa tuottaa arvoa. Joskus ratkaisu on koodia, joskus jotain muuta. Aina näkyvä, demottava tulos.',
      ctaSecondary: 'Katso esimerkkejä',
    },
    skills: {
      eyebrow: '// nykyosaaminen',
      heading: 'Mitä tuon pöytään',
      intro:
        'Tavoite on aina arvontuotto — joskus se vaatii ohjelmointia, joskus jotain muuta. Tärkeintä on näkyvä tulos, jota voidaan demota asiakkaalle säännöllisesti.',
      items: [
        {
          tag: '01',
          title: 'AI-sparraus tiimeille & organisaatioille',
          description:
            'Vien AI:n käyttöönoton ja jalkautuksen läpi vaiheittain — pilotista arkikäyttöön koko organisaatiossa.',
        },
        {
          tag: '02',
          title: 'AI-mallit & AI-botit tuotantoon',
          description:
            'Vankka kokemus AI-mallien tuomisesta osaksi eri organisaatioiden toimintoja sekä räätälöityjen AI-bottien rakentamisesta.',
        },
        {
          tag: '03',
          title: 'Devtiimien johtaminen & koodaus',
          description:
            'Yli 15 vuoden kokemus IT-alalta: tiimien vetämistä, käytännön koodausta ja teknistä suunnittelua yhdessä paketissa.',
        },
        {
          tag: '04',
          title: 'Analytiikka & proaktiivinen laadunhallinta',
          description:
            'Datavetoisia ratkaisuja, esimerkiksi bugien ennakoivaan havaitsemiseen ennen kuin ne ehtivät tuotantoon.',
        },
      ],
    },
    projects: {
      eyebrow: '// esimerkkejä',
      heading: 'Näytteitä tekemisestä',
      intro:
        'Kaikki alla olevat sivustot on kehitetty AI-avusteisesti — samalla otteella, jolla rakennan ratkaisuja asiakkaille.',
      badge: 'AI-kehitetty',
      linkLabel: 'Avaa sivusto →',
      items: [
        {
          name: 'recipes.steellabs.io',
          url: 'https://recipes.steellabs.io/',
          description:
            'Reseptisovellus reseptien tuontiin mistä tahansa ja niiden kertomiseen (esim. 1,5-kertaiseksi) — alun perin käsin koodattu, myöhemmin ehostettu AI:n avulla.',
          image: 'recipes',
          imageAlt: 'Reseptisovellus läppärillä ja puhelimella: reseptihaku, raaka-ainetunnisteet ja viikon ateriasuunnittelu',
        },
        {
          name: 'working-hours.steellabs.io',
          url: 'https://working-hours.steellabs.io/',
          description: 'Työaikojen seuranta ja hallinta, rakennettu AI-työkaluja hyödyntäen.',
          image: 'working-hours',
          imageAlt: 'Working Hours läppärillä ja puhelimella: opastettu esittely, käynnissä oleva ajastin ja projektin tavoitteet',
        },
        {
          name: 'steel-balance.steellabs.io',
          url: 'https://steel-balance.steellabs.io/',
          description:
            'Pig Balance – sarjakuvamainen tasapainopeli mobiiliselaimeen: possuja putoaa keinulaudalle, ja ne pitää vetää sormella turvaan ennen kuin lauta kallistuu ja paiskaa ne mutaan. Tasoja, pokaaleja, kuusi possutyyppiä, tuulenpuuskia, yhteinen ranking — ja taivas, joka seuraa kelloa auringonnoususta kuutamoon. AI-kehitetty vuosia muhineen idean pohjalta — ensimmäinen possujen tasapainottelu sai alkunsa jo 2015. Yksi HTML-tiedosto ilman käännösvaihetta.',
          image: 'pig-balance',
          imageAlt: 'Pig Balance läppärillä ja puhelimella: possuja keinulaudalla auringonlaskussa ja värikäs aloitusnäkymä',
        },
      ],
    },
    footer: {
      eyebrow: '// yhteys',
      heading: 'Rakennetaanko seuraava ratkaisu yhdessä?',
      linkedinLabel: 'LinkedIn ↗',
      tagline: 'Steel Labs — AI-jalkautus, devtiimien johtaminen ja arvoa tuottava ohjelmistokehitys.',
      copyrightSuffix: 'Steel Labs. Kaikki oikeudet pidätetään.',
      businessIdLabel: 'Y-tunnus',
    },
    consent: {
      title: 'Evästeet',
      text: 'Käytämme Google Analyticsia nähdäksemme, miten sivustoa käytetään. Analytiikkaevästeet otetaan käyttöön vain, jos hyväksyt ne.',
      accept: 'Hyväksy',
      decline: 'Hylkää',
      settings: 'Evästeasetukset',
    },
  },
}
