---
slug: vanha-mac-energiaseuranta
title: Kodin automaatio vanhalla työläppärillä
description: Vanha Intel-Mac oli lojunut toimettomana kaapin perällä vuosia siitä asti, kun siirryin Apple Silicon -Maciin. Olin monesti ajatellut, että koneessa on vielä potkua vaikka mihin, mutta ruuhkavuosien keskellä aika ja motivaatio kotiautomaatioprojektiin eivät riittäneet. Kerron, miten sain homman hoidettua tekoälyn avulla käytännössä muutaman tunnin panostuksella.
summary: Vanha työläppäri kaapista kotipalvelimeksi: sähkönkulutuksen seuranta, nettikatkojen juurisyy ja LED-valot Home Assistantiin – tekoälyn kanssa muutamassa tunnissa.
---

::goals Mitä lähdin tavoittelemaan?
1. **Sähkönkulutus näkyviin.** Halusin paremman kuvan talon sähkönkulutuksesta, jotta voisin suunnitella esimerkiksi energiaremonttia.
2. **Faktaa nettikatkoista.** Valokuituyhteys ei tuntunut toimivan kunnolla, vaan katkeili. Halusin ongelman juurisyystä faktaa keskustelun pohjaksi.

## Vanha läppäri hyötykäyttöön {#alku}

Lähtökohta oli tällainen:

- **Laite:** vanha Intel-Mac, johon asensin kokeeksi Linux Mintin. Yritin ensin käyttää Macia Linuxilla tavallisena läppärinä, mutta virransäästöasetukset, Touch Barin ajurit ja näppäimistön pikanäppäimet toivat mieleen saman tutun Linux-säätämisen kuin aiempina vuosina. En ollut valmis käyttämään siihen enempää aikaa, joten kytkin läppärin laturiin ja säädin virta-asetukset niin, että kone ei sammu vaikka läppä suljettaisiin. Tämän jälkeen siirryin käyttämään konetta SSH-yhteydellä.
- **Mittaus:** HomeWizard P1 -mittari, jonka tilasin muutamalla kympillä HomeWizardin omasta verkkokaupasta. Pyysin sähkönsiirtoyhtiötä avaamaan sähkömittarin HAN-portin eli tiedonsiirtoportin. Muutaman päivän päästä siirtoyhtiö vastasi, että portti on avattu, ja pystyin tökkäämään P1-mittarin suoraan kiinni sähkömittariin. Käytin P1:tä aluksi pelkästään heidän oman sovelluksen kautta, johon kulutustiedot tallentuvat. Päivitin tilaukseni Plus-tasolle, jotta saan kulutuksen eriteltynä jokaiselle kolmelle vaiheelle.

Tässä vaiheessa en ollut vielä käyttänyt tekoälyä, vaan halusin lähinnä luoda puitteet datan keräämiselle omalle palvelimelle. Varsinainen promptaustyö alkoi vasta tästä.

::shot blogi-lappari.webp 1200x1050 Kuva 1. Palvelimeni: vanha työläppäri kansi kiinni telineessä ja laturissa. Tarrat ja logot on sumennettu.

## Työtapa: tmux ja Claude {#tyotapa}

Rakensin kaiken Linuxin komentorivillä. Otin pääkoneeltani tai jopa puhelimelta SSH-yhteyden Maciin ja avasin tmuxin, jossa minulla oli useampi ikkuna auki. Jokaisessa ikkunassa oli oma Claude-istunto ja oma tehtävä:

- ensimmäisessä Claude asensi Home Assistantin Docker-konttiin,
- toisessa viilasimme Macin virta-asetukset järkeviksi palvelinkäyttöön,
- kolmannessa Claude asensi Grafanan omaan konttiinsa, ja pyysin sitä luomaan alustavat näkymät tarpeisiini.

