import * as T from "three";
import land from "./land.json";

// Natural Earth 1:110m public-domain land, sampled at two-degree intervals.
function globe(lon: number, lat: number, center: number) {
  const phi = (lat * Math.PI) / 180,
    theta = ((lon - center) * Math.PI) / 180;
  return new T.Vector3(
    Math.cos(phi) * Math.sin(theta),
    Math.sin(phi),
    Math.cos(phi) * Math.cos(theta),
  );
}

function letters(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 300;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.font = "bold " + (text.length > 2 ? 84 : 268) + "px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 320, 156, 620);
  const pixels = ctx.getImageData(0, 0, 640, 300).data;
  const dots: number[] = [];
  for (let i = 0; i < pixels.length; i += 4)
    if (pixels[i + 3] > 100) dots.push(i / 4);
  return dots;
}

export function particles(
  title: string,
  mark: string,
  coords: [[number, number], [number, number]] = [
    [0, 45],
    [30, 15],
  ],
) {
  const [from, to] = coords;
  const center = from[0] + (((to[0] - from[0] + 540) % 360) - 180) / 2;
  const group = new T.Group();
  const name = letters(title),
    logo = letters(mark);
  const position = [],
    start = [],
    end = [],
    dust = [];
  function sample(pixels: number[], scale: number) {
    const i = pixels[Math.floor(Math.random() * pixels.length)];
    return [
      ((i % 640) - 320) * scale,
      (150 - Math.floor(i / 640)) * scale,
      Math.random() * 0.04,
    ];
  }
  for (let i = 0; i < land.length; i += 2) {
    position.push(...globe(land[i], land[i + 1], center).toArray());
    start.push(...sample(name, 0.0042));
    end.push(...sample(logo, 0.009));
    dust.push(
      (Math.random() - 0.5) * 5,
      (Math.random() - 0.5) * 4,
      Math.random() * 2 - 1,
    );
  }
  const geometry = new T.BufferGeometry();
  for (const [key, values] of Object.entries({ position, start, end, dust })) {
    geometry.setAttribute(key, new T.Float32BufferAttribute(values, 3));
  }
  const uniforms = {
    intro: { value: 0 },
    earth: { value: 0 },
    mark: { value: 0 },
    clock: { value: 0 },
    size: { value: 3 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 start,end,dust;
      uniform float intro,earth,mark,clock,size;
      varying vec3 color;
      void main(){
        vec3 d=dust+vec3(.08*sin(clock+dust.y),.1*cos(clock+dust.x),0.);
        vec3 p=mix(d,start,intro);
        p=mix(p,position,earth);
        p=mix(p,end,mark);
        float light=max(intro,max(earth,mark));
        color=mix(vec3(.32,.64,1.),vec3(1.,.44,.12),max(max(mark,intro),step(.75,dust.z)));
        color*=mix(.22+.15*sin(clock+dust.x*5.),.95,light);
        gl_PointSize=size*mix(.55,1.,light);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `varying vec3 color;void main(){
      float a=1.-smoothstep(.16,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(color,a);
    }`,
  });
  const points = new T.Points(geometry, material);
  points.frustumCulled = false;
  group.add(points);
  const globeGroup = new T.Group();
  group.add(globeGroup);
  globeGroup.add(
    new T.Mesh(
      new T.SphereGeometry(0.987, 48, 32),
      new T.MeshBasicMaterial({ color: 0x081524 }),
    ),
  );
  globeGroup.add(
    new T.Mesh(
      new T.SphereGeometry(0.994, 36, 18),
      new T.MeshBasicMaterial({ color: 0x193045, wireframe: true }),
    ),
  );
  const a = globe(...from, center),
    b = globe(...to, center);
  const route = new T.QuadraticBezierCurve3(
    a,
    new T.Vector3(0.48, 0.32, 1.6),
    b,
  );
  const amber = new T.MeshBasicMaterial({ color: 0xff873b });
  globeGroup.add(
    new T.Mesh(new T.TubeGeometry(route, 48, 0.006, 6, false), amber),
  );
  const pulse = new T.Mesh(new T.SphereGeometry(0.028), amber);
  globeGroup.add(pulse);
  for (const p of [a, b]) {
    const pin = pulse.clone();
    pin.position.copy(p);
    globeGroup.add(pin);
  }
  return { group, uniforms, globeGroup, route, pulse };
}
