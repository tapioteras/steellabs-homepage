---
slug: vanha-mac-energiaseuranta
title: Vanha Mac kaapin perältä: oma energia- ja verkkoseuranta tekoälyn kanssa
description: Kaapista löytynyt Intel-Mac muuttui kotipalvelimeksi, joka seuraa sähkönkulutusta ja nettikatkoja. Rakensin kaiken Clauden avulla kirjoittamatta itse riviäkään koodia.
---

> Kaikki alkoi siitä, kun löysin kaapin perältä vanhan Intel-Macin. Pian siinä pyöri Linux Mint, ja kone luki sähkömittaria kymmenen sekunnin välein. Se keräsi myös tietoa nettikatkoista, ja niiden perusteella valokuituoperaattori vaihtaa meille uuden mediamuuntimen. Itse en kirjoittanut riviäkään koodia.

Se ei johdu siitä, ettenkö osaisi. Olen koodannut yläasteelta asti ja tehnyt ohjelmistokehitystä työkseni yli viisitoista vuotta, myös kehitystiimejä johtaen. Nykyään olen uppoutunut tekoälyavusteiseen kehittämiseen. Minulle sen ydin on tämä: pitkä kokemus koodaamisesta ja tiimin johtamisesta yhdistyy tekoälyyn. Kokemus kertoo, mitä kannattaa rakentaa ja miten. Tekoäly hoitaa toteutuksen. Tämä projekti on siitä hyvä esimerkki.

## Kaapin perältä {#alku}

Olen haaveillut vuosia, että voisin seurata omaa sähkönkulutustani. Halusin tietää, mihin kilowatit oikeasti menevät, miten kulutus vaihtelee pörssisähkön hinnan mukaan ja mitä tapahtuu kovilla pakkasilla. Ruuhkavuosina projekti jäi kuitenkin aina "sitten joskus" -listalle.

Tekoäly muutti tilanteen. Kun toteutuksen voi antaa tekoälylle, harrasteprojekti mahtuu iltojen lomaan. Riittää, että tietää, mitä haluaa. Kun vanha Mac löytyi, tilaisuus oli vihdoin käsillä.

Lähtökohta oli yksinkertainen:

- **Laite:** vanha Intel-Mac, johon asensin Linux Mintin. Käyttöjärjestelmä on kevyt ja vakaa, ja se toimii vanhallakin koneella yllättävän sujuvasti.
- **Mittaus:** HomeWizard P1 -mittari, joka kytketään sähkömittarin HAN-porttiin. Verkkoyhtiön täytyy ensin avata portti, mutta pyyntö hoitui helposti.
- **Toteuttaja:** Claude. Minä kerroin, mitä halusin. Claude suunnitteli, asensi, määritti ja korjasi.

## Työtapa: tmux ja Claude {#tyotapa}

Rakensin kaiken Linuxin komentorivillä. Otin pääkoneeltani kotiverkossa SSH-yhteyden Maciin ja avasin tmuxiin useita ikkunoita. Jokaisessa ikkunassa oli oma Claude-istunto ja oma tehtävä:

- ensimmäinen asensi Home Assistantin Docker-konttiin ja määritti sen,
- toinen sääti Macin virta-asetukset palvelinkäyttöön sopiviksi,
- kolmas asensi Grafanan omaan konttiinsa ja rakensi näkymät.

Tuntui kuin olisin johtanut pientä tiimiä. Annoin jokaiselle selkeän tehtävän, kävin välillä katsomassa tilannetta ja tein päätökset. tmux pitää istunnot käynnissä, vaikka yhteys katkeaisi. Työ jatkuu siitä, mihin se jäi.

Myöhemmin siirsin Clauden pysyvästi palvelimelle. UniFi-verkon Teleport-VPN:n avulla pääsen kotiverkkoon turvallisesti mistä tahansa. Puhelimessa on SSH-sovellus, joten voin antaa Claudelle ohjeita missä vain. Jos saan idean bussipysäkillä, kirjoitan sen suoraan oikeaan tmux-ikkunaan.

