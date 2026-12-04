import type { Locale } from '../i18n/content'

// Architecture of the home monitoring setup. Self-contained SVG (styles
// inside), so the same markup also renders as a standalone image.
// Deliberately high level: no addresses, network names or device models
// beyond what the post itself names.

type Labels = {
  title: string
  internet: string
  lan: string
  legendData: string
  legendRemote: string
  legendReport: string
  phone: [string, string]
  openData: [string, string]
  isp: [string, string]
  gateway: [string, string]
  meter: [string, string]
  p1: [string, string]
  server: [string, string]
  collector: [string, string]
  ha: [string, string]
  netwatch: [string, string]
  claude: [string, string]
  influx: [string, string]
  grafana: [string, string]
  pc: [string, string]
  vpn: string
  fiber: string
  https: string
  han: string
  csv: [string, string]
}

const LABELS: Record<Locale, Labels> = {
  fi: {
    title: 'Kotipalvelimen arkkitehtuuri: energia- ja verkkoseuranta',
    internet: 'INTERNET',
    lan: 'KOTIVERKKO · UNIFI',
    legendData: 'data',
    legendRemote: 'etäkäyttö',
    legendReport: 'raportti',
    phone: ['Puhelin', 'SSH-asiakas'],
    openData: ['Avoin data', 'sää · pörssisähkö'],
    isp: ['Valokuituoperaattori', 'internetyhteys'],
    gateway: ['UniFi-reititin', 'palomuuri · Teleport-VPN'],
    meter: ['Sähkömittari', 'HAN-portti'],
    p1: ['HomeWizard P1', 'paikallinen API'],
    server: ['Vanha Intel Mac · Linux Mint', 'Docker-kontit · akun latausraja (applesmc-next)'],
    collector: ['Keräin', 'Python · 10 s'],
    ha: ['Home Assistant', 'integraatiot'],
    netwatch: ['Verkkovahti', 'katkot · juurisyyt'],
    claude: ['Claude Code', 'tmux-ikkunat'],
    influx: ['InfluxDB', 'aikasarjat'],
    grafana: ['Grafana', 'dashboardit'],
    pc: ['Pääkone', 'SSH · tmux'],
    vpn: 'Teleport-VPN',
    fiber: 'valokuitu',
    https: 'HTTPS',
    han: 'HAN',
    csv: ['CSV-raportti', 'katkoista'],
  },
  en: {
    title: 'Home server architecture: energy and network monitoring',
    internet: 'INTERNET',
    lan: 'HOME NETWORK · UNIFI',
    legendData: 'data',
    legendRemote: 'remote access',
    legendReport: 'report',
    phone: ['Phone', 'SSH client'],
    openData: ['Open data', 'weather · spot price'],
    isp: ['Fiber provider', 'internet uplink'],
    gateway: ['UniFi gateway', 'firewall · Teleport VPN'],
    meter: ['Electricity meter', 'HAN port'],
    p1: ['HomeWizard P1', 'local API'],
    server: ['Old Intel Mac · Linux Mint', 'Docker containers · battery charge limit (applesmc-next)'],
    collector: ['Collector', 'Python · 10 s'],
    ha: ['Home Assistant', 'integrations'],
    netwatch: ['Net watch', 'outages · root causes'],
    claude: ['Claude Code', 'tmux windows'],
    influx: ['InfluxDB', 'time series'],
    grafana: ['Grafana', 'dashboards'],
    pc: ['Main computer', 'SSH · tmux'],
    vpn: 'Teleport VPN',
    fiber: 'fiber',
    https: 'HTTPS',
    han: 'HAN',
    csv: ['CSV report', 'of outages'],
  },
}

const STYLE = `
.dg-bg{fill:#05050a}
.dg-zone{fill:rgba(0,255,242,.025);stroke:rgba(0,255,242,.35);stroke-width:1.2;stroke-dasharray:6 5}
.dg-zone-label{fill:#00fff2;font:600 12px 'JetBrains Mono',monospace;letter-spacing:.16em}
.dg-box{fill:#0d0f1c;stroke:rgba(0,255,242,.55);stroke-width:1.3}
.dg-box-accent{fill:#140a1c;stroke:#ff2bd6;stroke-width:1.3}
.dg-box-ext{fill:#0b0c17;stroke:rgba(138,147,173,.55);stroke-width:1.2}
.dg-server{fill:rgba(124,58,255,.07);stroke:#7c3aff;stroke-width:1.5}
.dg-title{fill:#e7f6ff;font:600 14px 'JetBrains Mono',monospace}
.dg-sub{fill:#8a93ad;font:400 11.5px 'JetBrains Mono',monospace}
.dg-server-title{fill:#e7f6ff;font:700 15px 'Orbitron','JetBrains Mono',monospace;letter-spacing:.04em}
.dg-edge{fill:none;stroke:#00fff2;stroke-width:1.6}
.dg-edge-remote{fill:none;stroke:#ff2bd6;stroke-width:1.6}
.dg-edge-report{fill:none;stroke:#ff2bd6;stroke-width:1.5;stroke-dasharray:5 4}
.dg-edge-label{fill:#8a93ad;font:500 11px 'JetBrains Mono',monospace}
.dg-edge-label-remote{fill:#ff8ae8;font:500 11px 'JetBrains Mono',monospace}
`