Annoin palvelimelle kiinteän IP-osoitteen kotiverkossa ja otin Ubiquitin UniFi-reitittimestä VPN-yhteyden käyttöön, jotta saan yhteyden palvelimeen myös kodin ulkopuolelta eikä IP:n vaihtuminen katko yhteyttä.

::quote Minä olin arkkitehti ja tuoteomistaja, Claude toteuttaja.

## Arkkitehtuuri {#arkkitehtuuri}

Kokonaisuus näyttää tällä hetkellä pääpiirteissään tältä:

::diagram Kuva 2. Sähkömittarin tiedot kulkevat HAN-portista P1-mittarin kautta keräimelle ja Home Assistantille. Sieltä ne tallentuvat InfluxDB:hen ja näkyvät Grafanassa. Etäyhteys kulkee aina VPN:n kautta.

- **HomeWizard P1** lukee mittarin lukemat ja jakaa ne kotiverkossa oman rajapinnan kautta. Pilvipalvelua ei tarvita.
- **Keräin** on pieni Python-palvelu. Se hakee mittarin lukemat 10 sekunnin välein ja lisäksi avointa dataa: säähavainnot ja pörssisähkön hinnan.
- **Home Assistant** hoitaa integraatiot ja automaatiot, esimerkiksi ilmoitukset puhelimeen.
- **Verkkovahti** mittaa yhteyskatkoja ja selvittää, mistä ne johtuvat.
- **InfluxDB** on aikasarjoille tehty tietokanta. Kaikki tiedot tallentuvat sinne.
- **Grafana** näyttää tiedot selkeinä näkyminä, ja hallitsen niitä MCP-yhteydellä palvelimella pyörivästä Claudesta käsin.

Kaikki palvelut toimivat Docker-konteissa, joten ne voi siirtää toiselle koneelle muutamalla komennolla, jos läppäri palvelimena osoittautuukin ajan myötä huonoksi ideaksi.

HomeWizardin dataa oli tässä vaiheessa osittain palvelimen tietokannassa ja osittain HomeWizardin pilvessä. Latasin datan pilvestä CSV-tiedostona ja pyysin Claudea siirtämään sen palvelimen tietokantaan. Myöhemmin palvelin oli pari päivää pois linjoilta eikä kerännyt kulutustietoja. Silloinkin hain puuttuvat tiedot pilvestä ja pyysin Claudea ajamaan toisen siirron.

## Läppäri palvelimena: uhka vai mahdollisuus? {#akku}

Kannettava on ensivaikutelman perusteella yllättävän hyvä kotipalvelin minun käyttööni. Se on hiljainen ja kuluttaa vähän sähköä, ja sen akku toimii varavirtalähteenä. Palvelinkäytössä on kuitenkin muutama sudenkuoppa, jotka Claude ratkaisi puolestani:

- **Kansi kiinni, kone päällä.** Kone ei saa mennä lepotilaan, kun kannen sulkee.
- **Virransäästö.** Tarpeettomat osat, kuten erillinen näytönohjain, ovat säästötilassa.
- **Akun hoito.** Jos akku on jatkuvasti täynnä, se vanhenee nopeasti ja voi jopa turvota. Siksi Claude asensi `applesmc-next`-moduulin. Se on DKMS:llä käännettävä kernel-moduuli, jolla Macin SMC-piirille voi asettaa latausrajan. Nyt akku pysyy noin 60 prosentissa. Systemd-palvelu palauttaa rajan aina, kun kone käynnistyy. Seuraavaksi aion pyytää Claudea rakentamaan akulle kuntoseurannan, jotta pysyn kartalla sen tilasta.

::quote Kaapissa lojunut eläköitynyt työläppäri tekee nyt hyödyllisempää työtä kuin aikoihin.

## Data ja näkymät {#data}

Minulla on tällä hetkellä kiinteähintainen sähkösopimus. Lisäsin Grafana-näkymään kentät, joihin voin syöttää sopimukseni hinnat ja verrata niitä pörssisähkön hintaan. Tässä muutamia asioita, jotka keksin visualisoida sähkönseurantanäkymääni:

