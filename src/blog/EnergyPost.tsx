import ArchitectureDiagram from './ArchitectureDiagram'
import type { Locale } from '../i18n/content'
import type { PostSection } from './posts'
import { useLanguage } from '../i18n/LanguageContext'
import { assetHref } from '../routes'

// Post LOG-001: the home energy and network monitoring setup.
// Kept deliberately high level: no addresses, network names, locations or
// details about the household beyond what the story needs.

export const energySections: Record<Locale, PostSection[]> = {
  fi: [
    { id: 'alku', label: 'Kaapin perältä' },
    { id: 'tyotapa', label: 'Työtapa: tmux ja Claude' },
    { id: 'arkkitehtuuri', label: 'Arkkitehtuuri' },
    { id: 'akku', label: 'Läppäri palvelimena' },
    { id: 'data', label: 'Data ja näkymät' },
    { id: 'verkko', label: 'Nettikatkojen jäljillä' },
    { id: 'tietoturva', label: 'Tietoturva' },
    { id: 'opit', label: 'Opit' },
  ],
  en: [
    { id: 'start', label: 'From the closet' },
    { id: 'workflow', label: 'Workflow: tmux and Claude' },
    { id: 'architecture', label: 'Architecture' },
    { id: 'battery', label: 'A laptop as a server' },
    { id: 'data', label: 'Data and dashboards' },
    { id: 'network', label: 'Chasing outages' },
    { id: 'security', label: 'Security' },
    { id: 'lessons', label: 'Lessons' },
  ],
}

function Figure({ locale, caption }: { locale: Locale; caption: string }) {
  const { route } = useLanguage()
  const full = assetHref(route, `blog/energiaseuranta-arkkitehtuuri-${locale}.png`)
  return (
    <figure className="post-figure">
      <div className="post-figure-scroll">
        <ArchitectureDiagram locale={locale} />
      </div>
      <figcaption>
        {caption}{' '}
        <a href={full} target="_blank" rel="noopener">
          {locale === 'fi' ? 'Avaa kuva täysikokoisena ↗' : 'Open full-size image ↗'}
        </a>
      </figcaption>
    </figure>
  )
}

