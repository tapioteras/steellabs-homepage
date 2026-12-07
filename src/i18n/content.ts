export type Locale = 'en' | 'fi'

/** Finnish Business ID (Y-tunnus) of Steel Labs */
export const BUSINESS_ID = '3189290-2'

export const LOCALES: Locale[] = ['en', 'fi']

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'EN',
  fi: 'FI',
}

type NavLink = {
  /** In-page anchor on the home page (e.g. #osaaminen), or a page of its own */
  href: string
  label: string
  page?: 'blog'
}

type SkillItem = {
  tag: string
  title: string
  description: string
}

type ProjectItem = {
  name: string
  url: string
  description: string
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
  blog: {
    eyebrow: string
    heading: string
    intro: string
    metaTitle: string
    metaDescription: string
    readMore: string
    allPosts: string
    backToBlog: string
    readingTime: string
    length: string
    author: string
    index: string
    published: string
    progress: string
    endOfLog: string
    ctaHeading: string
    ctaText: string
  }
  careers: {
    eyebrow: string
    heading: string
    status: string
    text: string
    follow: string
  }
  share: {
    label: string
    native: string
    copy: string
    copied: string
    copyPrompt: string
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
        { href: 'blog', label: 'Blog', page: 'blog' },
        { href: '#ura', label: 'Careers' },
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
      lede: 'We help teams and organizations bring AI into everyday work, one step at a time — and we lead, code, and build analytics ourselves when that’s the best way to create value. Sometimes the answer is code, sometimes it isn’t. Always a visible, demoable result.',
      ctaSecondary: 'See examples',
    },
    skills: {
      eyebrow: '// current expertise',
      heading: 'What we bring to the table',
      intro:
        'The goal is always value creation — sometimes that means writing code, sometimes it means something else. What matters is a visible result you can demo to the client, regularly.',
      items: [
        {
          tag: '01',
          title: 'AI coaching for teams & organizations',
          description:
            'We take AI adoption through step by step — from pilot to everyday use across the whole organization.',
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
        'Everything below was built AI-assisted — the same approach we use when building for clients.',
      badge: 'AI-built',
      linkLabel: 'Open site →',
      items: [
        {
          name: 'recipes.steellabs.io',
          url: 'https://recipes.steellabs.io/',
          description:
            'Recipe app for importing recipes from any source and scaling them (e.g. to 1.5x) — originally hand-coded, later refined with AI.',
        },
        {
          name: 'working-hours.steellabs.io',
          url: 'https://working-hours.steellabs.io/',
          description: 'Working hours tracking and management, built using AI tooling.',
        },
        {
          name: 'steel-balance.steellabs.io',
          url: 'https://steel-balance.steellabs.io/',
          description: 'A fast-paced balance game, AI-built.',
        },
      ],
    },
    blog: {
      eyebrow: '// writing',
      heading: 'Blog',
      intro:
        'Notes from building things with AI: experiments, hobby projects and lessons that carry over to client work.',
      metaTitle: 'Blog – Steel Labs',
      metaDescription:
        'Steel Labs blog: practical notes on building with AI, from hobby projects to lessons for client work.',
      readMore: 'Read post →',
      allPosts: 'All posts →',
      backToBlog: '← All posts',
      readingTime: 'min read',
      length: 'Length',
      author: 'Author',
      index: 'Contents',
      published: 'Published',
      progress: 'Read',
      endOfLog: '// end of post',
      ctaHeading: 'Want results like this at work?',
      ctaText: 'The same approach works for teams and organizations: clear goals, small steps and AI doing the heavy lifting.',
    },
    careers: {
      eyebrow: '// careers',
      heading: 'Join Steel Labs?',
      status: 'No open positions',
      text: 'There are no open positions at the moment. Follow Steel Labs on LinkedIn to hear first when that changes.',
      follow: 'Follow on LinkedIn ↗',
    },
    share: {
      label: 'Share',
      native: 'Share…',
      copy: 'Copy link',
      copied: 'Link copied',
      copyPrompt: 'Copy the link:',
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
        { href: 'blog', label: 'Blogi', page: 'blog' },
        { href: '#ura', label: 'Ura' },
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
      lede: 'Autamme tiimejä ja organisaatioita ottamaan tekoälyn osaksi arkea vaihe vaiheelta. Johdamme, koodaamme ja rakennamme analytiikkaa itse, kun se on paras tapa tuottaa arvoa. Joskus ratkaisu on koodia, joskus jotain muuta. Aina näkyvä, demottava tulos.',
      ctaSecondary: 'Katso esimerkkejä',
    },
    skills: {
      eyebrow: '// nykyosaaminen',
      heading: 'Mitä tuomme pöytään',
      intro:
        'Tavoite on aina arvontuotto — joskus se vaatii ohjelmointia, joskus jotain muuta. Tärkeintä on näkyvä tulos, jota voidaan demota asiakkaalle säännöllisesti.',
      items: [
        {
          tag: '01',
          title: 'AI-sparraus tiimeille & organisaatioille',
          description:
            'Viemme tekoälyn käyttöönoton läpi vaiheittain — pilotista arkikäyttöön koko organisaatiossa.',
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
        'Kaikki alla olevat sivustot on kehitetty AI-avusteisesti — samalla otteella, jolla rakennamme ratkaisuja asiakkaille.',
      badge: 'AI-kehitetty',
      linkLabel: 'Avaa sivusto →',
      items: [
        {
          name: 'recipes.steellabs.io',
          url: 'https://recipes.steellabs.io/',
          description:
            'Reseptisovellus reseptien tuontiin mistä tahansa ja niiden kertomiseen (esim. 1,5-kertaiseksi) — alun perin käsin koodattu, myöhemmin ehostettu AI:n avulla.',
        },
        {
          name: 'working-hours.steellabs.io',
          url: 'https://working-hours.steellabs.io/',
          description: 'Työaikojen seuranta ja hallinta, rakennettu AI-työkaluja hyödyntäen.',
        },
        {
          name: 'steel-balance.steellabs.io',
          url: 'https://steel-balance.steellabs.io/',
          description: 'Nopeatempoinen tasapainopeli, AI-kehitetty.',
        },
      ],
    },
    blog: {
      eyebrow: '// kirjoituksia',
      heading: 'Blogi',
      intro:
        'Kokemuksia tekoälyn kanssa rakentamisesta: kokeiluja, harrasteprojekteja ja oppeja, joista on hyötyä myös asiakastöissä.',
      metaTitle: 'Blogi – Steel Labs',
      metaDescription:
        'Steel Labsin blogi: käytännön kokemuksia tekoälyn hyödyntämisestä harrasteprojekteissa ja asiakastöissä.',
      readMore: 'Lue kirjoitus →',
      allPosts: 'Kaikki kirjoitukset →',
      backToBlog: '← Kaikki kirjoitukset',
      readingTime: 'min lukuaika',
      length: 'Lukuaika',
      author: 'Kirjoittaja',
      index: 'Sisältö',
      published: 'Julkaistu',
      progress: 'Luettu',
      endOfLog: '// kirjoituksen loppu',
      ctaHeading: 'Haluatko saman otteen omaan organisaatioosi?',
      ctaText: 'Sama tapa toimii myös tiimeissä ja organisaatioissa: selkeä tavoite, pienet askeleet ja tekoäly tekemässä raskaan työn.',
    },
    careers: {
      eyebrow: '// ura',
      heading: 'Töihin Steel Labsille?',
      status: 'Ei avoimia työpaikkoja',
      text: 'Meillä ei ole tällä hetkellä avoimia työpaikkoja. Seuraa Steel Labsia LinkedInissä, niin kuulet ensimmäisten joukossa, kun tilanne muuttuu.',
      follow: 'Seuraa LinkedInissä ↗',
    },
    share: {
      label: 'Jaa',
      native: 'Jaa…',
      copy: 'Kopioi linkki',
      copied: 'Linkki kopioitu',
      copyPrompt: 'Kopioi linkki:',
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
