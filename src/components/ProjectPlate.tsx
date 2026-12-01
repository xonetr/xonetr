const motifs=[
  <g key="interface">
    <rect x="20" y="18" width="200" height="114"/>
    <path d="M20 36h200"/>
    <circle cx="30" cy="27" r="1.7"/>
    <circle cx="38" cy="27" r="1.7"/>
    <rect x="34" y="50" width="70" height="58"/>
    <path d="M116 50h88M116 62h64M116 74h78M116 86h52"/>
    <rect x="116" y="96" width="34" height="12"/>
  </g>,
  <g key="trend">
    <path d="M22 128h196M22 22v106"/>
    <path d="M42 108V84M70 108V60M98 108V92M126 108V46M154 108V70M182 108V34M210 108V54"/>
    <path d="M42 78 70 54 98 80 126 40 154 64 182 28 210 48"/>
    <circle cx="126" cy="40" r="2.4"/>
    <circle cx="182" cy="28" r="2.4"/>
  </g>,
  <g key="network">
    <path d="M40 42 94 30 140 64 198 44 176 108 110 118 54 96Z"/>
    <path d="M40 42 110 118M94 30 176 108M140 64 54 96M198 44 94 30"/>
    <circle cx="40" cy="42" r="2.4"/>
    <circle cx="94" cy="30" r="2.4"/>
    <circle cx="140" cy="64" r="2.4"/>
    <circle cx="198" cy="44" r="2.4"/>
    <circle cx="176" cy="108" r="2.4"/>
    <circle cx="110" cy="118" r="2.4"/>
    <circle cx="54" cy="96" r="2.4"/>
  </g>,
  <g key="signal">
    <path d="M28 124a92 92 0 0 1 184 0"/>
    <path d="M54 124a66 66 0 0 1 132 0"/>
    <path d="M80 124a40 40 0 0 1 80 0"/>
    <path d="M28 124h184"/>
    <path d="M120 124V36"/>
    <circle cx="120" cy="124" r="2.4"/>
    <circle cx="120" cy="58" r="2.4"/>
  </g>,
];

export function ProjectPlate({index,category,title,image,imageAlt}:{index:number;category:string;title:string;image?:string;imageAlt?:string}){
  const number=String(index+1).padStart(2,"0");
  return <figure className={`project-plate${image?" project-plate--image":""}`} aria-hidden={image?undefined:true}>
    {image
      ? <img src={image} alt={imageAlt||`Vista del proyecto ${title}`} width="472" height="295" loading="lazy"/>
      : <>
        <svg viewBox="0 0 240 150" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="square" aria-hidden="true">{motifs[index%motifs.length]}</svg>
        <span className="project-plate__code" aria-hidden="true">PLACA {number}</span>
        <span className="project-plate__category" aria-hidden="true">{category}</span>
        <span className="project-plate__num" aria-hidden="true">{number}</span>
      </>}
  </figure>;
}