- miten kulutus vaihtelee pörssisähkön hinnan ja ulkolämpötilan mukaan,
- mitkä kuormat toistuvat: lämmityslaitteet jättävät vaihetietoihin selvän sormenjäljen,
- vaihevirrat: Home Assistant lähettää puhelimeen push-ilmoituksen, jos pääsulakkeet ovat koetuksella (sitä, tuleeko ilmoitus perille myös kodin ulkopuolella, testaan vielä),
- omat merkinnät kaavioissa: esimerkiksi alapohjan eristyksen vaikutus näkyy suoraan käyrissä.

::shot grafana-teho.webp 1180x700 Kuva 3. Teho vaiheittain ja ulkolämpötila (katkoviiva) kolmen vuorokauden ajalta. Luvut, akselit ja selitteet on sumennettu tarkoituksella.

::shot grafana-kertynyt.webp 1350x650 Kuva 4. Kertynyt sähkölasku pörssisopimuksella (sininen) ja kiinteällä sopimuksella (oranssi) kuukauden ajalta. Keltainen pystypalkki on oma merkintäni aikasarjassa: silloin eristin talon alapohjan talven ajaksi. Halusin merkinnän kaikkiin visualisointeihin, jotta näen eristyksen vaikutuksen sähkönkulutukseen eri paneeleissa. Luvut ja päivämäärät on sumennettu.

Parasta on, että uuden näkymän saa yhdellä pyynnöllä. Kirjoitan "lisää paneeli, joka näyttää…", ja hetken päästä se on valmis.

Myöhemmin lisäsin vielä auton latausdatat ja opetin taustajärjestelmän tunnistamaan tietyt poikkeamat tietyissä vaihessa, eli esim. "kiuas päälle"-tapahtuma tunnistettiin ja pystyin siten arvioimaan, kuinka paljon mikäkin merkittävämmin sähköä syövä laite vaikuttaa kokonaiskulutukseen. Jatkoin kokeilua tekemällä myös bensa vs sähkö -vertailudatan. Tässä vaiheessa dataa oli näkyvillä jo sen verran, että päätin siirtyä käyttämään mittareita jatkuvan kehittämisen sijasta.

## LED-valonauha Bluetoothilla Home Assistantiin {#led | LED-nauha ja Tuya}

Nälkä kasvoi syödessä, ja halusin jatkaa kokeiluita: yhdistin marketista ostetun LED-valonauhan Bluetoothilla palvelimeen, jotta voin ohjata sitä Home Assistantin kautta. Alun perin nauhaa ohjattiin valmistajan omalla sovelluksella. Nauha on palvelimen vieressä, joten koneen oma Bluetooth-kantama riitti hyvin.

::shot blogi-led.webp 900x1125 Kuva 5. Marketista ostettu LED-nauha, jota ohjataan nyt Home Assistantista.

Ajatus oli yksinkertainen, mutta toteutus vaati enemmän yrityksiä ja erehdyksiä kuin mikään muu osa projektia. Selvisi, että nauha käyttää Tuya-alustaa, ja Tuyan Bluetooth-laitteet salaavat liikenteensä. Home Assistantin Tuya BLE -lisäosa ohjaa nauhaa paikallisesti, mutta se tarvitsee laitteen salausavaimen. Avain haetaan kerran Tuyan pilvestä. Matkalla tuli vastaan nämä esteet:

