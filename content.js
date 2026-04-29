// ========================================
// TESTIMOODI: kun true, kaikki ovet ovat avoinna riippumatta päivästä.
// VAIHDA FALSEKSI ENNEN KUIN LÄHETÄT LINKIN MIKAELALLE.
// ========================================
const TEST_MODE = false;

// ========================================
// PALUUAIKA - vaihda tähän tarkka aika kun tiedät
// ========================================
const RETURN_DATE = new Date('2026-05-06T15:10:00');

const TOTAL_RINGS = 10;

const days = [
  {
    n: 1,
    date: '2026-04-29',
    label: 'ke 29.4.',
    type: 'welcome',
    photo: 'images/IMG20260405122430.jpg',
    title: 'Tervetuloa, Mikaela',
    paragraphs: [
      'Niin. Mä lähdin just.',
      'Sä pärjäät varmasti, mut just in case — tein sulle tämmösen.',
      'Jokaiselle päivälle ovi. Yks avautuu per päivä (en luottanu siihen et avaisit järjestyksessä, joten teknologia päättää).',
      'Voit pyytää myös pari (kolme) salaista koodia matkan varrella. Niillä avautuu lisää — tai voit yrittää arvata ne sivun alalaidan vihjeistä.',
      'Sivulta löytyy myös jotain piilotettua. Niitä on tasan kymmenen. Tossa on laskuri, joka ehkä toimii. Osa on helppoja, osa ovien takana, osa koodeja arvaamalla. Lykkyä etsintään ✨',
      'Seitsemän päivää. Sit oon takasin.'
    ],
    signature: 'Sun ♡'
  },
  {
    n: 2,
    date: '2026-04-30',
    label: 'to 30.4.',
    type: 'song',
    title: 'Tää on meiän biisi',
    // VAIHDA biisiä: kopioi YouTubesta "Jaa → Upota" → koko <iframe>-koodi tähän alle
    embedHtml: '<iframe width="560" height="315" src="https://www.youtube.com/embed/XxsDvXWW5oE?si=3efP433N6TUJ0n3O" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>',
    paragraphs: [
      'Ota Virtsu toiseen ja Puputin toiseen kainaloon ja paina play. '
    ]
  },
  {
    n: 3,
    date: '2026-05-01',
    label: 'pe 1.5.',
    type: 'vappu',
    title: 'Tsemppiä wappusatkulle, Beibi 🚴‍♀️🎈',
    // VAIHDA: lisää oma vappugif tähän — Giphysta/Tenorista suoraan .gif-URL
    // (esim. "https://media.giphy.com/media/xxxx/giphy.gif"). Jätä tyhjäksi jos et halua gifiä.
    gifUrl: '',
    paragraphs: [
      'Pidä huolta itestäs. Syö ja juo tarpeeksi, muista nauttia.',
      'Jos tuulee perästä, kuvittele et mä työnnän sua selästä — tai ainakin huudan kannustavia juttuja vierestä - tai jos vastaan niin ne on vaa raikkaita lemmenluiskuja edestä.'
    ],
    cheers: 'Aja kovaa, palaa kotiin, tilaa pizzaa ja syö munkkia. Oot ansainnu sen. 🎈🍩🥂'
  },
  {
    n: 4,
    date: '2026-05-02',
    label: 'la 2.5.',
    type: 'polaroid',
    title: 'Yks muisto sulle',
    photo: 'images/WhatsApp Image 2026-04-28 at 17.49.52(3).jpeg',
    caption: 'Kesällä päästään taas patikoimaan yhdessä',
    paragraphs: [
      'Ei oo tarkkoja muistikuvia tosta hetkestä tai päivästä, mutta mä muistan miltä tuntu.',
      'Sä riität ja oot aina riittäny.'
    ]
  },
  {
    n: 5,
    date: '2026-05-03',
    label: 'su 3.5.',
    type: 'coupons',
    title: 'Lupauksia',
    intro: 'Lunastettavissa ku palaan. Ei vanhentumispäivää.',
    coupons: [
      { label: 'kuponki nro 1', body: 'Yksi leffailta, sä valitset.' },
      { label: 'kuponki nro 2', body: 'Yksi kokovartalohieronta.' },
      { label: 'kuponki nro 3', body: 'Yksi kotitekoinen illallinen sun toiveen mukaan. (Hesburger tai kotipizza käy myös).' },
      { label: 'kuponki nro 4', body: 'Yksi yllätyspäivä: sä valitset päivämäärän ja mä suunnittelen kaiken.' }
    ]
  },
  {
    n: 6,
    date: '2026-05-04',
    label: 'ma 4.5.',
    type: 'slideshow',
    title: 'Tsemppiä, kaunokainen',
    slides: [
      { photo: 'images/IMG20260405122430.jpg', caption: 'maailman kaunein nainen, ihan ilman liioittelua' },
      { photo: 'images/WhatsApp Image 2026-04-28 at 17.49.52.jpeg', caption: 'sä saat tavalliset hetket näyttämään juhlilta' },
      { photo: 'images/WhatsApp Image 2026-04-28 at 17.49.52(1).jpeg', caption: 'sun nauru on mun lemppari ääni koko maailmassa' },
      { photo: 'images/WhatsApp Image 2026-04-28 at 17.49.52(2).jpeg', caption: 'sä oot niiin fiksu, hauska ja kaunis' },
      { photo: 'images/WhatsApp Image 2026-04-28 at 17.49.52(3).jpeg', caption: 'teet mut onnelliseksi ihan vaa olemalla' },
      { photo: 'images/WhatsApp Image 2026-04-28 at 17.49.52(4).jpeg', caption: 'et oo koskaan tylsä — et hetkeäkään' },
      { photo: 'images/WhatsApp Image 2026-04-28 at 17.49.52(5).jpeg', caption: 'sä pärjäät, ihan oikeesti, ihan mitä ikinä päätätkään elämässä tehdä' },
      { photo: 'images/WhatsApp Image 2026-04-28 at 17.49.52(6).jpeg', caption: 'viikko on kohta ohi — sit oon siinä taas' },
      { photo: 'images/IMG-20260420-WA0000.jpg', caption: 'mä rakastan sua. Kyllä mä näistä jonku vielä julkasen.' }
    ],
    outro: 'Sä oot ihan oikeesti upea tyyppi. Ole ylpeä itsestäs, mä ainakin oon.'
  },
  {
    n: 7,
    date: '2026-05-05',
    label: 'ti 5.5.',
    type: 'homecoming',
    title: 'Enää yks yö',
    photo: 'images/WhatsApp Image 2026-04-28 at 17.49.52(6).jpeg',
    paragraphs: [
      'Koti oot sä. Se on sun sekoilu ja nauru aamulla. Se on sun välitön nukahtaminen ja tuhina illalla.',
      'Mä oon ajatellu sua jokaisena hiljaisena hetkenä joka päivä. Joka aamu ku heräsin yksin, joka ilta ku piti mennä nukkumaan ilman sua.',
      'Tuun kotiin huomenna. Tuon kaiken itsestäni takasin sun luokse.',
      'Mä rakastan sua enemmän ku viikko sit — ja viikko sit rakastin sua jo enemmän ku koskaan.'
    ],
    signature: 'Yks yö enää ♡'
  },
  {
    n: 8,
    date: '2026-05-06',
    label: 'ke 6.5.',
    type: 'homecoming',
    title: 'Tänään',
    photo: 'images/IMG-20260420-WA0000.jpg',
    paragraphs: [
      'Tänään.',
      'Lentokentällä nähdään ja halataan. Ja sit taas yhdessä nauretaan.'
    ],
    signature: 'Pian ♡'
  }
];