## Arkkitehtuuri {#arkkitehtuuri}

Kokonaisuus pääpiirteissään:

::diagram Kuva 1. Sähkömittarin tiedot kulkevat HAN-portista P1-mittarin kautta keräimelle ja Home Assistantille. Sieltä ne tallentuvat InfluxDB:hen ja näkyvät Grafanassa. Etäyhteys kulkee aina VPN:n kautta.

- **HomeWizard P1** lukee mittarin lukemat ja jakaa ne kotiverkossa oman rajapinnan kautta. Pilvipalvelua ei tarvita.
- **Keräin** on pieni Python-palvelu. Se hakee mittarin lukemat 10 sekunnin välein ja lisäksi avointa dataa: säähavainnot ja pörssisähkön hinnan.
- **Home Assistant** hoitaa integraatiot ja automaatiot, esimerkiksi ilmoitukset puhelimeen.
- **Verkkovahti** mittaa yhteyskatkoja ja selvittää, mistä ne johtuvat.
- **InfluxDB** on aikasarjoille tehty tietokanta. Kaikki tiedot tallentuvat sinne.
- **Grafana** näyttää tiedot selkeinä näkyminä, joita oikeasti jaksaa katsoa.

Kaikki palvelut toimivat Docker-konteissa. Siksi kokonaisuuden voi asentaa, päivittää tai siirtää toiselle koneelle muutamalla komennolla.

## Läppäri palvelimena {#akku}

Kannettava on yllättävän hyvä kotipalvelin. Se on hiljainen ja kuluttaa vähän sähköä, ja sen akku toimii varavirtalähteenä. Palvelinkäytössä on kuitenkin muutama sudenkuoppa, jotka Claude ratkaisi:

- **Kansi kiinni, kone päällä.** Kone ei saa mennä lepotilaan, kun kannen sulkee.
- **Virransäästö.** Tarpeettomat osat, kuten erillinen näytönohjain, ovat säästötilassa.
- **Akun hoito.** Jos akku on jatkuvasti täynnä, se vanhenee nopeasti ja voi jopa turvota. Siksi Claude asensi `applesmc-next`-moduulin. Se on DKMS:llä käännettävä kernel-moduuli, jolla Macin SMC-piirille voi asettaa latausrajan. Nyt akku pysyy noin 60 prosentissa. Systemd-palvelu palauttaa rajan aina, kun kone käynnistyy.

Lisäksi palvelin selviää lyhyistä sähkökatkoista, koska akku pitää sen käynnissä.

## Data ja näkymät {#data}

Kun tietoa tulee kymmenen sekunnin välein jokaisesta vaiheesta, näkee asioita, jotka eivät kuukausilaskusta selviä:

- miten kulutus vaihtelee pörssisähkön hinnan ja ulkolämpötilan mukaan,
- mitkä kuormat toistuvat: lämmityslaitteet jättävät vaihetietoihin selvän sormenjäljen,
- vaihevirrat, ja puhelimeen tulee hälytys, jos pääsulakkeet ovat koetuksella,
- omat muistiinpanot kaavioissa: esimerkiksi tiivistystöiden vaikutus näkyy suoraan käyrässä.

::shot grafana-teho.webp 1180x700 Kuva 2. Teho vaiheittain ja ulkolämpötila (katkoviiva) kolmen vuorokauden ajalta. Luvut, akselit ja selitteet on sumennettu tarkoituksella.

::shot grafana-hinta.webp 1060x600 Kuva 3. Pörssisähkön hinta verrattuna kiinteään hintaan (oranssi katkoviiva) viikon ajalta. Luvut sumennettu.

Parasta on, että uuden näkymän saa yhdellä pyynnöllä. Kirjoitan "lisää paneeli, joka näyttää…", ja hetken päästä se on valmis.