function Node({
  x,
  y,
  w,
  h = 58,
  label,
  variant = 'box',
}: {
  x: number
  y: number
  w: number
  h?: number
  label: [string, string]
  variant?: 'box' | 'box-accent' | 'box-ext'
}) {
  return (
    <g>
      <rect className={`dg-${variant}`} x={x} y={y} width={w} height={h} rx={3} />
      <text className="dg-title" x={x + w / 2} y={y + 25} textAnchor="middle">
        {label[0]}
      </text>
      <text className="dg-sub" x={x + w / 2} y={y + 43} textAnchor="middle">
        {label[1]}
      </text>
    </g>
  )
}

export default function ArchitectureDiagram({ locale }: { locale: Locale }) {
  const l = LABELS[locale]
  return (
    <svg
      className="arch-diagram"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 580"
      role="img"
      aria-labelledby={`arch-title-${locale}`}
    >
      <title id={`arch-title-${locale}`}>{l.title}</title>
      <style>{STYLE}</style>
      <defs>
        <marker id="dg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#00fff2" />
        </marker>
        <marker id="dg-arrow-m" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#ff2bd6" />
        </marker>
      </defs>

      <rect className="dg-bg" x="0" y="0" width="1000" height="580" />

      {/* legend + internet zone label */}
      <text className="dg-zone-label" x="30" y="24">{l.internet}</text>
      <g transform="translate(640 20)">
        <line className="dg-edge" x1="0" y1="0" x2="24" y2="0" />
        <text className="dg-edge-label" x="30" y="4">{l.legendData}</text>
        <line className="dg-edge-remote" x1="90" y1="0" x2="114" y2="0" />
        <text className="dg-edge-label" x="120" y="4">{l.legendRemote}</text>
        <line className="dg-edge-report" x1="240" y1="0" x2="264" y2="0" />
        <text className="dg-edge-label" x="270" y="4">{l.legendReport}</text>
      </g>

      {/* outside the home network */}
      <Node x={30} y={36} w={200} h={60} label={l.phone} variant="box-accent" />
      <Node x={400} y={36} w={200} h={60} label={l.openData} variant="box-ext" />
      <Node x={770} y={36} w={200} h={60} label={l.isp} variant="box-ext" />

      {/* home network */}
      <rect className="dg-zone" x="15" y="130" width="970" height="435" rx="4" />
      <text className="dg-zone-label" x="32" y="154">{l.lan}</text>

      <Node x={365} y={172} w={270} h={60} label={l.gateway} />
      <Node x={30} y={290} w={175} label={l.meter} variant="box-ext" />
      <Node x={30} y={400} w={175} label={l.p1} />
      <Node x={800} y={455} w={170} label={l.pc} variant="box-accent" />

      {/* the server */}
      <rect className="dg-server" x="230" y="268" width="540" height="277" rx="4" />
      <text className="dg-server-title" x="248" y="294">{l.server[0]}</text>
      <text className="dg-sub" x="248" y="314">{l.server[1]}</text>

      <Node x={245} y={335} w={155} label={l.collector} />
      <Node x={420} y={335} w={155} label={l.ha} />
      <Node x={595} y={335} w={155} label={l.netwatch} />
      <Node x={245} y={455} w={155} label={l.claude} variant="box-accent" />
      <Node x={420} y={455} w={155} label={l.influx} />
      <Node x={595} y={455} w={155} label={l.grafana} />

      {/* edges: internet -> gateway */}
      <path className="dg-edge-remote" d="M130 96 V202 H363" markerEnd="url(#dg-arrow-m)" />
      <text className="dg-edge-label-remote" x="142" y="194">{l.vpn}</text>
      <path className="dg-edge" d="M500 96 V170" markerEnd="url(#dg-arrow)" />
      <text className="dg-edge-label" x="508" y="118">{l.https}</text>
      <path className="dg-edge" d="M770 66 H700 V202 H637" markerEnd="url(#dg-arrow)" />
      <text className="dg-edge-label" x="708" y="112">{l.fiber}</text>

      {/* gateway -> server */}
      <path className="dg-edge" d="M500 232 V266" markerEnd="url(#dg-arrow)" />

      {/* meter -> P1 -> collector */}
      <path className="dg-edge" d="M117 350 V398" markerEnd="url(#dg-arrow)" />
      <text className="dg-edge-label" x="127" y="379">{l.han}</text>
      <path className="dg-edge" d="M205 430 H222 V364 H243" markerEnd="url(#dg-arrow)" />

      {/* sources -> InfluxDB -> Grafana */}
      <path className="dg-edge" d="M322 393 V424 H475 V453" markerEnd="url(#dg-arrow)" />
      <path className="dg-edge" d="M497 393 V453" markerEnd="url(#dg-arrow)" />
      <path className="dg-edge" d="M672 393 V424 H525 V453" markerEnd="url(#dg-arrow)" />
      <path className="dg-edge" d="M575 484 H593" markerEnd="url(#dg-arrow)" />

      {/* main computer -> server over SSH */}
      <path className="dg-edge-remote" d="M800 494 H772" markerEnd="url(#dg-arrow-m)" />

      {/* outage report from Grafana to the fiber provider */}
      <path className="dg-edge-report" d="M750 470 H785 V98" markerEnd="url(#dg-arrow-m)" />
      <text className="dg-edge-label-remote" x="794" y="296">{l.csv[0]}</text>
      <text className="dg-edge-label-remote" x="794" y="311">{l.csv[1]}</text>
    </svg>
  )
}
