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
    { id: 'data', label: 'Data ja dashboardit' },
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
        Kaikki alkoi siitä, kun kaapin perältä löytyi vanha Intel-Mac. Vähän myöhemmin se
        pyöritti Linux Mintiä, luki sähkömittaria kymmenen sekunnin välein ja oli kerännyt niin hyvää
        dataa nettikatkoista, että valokuituoperaattori vaihtaa meille uuden mediamuuntimen. Enkä
        kirjoittanut riviäkään koodia itse.
      </p>

      <h2 id="alku">Kaapin perältä</h2>
      <p>
        Oman sähkönkulutuksen seuraaminen on ollut haaveissa vuosia. Kiinnostaa, mihin kilowatit
        oikeasti menevät, miltä kulutus näyttää pörssisähkön hintaa vasten ja mitä tapahtuu, kun
        ulkona paukkuu pakkanen. Ruuhkavuosien keskellä sellainen projekti on kuitenkin aina jäänyt
        sinne "sitten joskus" -listalle.
      </p>
      <p>
        Tekoälyaikakausi muutti yhtälön. Kun toteutuksen voi delegoida, harrasteprojekti mahtuu
        iltojen lomaan, kunhan on selkeä käsitys siitä, mitä haluaa. Kun vanha Mac sitten osui käteen,
        ikkuna oli auki.
      </p>
      <p>Lähtöasetelma oli yksinkertainen:</p>
      <ul>
        <li>
          <strong>Rauta:</strong> vanha Intel-Mac, johon asensin Linux Mintin. Kevyt, vakaa ja
          vanhalla raudalla yllättävän sutjakka.
        </li>
        <li>
          <strong>Mittaus:</strong> HomeWizard P1 -mittari, joka kytketään sähkömittarin
          HAN-porttiin. Portti pitää ensin pyytää verkkoyhtiöltä auki, mutta se hoitui
          helposti.
        </li>
        <li>
          <strong>Tekijä:</strong> Claude. Minä kerroin, mitä halutaan; Claude suunnitteli,
          asensi, konfiguroi ja korjasi.
        </li>
      </ul>

      <h2 id="tyotapa">Työtapa: tmux ja Claude</h2>
      <p>
        Koko rakennus tehtiin Linuxin komentorivillä. Otin pääkoneeltani sisäverkossa
        SSH-yhteyden Maciin ja avasin tmuxiin useamman ikkunan, joista jokaisessa pyöri oma
        Claude-istunto omalla tehtävällään:
      </p>
      <ul>
        <li>yksi ikkuna pystytti Home Assistantin Docker-konttiin ja konfiguroi sen,</li>
        <li>toinen viritti Macin virta-asetukset palvelinkäyttöön,</li>
        <li>kolmas nosti Grafanan omaan konttiinsa ja rakensi dashboardit.</li>
      </ul>
      <p>
        Käytännössä tuntui siltä kuin olisi johtanut pientä tiimiä: annoin jokaiselle selkeän
        tehtävän, kävin välillä katsomassa tilanteen ja tein päätökset. tmuxin ansiosta istunnot
        pysyvät hengissä, vaikka yhteys katkeaisi, joten työt jatkuvat siitä mihin jäätiin.
      </p>
      <p>
        Myöhemmin Claude muutti pysyvästi palvelimelle. UniFi-verkon Teleport-VPN:n kautta
        pääsen kotiverkkoon turvallisesti mistä tahansa, ja puhelimeen asennettu SSH-asiakas tekee
        promptaamisesta mahdollista mistä tahansa. Kun keksin uuden idean bussipysäkillä, se
        menee suoraan oikeaan tmux-ikkunaan.
      </p>

      <h2 id="arkkitehtuuri">Arkkitehtuuri</h2>
      <p>Kokonaisuus näyttää ylätasolla tältä:</p>
      <Figure
        locale="fi"
        caption="Kuva 1. Sähkömittarin data kulkee HAN-portista P1-mittarin kautta keräimelle ja Home Assistantille, siitä InfluxDB:hen ja lopulta Grafanaan. Etäkäyttö kulkee aina VPN:n kautta."
      />
      <ul>
        <li>
          <strong>HomeWizard P1</strong> lukee mittarin telegrammeja ja tarjoaa ne paikallisen
          rajapinnan kautta. Pilvipalvelua ei tarvita.
        </li>
        <li>
          <strong>Keräin</strong> on pieni Python-palvelu, joka hakee mittarin arvot 10 sekunnin
          välein ja yhdistää rinnalle avointa dataa: säähavainnot sekä pörssisähkön hinnan.
        </li>
        <li>
          <strong>Home Assistant</strong> hoitaa integraatiot ja automaatiot, kuten ilmoitukset
          puhelimeen.
        </li>
        <li>
          <strong>Verkkovahti</strong> mittaa yhteyskatkoja ja yrittää päätellä niille juurisyyn.
        </li>
        <li>
          <strong>InfluxDB</strong> on aikasarjadataan optimoitu tietokanta, johon kaikki valuu.
        </li>
        <li>
          <strong>Grafana</strong> tekee datasta näkymiä, joita oikeasti jaksaa katsoa.
        </li>
      </ul>
      <p>
        Kaikki palvelut pyörivät Docker-konteissa, joten kokonaisuuden voi pystyttää, päivittää
        tai siirtää toiselle koneelle muutamalla komennolla.
      </p>

      <h2 id="akku">Läppäri palvelimena</h2>
      <p>
        Kannettava on yllättävän hyvä kotipalvelin: hiljainen, vähävirtainen, ja siinä on
        sisäänrakennettu UPS eli akku. Palvelinkäytössä on kuitenkin pari kompastuskiveä, jotka
        Claude ratkoi minun puolestani:
      </p>
      <ul>
        <li>
          <strong>Kansi kiinni, kone päällä.</strong> Lepotila ja kannen sulkeminen eivät saa
          pysäyttää palvelimen töitä.
        </li>
        <li>
          <strong>Virransäästö.</strong> Turhat osat, kuten erillisnäytönohjain, ajetaan
          säästötilaan.
        </li>
        <li>
          <strong>Akun hoito.</strong> Jatkuvasti täyteen ladattu akku vanhenee nopeasti ja voi
          pahimmillaan turvota. Ratkaisuksi asennettiin <code>applesmc-next</code>, DKMS:n kautta
          käännettävä kernel-moduuli, jolla Macin SMC-piirille voi asettaa latausrajan. Akku
          pysyy nyt noin 60 prosentissa, ja systemd-palvelu palauttaa rajan joka käynnistyksessä.
        </li>
      </ul>
      <p>
        Bonuksena lyhyet sähkökatkot eivät kaada palvelinta, vaan akku kantaa yli.
      </p>

      <h2 id="data">Data ja dashboardit</h2>
      <p>
        Kun dataa tulee kymmenen sekunnin välein vaihekohtaisesti, siitä alkaa nähdä asioita,
        joita kuukausilaskusta ei ikinä huomaa:
      </p>
      <ul>
        <li>kulutus suhteessa pörssisähkön hintaan ja ulkolämpötilaan,</li>
        <li>toistuvien kuormien tunnistus: lämmityslaitteet piirtävät vaihedataan selvän sormenjäljen,</li>
        <li>vaihevirtojen seuranta ja hälytykset puhelimeen, jos pääsulakkeet alkavat olla koetuksella,</li>
        <li>omat muistiinpanot graafeihin, jolloin esimerkiksi tiivistystöiden vaikutus näkyy suoraan käyrässä.</li>
      </ul>
      <p>
        Parasta on, että uusi näkymä on yhden promptin päässä: "lisää paneeli, joka näyttää…" ja
        hetken päästä se on siellä.
      </p>

      <h2 id="verkko">Nettikatkojen jäljillä</h2>
      <p>
        Sivujuonena oli ärsyttävä ongelma: videopuhelut pätkivät ja peleissä tuli välillä
        lagipiikkejä. Kun palvelin kerran jo pyöri, promptasin Grafanaan myös palvelun, joka
        mittaa yhteyskatkoja ja erottelee, onko vika lähiverkossa vai internetyhteydessä.
      </p>
      <p>
        Kun dataa oli kertynyt tarpeeksi, kuvio oli selvä: katkot olivat yhteyden puolella, eivät
        omassa Wi-Fissä. Vein katkoista CSV-dumpin ja lähetin sen valokuituoperaattorille. Sen
        sijaan että keskustelu olisi jäänyt tasolle "netti pätkii joskus", heillä oli käsissään
        aikaleimat ja kestot. Vika tunnistettiin, ja mediamuuntimen vaihdolle on sovittu aika.
      </p>
      <p>
        Data voitti mutun. Jatko-osassa nähdään, siistiytyykö käyrä vaihdon jälkeen.
      </p>

      <h2 id="tietoturva">Tietoturva</h2>
      <p>
        Kotipalvelin, joka tietää sähkönkulutuksesi minuutilleen, kertoo myös paljon arjestasi.
        Siksi muutama periaate oli alusta asti selvä:
      </p>
      <ul>
        <li>internetiin ei avata yhtään porttia, vaan etäkäyttö kulkee ainoastaan VPN:n kautta,</li>
        <li>tietokanta vastaa vain palvelimelle itselleen, ei edes lähiverkkoon,</li>
        <li>tunnukset ja avaimet ovat omassa tiedostossaan, eivät koodissa,</li>
        <li>integraatioilla on vain ne oikeudet, joita ne tarvitsevat (esim. verkon tiedot luetaan vain luku -tunnuksella).</li>
      </ul>
      <p>
        Sama periaate koskee tätä kirjoitusta: arkkitehtuuri on tarkoituksella ylätasolla, eikä
        siitä löydy osoitteita, verkkojen nimiä tai yksityiskohtia kodista.
      </p>

      <h2 id="opit">Opit</h2>
      <ul>
        <li>
          <strong>Tekoäly nostaa abstraktiotasoa.</strong> Minun roolini oli olla arkkitehti ja
          tuoteomistaja, Clauden rooli toteuttaja. Ymmärrystä tarvitaan edelleen, mutta sitä
          käytetään eri kohtaan.
        </li>
        <li>
          <strong>Pienet palat ja rinnakkaisuus.</strong> Selkeärajaiset tehtävät omiin
          tmux-ikkunoihinsa toimivat paremmin kuin yksi jättiprompti.
        </li>
        <li>
          <strong>Data muuttaa keskustelun.</strong> Aikaleimattu CSV sai aikaan sen, mihin
          puhelinjonossa valittaminen ei pystynyt.
        </li>
        <li>
          <strong>Vanha rauta kelpaa.</strong> Kaapissa lojunut kone tekee nyt hyödyllisempää työtä
          kuin koskaan.
        </li>
      </ul>
      <p>
        Tämä on puhtaasti vapaa-ajan harrasteprojekti, mutta otteeltaan sama, jolla autan
        asiakkaita: selkeä tavoite, pienet askeleet, nopeasti näkyvä tulos ja tekoäly tekemässä
        raskaan työn. Jos sama lähestymistapa kiinnostaa omassa organisaatiossa, ota yhteyttä.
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
          <strong>AI raises the level of abstraction.</strong> My role was architect and product
          owner, Claude's was the implementer. You still need understanding, but you spend it
          somewhere else.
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