## Marketin LED-nauha Home Assistantiin {#led | LED-nauha ja Tuya}

Kun perusta toimi, halusin kokeilla jotain pientä ja konkreettista: marketista ostettua LED-valonauhaa. Sitä ohjattiin Bluetoothilla valmistajan omalla sovelluksella, ja halusin sen Home Assistantin hallintaan. Nauha on palvelimen vieressä, joten koneen oma Bluetooth riitti hyvin.

Ajatus oli yksinkertainen, mutta toteutus vaati enemmän yrityksiä ja erehdyksiä kuin mikään muu osa projektia. Nauha käyttää Tuya-alustaa, ja Tuyan Bluetooth-laitteet salaavat liikenteensä. Home Assistantin Tuya BLE -lisäosa ohjaa nauhaa paikallisesti, mutta se tarvitsee laitteen salausavaimen. Avain haetaan kerran Tuyan pilvestä. Matkalla tuli vastaan nämä esteet:

- **Docker ja Bluetooth.** Kontissa pyörivä Home Assistant ei aluksi saanut yhteyttä koneen Bluetoothiin. Syy oli Dockerin oletusarvoinen AppArmor-profiili, joka esti yhteyden Bluetooth-palveluun. Kontti tarvitsi lisäksi oikeudet verkkoliitäntöjen hallintaan.
- **Tuyan kehittäjätili.** Salausavaimen hakemiseen tarvitaan Tuyan IoT-kehittäjäportaaliin oma pilviprojekti, oikea datakeskus (Keski-Eurooppa) ja muutama rajapintapalvelu käyttöön. Ensimmäinen yritys kaatui virheeseen 1114: projektilta puuttuivat rajapintaoikeudet.
- **Väärä sovellus.** Seuraavaksi tuli virhe 2401, "väärä käyttäjätunnus tai salasana", vaikka tunnukset olivat oikein. Syy selvisi lopulta: Nedisin SmartLife-sovellus on Tuyan valkoisen leiman versio, eikä sen tili kelpaa Tuyan kehittäjäportaaliin. Myös valtuutuksen QR-koodi vanheni, kun sen skannasi väärällä sovelluksella.
- **Laite uudelleen pilveen.** Ratkaisu oli asentaa Tuyan oma Smart Life -sovellus, liittää nauha siihen uudelleen ja yhdistää sovellustili kehittäjäprojektiin. Sen jälkeen Home Assistant löysi nauhan ja haki avaimen.

Hyvä uutinen on, että pilveä tarvitaan vain kerran. Avain tallentuu Home Assistantiin, ja sen jälkeen nauhaa ohjataan kokonaan paikallisesti. Kehittäjäportaalin kokeilujakso on maksuton, eikä sen päättyminen vaikuta ohjaukseen.

Nyt nauha syttyy automaattisesti auringonlaskun aikaan valitulla värillä ja kirkkaudella ja sammuu illalla. Grafanassa näkyy samalla aikajanalla auringonlaskut ja -nousut sekä nauhan tilat. Lokista näkee, milloin valo syttyi ajastetusti ja milloin sitä ohjattiin käsin.

::shot grafana-led.webp 1600x600 Kuva 4. LED-nauhan päälläoloajat (oranssit alueet) ja auringon korkeus viikon ajalta. Luvut sumennettu.

Yksi ongelma jäi vielä: nauha katosi silloin tällöin linjoilta. Selvittelyn jälkeen juurisyy löytyi yllättävästä paikasta. Työpöydän Bluetooth-sovelma kuormitti järjestelmäväylää niin, että koneen Bluetooth-palvelu kaatui, ja yhteys nauhaan jäi jumiin. Home Assistantin uudelleenkäynnistys ei yksin auttanut. Jumissa oleva yhteys piti ensin katkaista. Nyt automaatio tekee molemmat, ja nauha palaa linjoille noin 20 sekunnissa.