export function EnergyPostFi() {
  return (
    <>
      <p className="post-lede">
        Kaikki alkoi siitä, kun löysin kaapin perältä vanhan Intel-Macin. Pian siinä pyöri Linux
        Mint, ja kone luki sähkömittaria kymmenen sekunnin välein. Se keräsi myös tietoa
        nettikatkoista, ja niiden perusteella valokuituoperaattori vaihtaa meille uuden
        mediamuuntimen. Itse en kirjoittanut riviäkään koodia.
      </p>
      <p>
        Se ei johdu siitä, ettenkö osaisi. Olen koodannut yläasteelta asti ja tehnyt
        ohjelmistokehitystä työkseni yli viisitoista vuotta, myös kehitystiimejä johtaen. Nykyään
        olen uppoutunut tekoälyavusteiseen kehittämiseen. Minulle sen ydin on tämä: pitkä kokemus
        koodaamisesta ja tiimin johtamisesta yhdistyy tekoälyyn. Kokemus kertoo, mitä kannattaa
        rakentaa ja miten. Tekoäly hoitaa toteutuksen. Tämä projekti on siitä hyvä esimerkki.
      </p>

      <h2 id="alku">Kaapin perältä</h2>
      <p>
        Olen haaveillut vuosia, että voisin seurata omaa sähkönkulutustani. Halusin tietää, mihin
        kilowatit oikeasti menevät, miten kulutus vaihtelee pörssisähkön hinnan mukaan ja mitä
        tapahtuu kovilla pakkasilla. Ruuhkavuosina projekti jäi kuitenkin aina "sitten joskus"
        -listalle.
      </p>
      <p>
        Tekoäly muutti tilanteen. Kun toteutuksen voi antaa tekoälylle, harrasteprojekti mahtuu
        iltojen lomaan. Riittää, että tietää, mitä haluaa. Kun vanha Mac löytyi, tilaisuus oli
        vihdoin käsillä.
      </p>
      <p>Lähtökohta oli yksinkertainen:</p>
      <ul>
        <li>
          <strong>Laite:</strong> vanha Intel-Mac, johon asensin Linux Mintin. Käyttöjärjestelmä on
          kevyt ja vakaa, ja se toimii vanhallakin koneella yllättävän sujuvasti.
        </li>
        <li>
          <strong>Mittaus:</strong> HomeWizard P1 -mittari, joka kytketään sähkömittarin
          HAN-porttiin. Verkkoyhtiön täytyy ensin avata portti, mutta pyyntö hoitui helposti.
        </li>
        <li>
          <strong>Toteuttaja:</strong> Claude. Minä kerroin, mitä halusin. Claude suunnitteli,
          asensi, määritti ja korjasi.
        </li>
      </ul>

      <h2 id="tyotapa">Työtapa: tmux ja Claude</h2>
      <p>
        Rakensin kaiken Linuxin komentorivillä. Otin pääkoneeltani kotiverkossa SSH-yhteyden
        Maciin ja avasin tmuxiin useita ikkunoita. Jokaisessa ikkunassa oli oma Claude-istunto ja
        oma tehtävä:
      </p>
      <ul>
        <li>ensimmäinen asensi Home Assistantin Docker-konttiin ja määritti sen,</li>
        <li>toinen sääti Macin virta-asetukset palvelinkäyttöön sopiviksi,</li>
        <li>kolmas asensi Grafanan omaan konttiinsa ja rakensi näkymät.</li>
      </ul>
      <p>
        Tuntui kuin olisin johtanut pientä tiimiä. Annoin jokaiselle selkeän tehtävän, kävin
        välillä katsomassa tilannetta ja tein päätökset. tmux pitää istunnot käynnissä, vaikka
        yhteys katkeaisi. Työ jatkuu siitä, mihin se jäi.
      </p>
      <p>
        Myöhemmin siirsin Clauden pysyvästi palvelimelle. UniFi-verkon Teleport-VPN:n avulla pääsen
        kotiverkkoon turvallisesti mistä tahansa. Puhelimessa on SSH-sovellus, joten voin antaa
        Claudelle ohjeita missä vain. Jos saan idean bussipysäkillä, kirjoitan sen suoraan oikeaan
        tmux-ikkunaan.
      </p>

      <h2 id="arkkitehtuuri">Arkkitehtuuri</h2>
      <p>Kokonaisuus pääpiirteissään:</p>
      <Figure
        locale="fi"
        caption="Kuva 1. Sähkömittarin tiedot kulkevat HAN-portista P1-mittarin kautta keräimelle ja Home Assistantille. Sieltä ne tallentuvat InfluxDB:hen ja näkyvät Grafanassa. Etäyhteys kulkee aina VPN:n kautta."
      />
      <ul>
        <li>
          <strong>HomeWizard P1</strong> lukee mittarin lukemat ja jakaa ne kotiverkossa oman
          rajapinnan kautta. Pilvipalvelua ei tarvita.
        </li>
        <li>
          <strong>Keräin</strong> on pieni Python-palvelu. Se hakee mittarin lukemat 10 sekunnin
          välein ja lisäksi avointa dataa: säähavainnot ja pörssisähkön hinnan.
        </li>
        <li>
          <strong>Home Assistant</strong> hoitaa integraatiot ja automaatiot, esimerkiksi
          ilmoitukset puhelimeen.
        </li>
        <li>
          <strong>Verkkovahti</strong> mittaa yhteyskatkoja ja selvittää, mistä ne johtuvat.
        </li>
        <li>
          <strong>InfluxDB</strong> on aikasarjoille tehty tietokanta. Kaikki tiedot tallentuvat sinne.
        </li>
        <li>
          <strong>Grafana</strong> näyttää tiedot selkeinä näkyminä, joita oikeasti jaksaa katsoa.
        </li>
      </ul>
      <p>
        Kaikki palvelut toimivat Docker-konteissa. Siksi kokonaisuuden voi asentaa, päivittää tai
        siirtää toiselle koneelle muutamalla komennolla.
      </p>

      <h2 id="akku">Läppäri palvelimena</h2>
      <p>
        Kannettava on yllättävän hyvä kotipalvelin. Se on hiljainen ja kuluttaa vähän sähköä, ja
        sen akku toimii varavirtalähteenä. Palvelinkäytössä on kuitenkin muutama sudenkuoppa,
        jotka Claude ratkaisi:
      </p>
      <ul>
        <li>
          <strong>Kansi kiinni, kone päällä.</strong> Kone ei saa mennä lepotilaan, kun kannen
          sulkee.
        </li>
        <li>
          <strong>Virransäästö.</strong> Tarpeettomat osat, kuten erillinen näytönohjain, ovat
          säästötilassa.
        </li>
        <li>
          <strong>Akun hoito.</strong> Jos akku on jatkuvasti täynnä, se vanhenee nopeasti ja voi
          jopa turvota. Siksi Claude asensi <code>applesmc-next</code>-moduulin. Se on
          DKMS:llä käännettävä kernel-moduuli, jolla Macin SMC-piirille voi asettaa latausrajan.
          Nyt akku pysyy noin 60 prosentissa. Systemd-palvelu palauttaa rajan aina, kun kone
          käynnistyy.
        </li>
      </ul>
      <p>Lisäksi palvelin selviää lyhyistä sähkökatkoista, koska akku pitää sen käynnissä.</p>

      <h2 id="data">Data ja näkymät</h2>
      <p>
        Kun tietoa tulee kymmenen sekunnin välein jokaisesta vaiheesta, näkee asioita, jotka eivät
        kuukausilaskusta selviä:
      </p>
      <ul>
        <li>miten kulutus vaihtelee pörssisähkön hinnan ja ulkolämpötilan mukaan,</li>
        <li>mitkä kuormat toistuvat: lämmityslaitteet jättävät vaihetietoihin selvän sormenjäljen,</li>
        <li>vaihevirrat, ja puhelimeen tulee hälytys, jos pääsulakkeet ovat koetuksella,</li>
        <li>omat muistiinpanot kaavioissa: esimerkiksi tiivistystöiden vaikutus näkyy suoraan käyrässä.</li>
      </ul>
      <p>
        Parasta on, että uuden näkymän saa yhdellä pyynnöllä. Kirjoitan "lisää paneeli, joka
        näyttää…", ja hetken päästä se on valmis.
      </p>

      <h2 id="verkko">Nettikatkojen jäljillä</h2>
      <p>
        Samalla ratkesi toinen ärsyttävä ongelma. Videopuhelut pätkivät, ja peleissä oli välillä
        viivepiikkejä. Koska palvelin oli jo käynnissä, pyysin Claudea tekemään Grafanaan palvelun,
        joka mittaa yhteyskatkoja. Palvelu kertoo myös, onko vika kotiverkossa vai
        internetyhteydessä.
      </p>
      <p>
        Kun tietoa oli kertynyt tarpeeksi, tilanne oli selvä: katkot johtuivat yhteydestä, eivät
        omasta Wi-Fistä. Vein katkot CSV-tiedostoon ja lähetin sen valokuituoperaattorille.
        Pelkän "netti pätkii joskus" -viestin sijaan operaattori sai tarkat kellonajat ja kestot.
        He löysivät vian, ja mediamuuntimen vaihdolle on sovittu aika.
      </p>
      <p>Data voitti mutun. Jatko-osassa nähdään, tasaantuuko käyrä vaihdon jälkeen.</p>

      <h2 id="tietoturva">Tietoturva</h2>
      <p>
        Kotipalvelin, joka tietää sähkönkulutuksesi minuutin tarkkuudella, kertoo paljon myös
        arjestasi. Siksi päätin muutamasta periaatteesta heti alussa:
      </p>
      <ul>
        <li>internetiin ei ole avattu yhtään porttia, vaan etäyhteys kulkee vain VPN:n kautta,</li>
        <li>tietokantaan pääsee vain palvelimelta itseltään, ei edes kotiverkosta,</li>
        <li>tunnukset ja avaimet ovat omassa tiedostossaan, eivät koodissa,</li>
        <li>integraatioilla on vain tarvittavat oikeudet. Esimerkiksi verkon tiedot luetaan tunnuksella, jolla voi vain lukea.</li>
      </ul>
      <p>
        Sama koskee tätä kirjoitusta. Kuvasin arkkitehtuurin tarkoituksella pääpiirteissään, enkä
        kerro osoitteita, verkkojen nimiä tai yksityiskohtia kodista.
      </p>

      <h2 id="opit">Opit</h2>
      <ul>
        <li>
          <strong>Kokemus on tekoälyn kanssa entistä arvokkaampaa.</strong> Minä olin arkkitehti
          ja tuoteomistaja, Claude toteuttaja. Vuosien koodauskokemus ja tiimin johtaminen auttavat
          tässä eniten: tiedän, mitä pyytää, ja huomaan, kun tulos ei ole riittävän hyvä.
        </li>
        <li>
          <strong>Pienet palat rinnakkain.</strong> Kun tehtävät on rajattu selkeästi ja jokaisella
          on oma tmux-ikkuna, työ sujuu paremmin kuin yhdellä jättipyynnöllä.
        </li>
        <li>
          <strong>Data muuttaa keskustelun.</strong> CSV-tiedosto kellonaikoineen sai aikaan sen,
          mihin valittaminen puhelinjonossa ei pystynyt.
        </li>
        <li>
          <strong>Vanha kone kelpaa.</strong> Kaapissa lojunut kone tekee nyt hyödyllisempää työtä
          kuin koskaan.
        </li>
      </ul>
      <p>
        Tämä on vapaa-ajan harrasteprojekti, mutta tein sen samalla otteella kuin asiakastyöt:
        selkeä tavoite, pienet askeleet, nopeasti näkyvä tulos ja tekoäly tekemässä raskaan työn.
        Jos haluat kokeilla samaa omassa organisaatiossasi, ota yhteyttä.
      </p>
    </>
  )
}

