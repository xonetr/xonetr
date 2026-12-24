import {useEffect,useRef,useState} from "react";
import * as THREE from "three";
import {SVGLoader} from "three/examples/jsm/loaders/SVGLoader.js";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";
import {bottomPath,starPath,topPath} from "./xonetrMark";

type Stops=[number,string][];
type Gradient={from:[number,number];to:[number,number];stops:Stops};
/* Desvío de una pieza respecto del logo armado: posición, giro, escala y opacidad. */
type Offset=[x:number,y:number,z:number,turn:number,scale:number,opacity:number];
type Shot={side:number;turn:number;tilt:number;rings:number;pieces:[Offset,Offset,Offset]};

const HOME:Offset=[0,0,0,0,1,1];
const AWAY=(x:number,y:number):Offset=>[x,y,-7,0,1,.12];

const LABELS:Record<string,string>={hero:"Sistema en línea",about:"Vista de perfil",top:"Módulo 01",bottom:"Módulo 02",star:"Núcleo"};

/* Un encuadre por panel. `side` es la posición horizontal en escritorio (-1 izquierda, 1 derecha).
   Los desvíos "centrados" llevan la pieza protagonista al medio del encuadre. */
function shots(center:THREE.Vector3[]):Record<string,Shot>{
  const focus=(i:number,turn:number,scale:number):Offset=>[-center[i].x,-center[i].y,1,turn,scale,1];
  return {
    hero:{side:.46,turn:-.15,tilt:0,rings:1,pieces:[HOME,HOME,HOME]},
    about:{side:-.48,turn:.75,tilt:.18,rings:1,pieces:[HOME,HOME,HOME]},
    top:{side:.46,turn:-.35,tilt:.12,rings:.25,pieces:[focus(0,.25,1.08),AWAY(5,-5),[-5,-4,-5,0,1,.3]]},
    bottom:{side:.46,turn:.35,tilt:-.1,rings:.25,pieces:[AWAY(-5,5),focus(1,-.25,1.08),[5,4,-5,0,1,.3]]},
    star:{side:.46,turn:0,tilt:0,rings:.8,pieces:[AWAY(-4,5),AWAY(4,-5),focus(2,0,3.3)]},
  };
}

/* Pinta cada vértice siguiendo el degradado del SVG original. */
function paint(geometry:THREE.BufferGeometry,{from,to,stops}:Gradient){
  const position=geometry.getAttribute("position"),colors=new Float32Array(position.count*3);
  const dx=to[0]-from[0],dy=to[1]-from[1],color=new THREE.Color(),next=new THREE.Color();
  for(let i=0;i<position.count;i++){
    const t=THREE.MathUtils.clamp(((position.getX(i)-from[0])*dx+(position.getY(i)-from[1])*dy)/(dx*dx+dy*dy),0,1);
    const end=Math.max(1,stops.findIndex(stop=>stop[0]>=t)),[a,first]=stops[end-1],[b,second]=stops[end];
    color.set(first).lerp(next.set(second),(t-a)/(b-a));
    colors.set([color.r,color.g,color.b],i*3);
  }
  geometry.setAttribute("color",new THREE.BufferAttribute(colors,3));
}

function piece(d:string,depth:number,gradient:Gradient,scan:{value:number}){
  const data=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const geometry=new THREE.ExtrudeGeometry(data.paths.flatMap(path=>path.toShapes()),{depth,bevelThickness:14,bevelSize:5,bevelSegments:5,curveSegments:14});
  paint(geometry,gradient);
  // El SVG tiene la Y hacia abajo: se gira 180° sobre X en lugar de reflejar, para no invertir las caras.
  geometry.translate(-500,-400,-depth/2).rotateX(Math.PI).scale(.01,.01,.01);
  geometry.computeBoundingBox();
  const center=geometry.boundingBox!.getCenter(new THREE.Vector3());
  geometry.translate(-center.x,-center.y,-center.z);
  const material=new THREE.MeshPhysicalMaterial({vertexColors:true,metalness:.45,roughness:.24,clearcoat:1,clearcoatRoughness:.15,emissive:"#232a8f",emissiveIntensity:.28,transparent:true});
  material.onBeforeCompile=shader=>{
    shader.uniforms.scan=scan;
    shader.fragmentShader="uniform float scan;\n"+shader.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.25,.9,1.)*pow(max(0.,sin(vViewPosition.y*.7+scan)),40.)*1.1;");
  };
  const mesh=new THREE.Mesh(geometry,material),edges=new THREE.EdgesGeometry(geometry,30);
  const line=(opacity:number)=>new THREE.LineSegments(edges,new THREE.LineBasicMaterial({color:"#7df3ff",transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false}));
  const wire=line(.7),echo=line(.16);
  echo.position.z=-1.8;
  mesh.add(wire,echo);
  return {mesh,center,wire,echo};
}