Matkalla sattui myös kömmähdys. Claude kirjoitti siivousskriptin poistamaan epäonnistuneen asennusyrityksen jäänteet, mutta skripti poisti Home Assistantin laiterekisteristä myös kahdeksan muuta laitetta. Ne palautettiin varmuuskopiosta muutamassa minuutissa. Opetus on vanha mutta pätee yhä: tekoäly tekee virheitä siinä missä ihminenkin, joten varmuuskopiot kannattaa pitää kunnossa.

## Nettikatkojen jäljillä {#verkko}

Samalla ratkesi toinen ärsyttävä ongelma. Videopuhelut pätkivät, ja peleissä oli välillä viivepiikkejä. Koska palvelin oli jo käynnissä, pyysin Claudea tekemään Grafanaan palvelun, joka mittaa yhteyskatkoja. Palvelu kertoo myös, onko vika kotiverkossa vai internetyhteydessä.

Kun tietoa oli kertynyt tarpeeksi, tilanne oli selvä: katkot johtuivat yhteydestä, eivät omasta Wi-Fistä. Vein katkot CSV-tiedostoon ja lähetin sen valokuituoperaattorille. Pelkän "netti pätkii joskus" -viestin sijaan operaattori sai tarkat kellonajat ja kestot. He löysivät vian, ja mediamuuntimen vaihdolle on sovittu aika.

::shot grafana-katkot.webp 1600x600 Kuva 5. Yhteyskatkot tunneittain kahden viikon ajalta. Juuri tällainen näkymä teki ongelmasta kiistattoman. Luvut sumennettu.

Data voitti mutun. Jatko-osassa nähdään, tasaantuuko käyrä vaihdon jälkeen.

## Tietoturva {#tietoturva}

Kotipalvelin, joka tietää sähkönkulutuksesi minuutin tarkkuudella, kertoo paljon myös arjestasi. Siksi päätin muutamasta periaatteesta heti alussa:

- internetiin ei ole avattu yhtään porttia, vaan etäyhteys kulkee vain VPN:n kautta,
- tietokantaan pääsee vain palvelimelta itseltään, ei edes kotiverkosta,
- tunnukset ja avaimet ovat omassa tiedostossaan, eivät koodissa,
- integraatioilla on vain tarvittavat oikeudet. Esimerkiksi verkon tiedot luetaan tunnuksella, jolla voi vain lukea.

Sama koskee tätä kirjoitusta. Kuvasin arkkitehtuurin tarkoituksella pääpiirteissään, enkä kerro osoitteita, verkkojen nimiä tai yksityiskohtia kodista.

## Opit {#opit}

- **Kokemus on tekoälyn kanssa entistä arvokkaampaa.** Minä olin arkkitehti ja tuoteomistaja, Claude toteuttaja. Vuosien koodauskokemus ja tiimin johtaminen auttavat tässä eniten: tiedän, mitä pyytää, ja huomaan, kun tulos ei ole riittävän hyvä.
- **Pienet palat rinnakkain.** Kun tehtävät on rajattu selkeästi ja jokaisella on oma tmux-ikkuna, työ sujuu paremmin kuin yhdellä jättipyynnöllä.
- **Data muuttaa keskustelun.** CSV-tiedosto kellonaikoineen sai aikaan sen, mihin valittaminen puhelinjonossa ei pystynyt.
- **Vanha kone kelpaa.** Kaapissa lojunut kone tekee nyt hyödyllisempää työtä kuin koskaan.

Tämä on vapaa-ajan harrasteprojekti, mutta tein sen samalla otteella kuin asiakastyöt: selkeä tavoite, pienet askeleet, nopeasti näkyvä tulos ja tekoäly tekemässä raskaan työn. Jos haluat kokeilla samaa omassa organisaatiossasi, ota yhteyttä.