- **Docker ja Bluetooth.** Kontissa pyörivä Home Assistant ei aluksi saanut yhteyttä koneen Bluetoothiin. Syy oli Dockerin oletusarvoinen AppArmor-profiili, joka esti yhteyden Bluetooth-palveluun. Kontti tarvitsi lisäksi oikeudet verkkoliitäntöjen hallintaan.
- **Tuyan kehittäjätili.** Salausavaimen hakemiseen tarvitaan Tuyan IoT-kehittäjäportaaliin oma pilviprojekti, oikea datakeskus (Keski-Eurooppa) ja muutama rajapintapalvelu käyttöön. Ensimmäinen yritys kaatui virheeseen 1114: projektilta puuttuivat rajapintaoikeudet.
- **Väärä sovellus.** Seuraavaksi tuli virhe 2401, "väärä käyttäjätunnus tai salasana", vaikka tunnukset olivat oikein. Syy selvisi lopulta: Nedisin SmartLife-sovellus on Tuyan valkoisen leiman versio, eikä sen tili kelpaa Tuyan kehittäjäportaaliin. Myös valtuutuksen QR-koodi vanheni, kun sen skannasi väärällä sovelluksella.
- **Laite uudelleen pilveen.** Ratkaisu oli asentaa Tuyan oma Smart Life -sovellus, liittää nauha siihen uudelleen ja yhdistää sovellustili kehittäjäprojektiin. Sen jälkeen Home Assistant löysi nauhan ja haki avaimen.

Hyvä uutinen on, että pilveä tarvitaan vain kerran. Avain tallentuu Home Assistantiin, ja sen jälkeen nauhaa ohjataan kokonaan paikallisesti. Kehittäjäportaalin kokeilujakso on maksuton, eikä sen päättyminen vaikuta ohjaukseen.

Nyt nauha syttyy automaattisesti auringonlaskun aikaan valitulla värillä ja kirkkaudella ja sammuu illalla, jos niin haluan. Grafanassa näkyvät samalla aikajanalla auringonlaskut ja -nousut sekä nauhan tilat. Lokista näkee, milloin valo syttyi ajastetusti ja milloin sitä ohjattiin käsin.

Teknologiademomielessä LED-lippa oli omalla tavallaan hauska harjoitus, mutta en ehkä lähtisi tekemään vastaavaa uudelleen vaan ostaisin laadukkaamman ja paremmin tuetun laitteen käyttötarkoitukseeni.

::shot grafana-led-ohjaus.webp 1400x315 Kuva 6. LED-nauhan hallintanäkymä Grafanassa: ohjaus, ajastus ja yhteyden korjaus. Kellonajat ja sijaintitiedot on sumennettu.

::shot grafana-led.webp 1600x600 Kuva 7. LED-nauhan päälläoloajat (oranssit alueet) ja auringon korkeus viikon ajalta. Luvut on sumennettu.

Yksi ongelma jäi vielä: nauha katosi silloin tällöin linjoilta. Selvittelyn jälkeen juurisyy löytyi yllättävästä paikasta. Työpöydän Bluetooth-sovellus kuormitti järjestelmäväylää niin, että koneen Bluetooth-palvelu kaatui, ja yhteys nauhaan jäi jumiin. Home Assistantin uudelleenkäynnistys ei yksin auttanut. Jumissa oleva yhteys piti ensin katkaista. Nyt automaatio tekee molemmat, ja nauha palaa linjoille noin 20 sekunnissa. Yhteyden voi korjata myös napin painalluksella suoraan Grafanasta.

## Nettikatkojen jäljillä {#verkko}

Valokuituyhteys on katkeillut jo pidempään: videopuhelut pätkivät, ja peleissä oli välillä muutaman sekunnin viivepiikkejä. Pyysin Claudea tekemään verkkovahdin ja Grafanaan näkymän, joka visualisoi yhteyskatkoja. Verkkovahti kerää katkoista tietoa palvelimelle ja kertoo, onko vika kotiverkossa vai internetyhteydessä.

Kun tietoa oli kertynyt tarpeeksi, tilanne oli selvä: katkot johtuivat yhteydestä, eivät omasta Wi-Fistä. Vein katkot CSV-tiedostoon ja lähetin sen valokuituoperaattorille. Pelkän "netti pätkii joskus" -viestin sijaan operaattori sai tarkat kellonajat ja kestot. He löysivät vian, ja mediamuuntimen vaihdolle on nyt sovittu vaihtoaika.

