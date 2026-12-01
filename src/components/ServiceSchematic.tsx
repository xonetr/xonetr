const schematics=[
  <g key="web">
    <rect x="16" y="14" width="188" height="92"/>
    <path d="M16 30h188"/>
    <circle cx="25" cy="22" r="1.6"/>
    <circle cx="32" cy="22" r="1.6"/>
    <rect x="28" y="42" width="56" height="52"/>
    <path d="M98 42h92M98 54h68M98 66h82M98 78h50"/>
    <path d="M28 84h56M116 90h30"/>
  </g>,
  <g key="app">
    <rect x="72" y="8" width="76" height="104"/>
    <path d="M72 22h76M72 98h76"/>
    <rect x="84" y="32" width="52" height="22"/>
    <path d="M84 62h52M84 70h36M84 82h44"/>
    <circle cx="110" cy="104" r="1.5"/>
    <path d="M160 24h44M160 24v72M160 96h44"/>
  </g>,
  <g key="system">
    <rect x="16" y="18" width="56" height="38"/>
    <rect x="148" y="18" width="56" height="38"/>
    <rect x="82" y="66" width="56" height="38"/>
    <path d="M72 37h76M44 56v29h38M176 56v29h-38"/>
    <circle cx="44" cy="37" r="2"/>
    <circle cx="176" cy="37" r="2"/>
    <circle cx="110" cy="85" r="2"/>
    <path d="M26 28h20M26 36h12M94 76h32M94 84h20"/>
  </g>,
];

export function ServiceSchematic({index,number}:{index:number;number:string}){
  return <div className="service-schematic" aria-hidden="true">
    <svg viewBox="0 0 220 120" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="square">
      {schematics[index%schematics.length]}
    </svg>
    <span className="service-schematic__label">ESQUEMA {number}</span>
  </div>;
}