export function EnergyPostEn() {
  return (
    <>
      <p className="post-lede">
        It all started with an old Intel Mac I found at the back of a closet. Not long after,
        it was running Linux Mint, reading my electricity meter every ten seconds, and had
        collected such solid data on internet outages that my fiber provider is swapping in a new
        media converter. And I didn't write a single line of code myself.
      </p>
      <p>
        Not because I can't. I've been coding since middle school and have built software for a
        living for more than fifteen years, including leading development teams. These days I'm
        deep into AI-assisted development, and for me the point is this: combining long experience
        in coding and team leadership with AI. Experience tells you what to build and how; AI
        handles the implementation. This project is a good example.
      </p>

      <h2 id="start">From the closet</h2>
      <p>
        Tracking my own electricity use has been on my wish list for years. Where do the
        kilowatts actually go? How does consumption line up against the spot price? What happens
        when it's freezing outside? But in the middle of the busiest years of life, a project like
        that always stayed on the "some day" list.
      </p>
      <p>
        The AI era changed the equation. When you can delegate the implementation, a hobby project
        fits in between everything else, as long as you have a clear idea of what you want. When the old Mac turned up,
        the window was open.
      </p>
      <p>The starting point was simple:</p>
      <ul>
        <li>
          <strong>Hardware:</strong> an old Intel Mac, now running Linux Mint. Light, stable and
          surprisingly snappy on old hardware.
        </li>
        <li>
          <strong>Metering:</strong> a HomeWizard P1 meter plugged into the electricity meter's
          HAN port. The port has to be enabled by the grid operator first, but that was easy.
        </li>
        <li>
          <strong>The builder:</strong> Claude. I described what I wanted; Claude designed,
          installed, configured and fixed.
        </li>
      </ul>

      <h2 id="workflow">Workflow: tmux and Claude</h2>
      <p>
        Everything was built on the Linux command line. From my main computer I opened an SSH
        session to the Mac over the home network and split tmux into several windows, each running
        its own Claude session with its own job:
      </p>
      <ul>
        <li>one set up Home Assistant in a Docker container and configured it,</li>
        <li>another tuned the Mac's power settings for server use,</li>
        <li>a third brought up Grafana in its own container and built the dashboards.</li>
      </ul>
      <p>
        It felt a lot like leading a small team: give everyone a clear task, check in now and then,
        make the calls. tmux keeps the sessions alive even if the connection drops, so work picks
        up right where it left off.
      </p>
      <p>
        Later Claude moved onto the server for good. The UniFi network's Teleport VPN gets me safely into
        the home network from anywhere, and an SSH client on my phone means I can prompt from
        anywhere. An idea at the bus stop goes straight into the right tmux window.
      </p>

      <h2 id="architecture">Architecture</h2>
      <p>Here's the big picture:</p>
      <Figure
        locale="en"
        caption="Figure 1. Meter data flows from the HAN port through the P1 meter to the collector and Home Assistant, into InfluxDB and finally Grafana. Remote access always goes through the VPN."
      />
      <ul>
        <li>
          <strong>HomeWizard P1</strong> reads the meter's telegrams and serves them over a local
          API. No cloud needed.
        </li>
        <li>
          <strong>The collector</strong> is a small Python service that polls the meter every 10
          seconds and adds open data alongside: weather observations and the electricity spot price.
        </li>
        <li>
          <strong>Home Assistant</strong> handles integrations and automations, like notifications
          to my phone.
        </li>
        <li>
          <strong>Net watch</strong> measures connection drops and tries to work out their root cause.
        </li>
        <li>
          <strong>InfluxDB</strong> is a database optimized for time series, and everything flows into it.
        </li>
        <li>
          <strong>Grafana</strong> turns the data into views you actually want to look at.
        </li>
      </ul>
      <p>
        Every service runs in Docker, so the whole thing can be set up, upgraded or moved to
        another machine with a handful of commands.
      </p>

      <h2 id="battery">A laptop as a server</h2>
      <p>
        A laptop makes a surprisingly good home server: quiet, frugal, and it comes with a
        built-in UPS called a battery. Server duty does have a few pitfalls, which Claude sorted
        out for me:
      </p>
      <ul>
        <li>
          <strong>Lid closed, machine on.</strong> Sleep and closing the lid must not stop the
          server.
        </li>
        <li>
          <strong>Power saving.</strong> Unneeded parts, like the discrete GPU, are put into
          power-saving mode.
        </li>
        <li>
          <strong>Battery care.</strong> A battery kept at 100% ages fast and can even swell. The
          fix was <code>applesmc-next</code>, a kernel module built through DKMS that lets you set
          a charge limit on the Mac's SMC chip. The battery now sits at around 60%, and a systemd
          service restores the limit on every boot.
        </li>
      </ul>
      <p>As a bonus, short power cuts don't take the server down: the battery carries it through.</p>

      <h2 id="data">Data and dashboards</h2>
      <p>
        With per-phase data every ten seconds you start seeing things a monthly bill never shows:
      </p>
      <ul>
        <li>consumption against the spot price and the outdoor temperature,</li>
        <li>recurring loads: heating appliances leave a clear fingerprint in the phase data,</li>
        <li>phase currents, with phone alerts if the main fuses are getting stressed,</li>
        <li>my own notes on the graphs, so the effect of, say, sealing work shows right in the curve.</li>
      </ul>
      <p>
        Best of all, a new view is one prompt away: "add a panel that shows…" and a moment later
        it's there.
      </p>

      <h2 id="network">Chasing outages</h2>
      <p>
        There was a side plot too: video calls kept stuttering and games had the occasional lag
        spike. Since the server was already running, I prompted a service into Grafana that
        measures connection drops and tells apart problems in the home network from problems with
        the internet connection.
      </p>
      <p>
        Once enough data had piled up, the pattern was clear: the drops were on the uplink, not in my
        own Wi-Fi. I exported a CSV of the outages and sent it to my fiber provider. Instead of a
        vague "the internet drops sometimes", they had timestamps and durations. They identified
        the fault, and a media converter swap is booked.
      </p>
      <p>Data beat gut feeling. A follow-up will show whether the curve cleans up after the swap.</p>

      <h2 id="security">Security</h2>
      <p>
        A home server that knows your electricity use minute by minute also knows a lot about your
        daily life. So a few principles were clear from day one:
      </p>
      <ul>
        <li>no ports are opened to the internet; remote access goes through the VPN only,</li>
        <li>the database only answers the server itself, not even the home network,</li>
        <li>credentials and keys live in their own file, never in code,</li>
        <li>integrations get only the rights they need (e.g. network data is read with a read-only account).</li>
      </ul>
      <p>
        The same goes for this post: the architecture is deliberately high level, with no
        addresses, network names or details about the home.
      </p>

      <h2 id="lessons">Lessons</h2>
      <ul>
        <li>
          <strong>Experience matters more with AI, not less.</strong> I was the architect and
          product owner, Claude the implementer. Years of coding and leading teams help the most
          here: I know what to ask for, and I can tell when the result isn't good enough.
        </li>
        <li>
          <strong>Small pieces, in parallel.</strong> Well-scoped tasks in their own tmux windows
          beat one giant prompt.
        </li>
        <li>
          <strong>Data changes the conversation.</strong> A timestamped CSV achieved what
          complaining in a phone queue never could.
        </li>
        <li>
          <strong>Old hardware still works.</strong> The machine that sat in a closet is now doing
          more useful work than ever.
        </li>
      </ul>
      <p>
        This is purely a spare-time hobby project, but the approach is the same one I bring to
        clients: a clear goal, small steps, visible results fast, and AI doing the heavy lifting.
        If that sounds useful for your organization, get in touch.
      </p>
    </>
  )
}