/* Lienzo fijo detrás de la historia: el logo cambia de encuadre según el panel que se está leyendo. */
export default function Scene3D(){
  const hostRef=useRef<HTMLDivElement>(null);
  const labelRef=useRef<HTMLSpanElement>(null);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    const host=hostRef.current,story=host?.parentElement;if(!host||!story)return;
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{setFailed(true);return}
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
    renderer.toneMapping=THREE.NeutralToneMapping;
    host.prepend(renderer.domElement);

    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,200),rig=new THREE.Group(),logo=new THREE.Group();
    const pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromScene(new RoomEnvironment(),.04);
    scene.environment=environment.texture;scene.environmentIntensity=.55;

    const scan={value:0};
    const parts=[
      piece(topPath,80,{from:[250,140],to:[424,195],stops:[[0,"#e8e7f4"],[.35,"#c4c6f6"],[.7,"#9aa2fa"],[1,"#5f6bff"]]},scan),
      piece(bottomPath,80,{from:[520,520],to:[685,613],stops:[[0,"#5f6bff"],[.21,"#9ea6fa"],[.51,"#bcc0f7"],[.8,"#d6d6f4"],[1,"#ebe9f5"]]},scan),
      piece(starPath,46,{from:[405,330],to:[570,495],stops:[[0,"#e6e6fb"],[.5,"#a3aaf8"],[1,"#6f7bff"]]},scan),
    ];
    logo.add(...parts.map(part=>part.mesh));
    const SHOTS=shots(parts.map(part=>part.center));

    const ringMaterial=new THREE.MeshBasicMaterial({color:"#8d93ff",transparent:true,opacity:.3});
    const rings=[[6.4,1.15,.25],[7.6,1.35,-.5]].map(([radius,x,y])=>{
      const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.014,6,180),ringMaterial);
      ring.rotation.set(x,y,0);
      const moon=new THREE.Mesh(new THREE.SphereGeometry(.11,16,16),new THREE.MeshBasicMaterial({color:"#e6e6fb"}));
      moon.position.x=radius;ring.add(moon);rig.add(ring);
      return ring;
    });

    const dots=new Float32Array(700*3);
    for(let i=0;i<700;i++){
      const point=new THREE.Vector3().randomDirection().multiplyScalar(14+Math.random()*26);
      dots.set([point.x,point.y,-Math.abs(point.z)],i*3);
    }
    const dustGeometry=new THREE.BufferGeometry();dustGeometry.setAttribute("position",new THREE.BufferAttribute(dots,3));
    const dust=new THREE.Points(dustGeometry,new THREE.PointsMaterial({color:"#aab0ff",size:.09,transparent:true,opacity:.7}));

    const grid=new THREE.Mesh(new THREE.PlaneGeometry(160,120),new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      uniforms:{travel:{value:0},color:{value:new THREE.Color("#3f7dff")}},
      vertexShader:"varying vec3 vWorld;void main(){vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
      fragmentShader:"uniform float travel;uniform vec3 color;varying vec3 vWorld;void main(){vec2 p=vec2(vWorld.x,vWorld.z-travel)/3.;vec2 g=abs(fract(p-.5)-.5)/fwidth(p);float line=1.-min(min(g.x,g.y),1.);float fade=1.-smoothstep(6.,62.,length(vWorld.xz));gl_FragColor=vec4(color,line*fade*.6);}",
    }));
    grid.rotation.x=-Math.PI/2;

    const marks:number[]=[];
    for(let i=0;i<144;i++){
      const angle=i/144*Math.PI*2,end=i%12?8.55:9;
      marks.push(Math.cos(angle)*8.3,Math.sin(angle)*8.3,0,Math.cos(angle)*end,Math.sin(angle)*end,0);
    }
    const dialGeometry=new THREE.BufferGeometry();dialGeometry.setAttribute("position",new THREE.Float32BufferAttribute(marks,3));
    const dial=new THREE.LineSegments(dialGeometry,new THREE.LineBasicMaterial({color:"#7df3ff",transparent:true,opacity:.3}));
    const arc=new THREE.Mesh(new THREE.TorusGeometry(8,.03,6,90,Math.PI*.55),new THREE.MeshBasicMaterial({color:"#7df3ff",transparent:true,opacity:.6}));
    dial.position.z=arc.position.z=-2.5;rig.add(dial,arc);

    const key=new THREE.DirectionalLight("#ffffff",1.6);key.position.set(-5,7,9);
    const rim=new THREE.DirectionalLight("#2fd8ff",2.6);rim.position.set(8,-4,2);
    rig.add(logo);scene.add(rig,dust,grid,key,rim);

    // Estado actual aplanado [lado, giro, inclinación, anillos, 3×6 piezas]; arranca disperso para armarse.
    const flat=(shot:Shot)=>[shot.side,shot.turn,shot.tilt,shot.rings,...shot.pieces.flat()];
    const current=flat(SHOTS.hero);
    if(!reduced){current.splice(4,6,-7,5,0,-1.4,1,0);current.splice(10,6,7,-5,0,1.4,1,0);current.splice(16,6,0,0,4,-3,0,0)}

    const pointer={x:0,y:0},drag={x:0,y:0,lastX:0,lastY:0,active:false};
    let held=false,frame=0,visible=false,mobile=false,halfWidth=10,halfHeight=8,step=0,shown=-1;
    const timer=new THREE.Timer();

    const target=()=>{
      const panels=Array.from(story.querySelectorAll<HTMLElement>("[data-shot]"));
      const middle=window.innerHeight/2;
      const centers=panels.map(panel=>{const box=panel.getBoundingClientRect();return box.top+box.height/2});
      let index=0;
      while(index<centers.length-1&&centers[index+1]<=middle)index++;
      const from=flat(SHOTS[panels[index]?.dataset.shot??"hero"]??SHOTS.hero);
      const next=panels[index+1];
      step=next&&(middle-centers[index])/(centers[index+1]-centers[index])>.5?index+1:index;
      if(step!==shown&&panels[step]){
        shown=step;host.dataset.step=String(step);
        if(labelRef.current)labelRef.current.textContent=LABELS[panels[step].dataset.shot??"hero"]??"";
      }
      if(!next||middle<=centers[index])return from;
      const to=flat(SHOTS[next.dataset.shot??"hero"]??SHOTS.hero);
      const t=THREE.MathUtils.smoothstep((middle-centers[index])/(centers[index+1]-centers[index]),.2,.8);
      return from.map((value,i)=>THREE.MathUtils.lerp(value,to[i],t));
    };

    const render=()=>{
      timer.update();
      const time=reduced?0:timer.getElapsed(),delta=timer.getDelta();
      // Suavizado por tiempo: dura lo mismo en un equipo lento que en uno rápido.
      const ease=(speed:number)=>reduced?1:1-Math.exp(-speed*delta);
      const goal=target();
      if(held){goal[4]-=1.4;goal[5]+=1.1;goal[10]+=1.4;goal[11]-=1.1;goal[18]+=3;goal[19]-=Math.PI;goal[20]*=1.3}
      for(let i=0;i<current.length;i++)current[i]+=(goal[i]-current[i])*ease(3.6);
      if(!drag.active){drag.x*=1-ease(1.2);drag.y*=1-ease(1.2)}

      const [side,turn,tilt,ringOpacity]=current;
      parts.forEach(({mesh,center,wire,echo},i)=>{
        const [x,y,z,spin,scale,opacity]=current.slice(4+i*6,10+i*6);
        mesh.position.set(center.x+x,center.y+y,center.z+z);
        mesh.rotation.y=spin;
        mesh.scale.setScalar(scale*(i===2?1+Math.sin(time*1.8)*.04:1));
        mesh.material.opacity=THREE.MathUtils.clamp(opacity,0,1);
        mesh.material.depthWrite=opacity>.9;
        wire.material.opacity=.7*mesh.material.opacity;echo.material.opacity=.16*mesh.material.opacity;
      });
      rig.position.set(mobile?0:side*halfWidth,mobile?halfHeight*.4:0,0);
      logo.rotation.y+=(turn+drag.x+(reduced?0:pointer.x*.28+Math.sin(time*.55)*.2)-logo.rotation.y)*ease(5);
      logo.rotation.x+=(tilt+drag.y+(reduced?0:pointer.y*.16)-logo.rotation.x)*ease(5);
      logo.position.y=Math.sin(time*.9)*.16;
      ringMaterial.opacity=.3*ringOpacity;
      scan.value=reduced?1.2:time*1.6;
      grid.material.uniforms.travel.value=time*2+window.scrollY*.012;
      dial.rotation.z=time*.05;arc.rotation.z=-time*.35;
      rings.forEach((ring,i)=>{ring.rotation.z=time*(i?-.12:.18)+i*2;ring.visible=ringOpacity>.05});
      dust.rotation.z=time*.008;
      dust.position.y=window.scrollY*.0015;
      renderer.render(scene,camera);
    };
    const loop=()=>{render();frame=requestAnimationFrame(loop)};
    // Con movimiento reducido no hay bucle: se dibuja solo cuando algo cambia.
    const redraw=()=>{if(reduced&&visible){cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}};

    const resize=new ResizeObserver(()=>{
      const {clientWidth:width,clientHeight:height}=host;if(!width||!height)return;
      renderer.setSize(width,height,false);
      camera.aspect=width/height;mobile=width<900;
      // Distancia para que el logo (≈9,8 × 7,8) ocupe la parte prevista de la pantalla.
      const tangent=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
      const [wide,tall]=mobile?[.7,.34]:[.4,.64];
      camera.position.z=Math.max(9.8/(wide*2*tangent*camera.aspect),7.8/(tall*2*tangent));
      halfHeight=camera.position.z*tangent;halfWidth=halfHeight*camera.aspect;
      grid.position.y=-halfHeight*(mobile?.22:.9);
      camera.updateProjectionMatrix();redraw();
    });
    resize.observe(host);
    const onScreen=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;cancelAnimationFrame(frame);
      if(visible){if(reduced)redraw();else loop()}
    });
    onScreen.observe(story);

    const down=(event:PointerEvent)=>{held=true;drag.active=true;drag.lastX=event.clientX;drag.lastY=event.clientY;host.setPointerCapture(event.pointerId);redraw()};
    const move=(event:PointerEvent)=>{
      pointer.x=event.clientX/window.innerWidth*2-1;pointer.y=event.clientY/window.innerHeight*2-1;
      if(!drag.active)return;
      drag.x+=(event.clientX-drag.lastX)*.009;drag.y=THREE.MathUtils.clamp(drag.y+(event.clientY-drag.lastY)*.005,-.8,.8);
      drag.lastX=event.clientX;drag.lastY=event.clientY;redraw();
    };
    const up=()=>{held=false;drag.active=false;redraw()};
    host.addEventListener("pointerdown",down);
    for(const name of ["pointerup","pointercancel","lostpointercapture"] as const)host.addEventListener(name,up);
    window.addEventListener("pointermove",move,{passive:true});
    window.addEventListener("scroll",redraw,{passive:true});

    return()=>{
      cancelAnimationFrame(frame);resize.disconnect();onScreen.disconnect();
      host.removeEventListener("pointerdown",down);
      for(const name of ["pointerup","pointercancel","lostpointercapture"] as const)host.removeEventListener(name,up);
      window.removeEventListener("pointermove",move);window.removeEventListener("scroll",redraw);
      scene.traverse(object=>{
        if(object instanceof THREE.Mesh||object instanceof THREE.Points||object instanceof THREE.Line){object.geometry.dispose();(object.material as THREE.Material).dispose()}
      });
      environment.dispose();pmrem.dispose();renderer.dispose();renderer.domElement.remove();
    };
  },[]);
  return <div ref={hostRef} className="x-stage" aria-hidden="true">
    {failed&&<img className="x-stage__fallback" src="/assets/xonetr-mark.svg" alt=""/>}
    <div className="x-hud"><span ref={labelRef}/><ol><li/><li/><li/><li/><li/></ol></div>
  </div>;
}