Keräsin datan tekemällä lukuoikeuksilla varustetun systeemikyättäjän Unifi-reitittimelle, josta datat haetaan sopivin väliajoin ja koostetaan lopulta Grafanaan. Periaatteessa Unifi-hallintapaneelista tämä sama data saadaan myös visualisoitua, mutta halusin vielä enemmän vapautta muovailla verkkoyhteysdataa.

::shot grafana-katkot.webp 1600x600 Kuva 8. Yhteyskatkot tunneittain kahden viikon ajalta. Juuri tällainen näkymä teki ongelmasta kiistattoman. Luvut on sumennettu.

::quote Palvelimeni keräämä data nettikatkoista säästi aikaa ja rahaa – todennäköisesti myös operaattorilta.

## Tietoturva {#tietoturva}

Kotipalvelin, joka tietää sähkönkulutuksen minuutin tarkkuudella, kertoo paljon myös arjesta. Tietoturva oli siis hyvä ottaa myös huomioon:

- internetiin ei ole avattu yhtään porttia, vaan etäyhteys kulkee vain VPN:n kautta,
- tietokantaan pääsee vain palvelimelta itseltään, ei edes kotiverkosta,
- tunnukset ja avaimet ovat omassa tiedostossaan, eivät koodissa,
- integraatioilla on vain tarvittavat oikeudet: esimerkiksi verkon tiedot luetaan tunnuksella, jolla voi vain lukea.

Sama koskee tätä kirjoitusta. Kuvasin arkkitehtuurin tarkoituksella pääpiirteissään, enkä kerro osoitteita, verkkojen nimiä tai yksityiskohtia kodistani.

## Opit {#opit}

- **Kokemus on tekoälyn kanssa entistä arvokkaampaa.** Minä olin arkkitehti ja tuoteomistaja, Claude toteuttaja. Vuosien kokemus ohjelmistoalalta eri rooleissa on edelleen hyödyksi: tiedän, mitä pyytää, ja huomaan, kun tulos ei ole riittävän hyvä. Tiedän, mitä teknisiä kokonaisuuksia haluan tehdä, ja osaan jäsentää työn tekoälylle järkeviksi kokonaisuuksiksi.
- **Pienet palat rinnakkain.** Kun tehtävät on rajattu selkeästi ja jokaisella on oma tmux-ikkuna, työ sujuu paremmin kuin yhdellä jättipyynnöllä. Aloitan myös uuden keskustelun herkästi, ettei konteksti pääse paisumaan.
- **Data muuttaa keskustelun.** CSV-tiedosto kellonaikoineen sai aikaan sen, mihin valittaminen puhelinjonossa ei pystynyt.
- **Fokus pysyy ongelmassa.** Tekoäly löytää työkalut asioiden hoitamiseen, joten pystyin keskittymään itse ongelman ratkaisemiseen. En jäänyt pitkiksi ajoiksi selvittämään ratkaisun kannalta epäolennaisia yksityiskohtia.
- **Vanha kone kelpaa.** Kaapissa lojunut kone tekee nyt hyödyllisempää työtä kuin aikoihin.
- Oma Claude-lisenssi SSH:n päässä. Jos minulle tulee mikä tahansa idea, voin ottaa VPN:n kautta Claudeen suoraan SSH-yhteyden ja kehittää palvelimelleni uusia sovelluksia erittän matalalla kynnyksellä.

Tämä oli vapaa-ajan harrasteprojekti, jonka sain vuosien lykkäämisen jälkeen vihdoin tehtyä tekoälyn avulla käytännössä tunneissa. Samalla se avasi minulle uuden maailman: kotiautomaation ja omien tietojen käsittelyn paikallisesti. Tekoälyavusteisen kehittämisen opit olen kuitenkin saanut töistä, missä sujuvoitamme tiimin kanssa jatkuvasti kehittäjien arkea vastaavanlaisilla automaatioilla.