const codes = {
  'huomenta': {
    title: 'Hyvää huomenta, kaunein',
    paragraphs: [
      'Toivottavasti sait nukuttua.',
      'Kunpa saisin halata sua just nyt.',
      'Tästä tulee hyvä päivä',
      'Ainakin on yks vähemmän jäljellä. Sit oon taas siellä.'
    ],
    signature: '♡'
  },
  'ikava': {
    title: 'Mullaki on ikävä',
    paragraphs: [
      'Joka hetki.',
      'En oo kertaakaan unohtanu sua tällä reissulla — en silloin ku syön, en silloin ku puhun jonku kans, en silloin ku yritän nukkua.',
      'Sä oot mun mielessä koko ajan.',
      'Mä lupaan et muutaman päivän päästä mä halaan sua niin pitkään et jalat menee puuduksiin.'
    ],
    signature: 'Aina sun ♡'
  },
  'huonopaiva': {
    title: 'Hei rakas',
    paragraphs: [
      'Jos sä luit tän, sulla on huono päivä. Olisin halunnu olla sun vieressä.',
      'Hengitä syvään ja rauhassa ja laita mun paita päälle. Ei ole mitään hätää, lupaan sen.',
      'Mä rakastan sua just tollaisena, tänään, huomenna ja aina, ihan riippumatta siitä miten päivä menee.',
      'Sä selviät mistä vaan, lupaan sen.',
      'Voit koska vaan soittaa mulle.'
    ],
    signature: '♡'
  }
};

const codeRingMap = { huomenta: '8', ikava: '9', huonopaiva: '10' };

const wrongAnswers = [
  'hmm, ei kuulosta tutulta',
  'ei oo se. yritä uudestaan, mä uskon suhun',
  'lähellä — tai siis ei ehkä lähellä',
  'väärin. mut sä oot silti maailman kaunein',
  'plus pisteitä yritteliäisyydestä — mut ei',
  'veikkaus hylätty, kassa kiinni',
  'ei se sanonu noin',
  'olisko vihjeissä apua? 👀',
  'kokeile vielä, mä jään tähän odottamaan',
  'no ei tää nyt ihan ollu sitä',
  'ei. mut mä rakastan sua silti.',
  'väärä, mut hauska yritys',
  'kaks mummoa meni mustikkaan, seuraavalla osuu',
  'ei nyt mut sun aivoissa liikkuu jotain'
];
