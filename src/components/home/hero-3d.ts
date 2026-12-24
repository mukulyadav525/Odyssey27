import { LinearFilter, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, TextureLoader, Vector2, WebGLRenderer } from "three";

const halfAngleTangent = Math.tan((15 * Math.PI) / 180);
const roofAspect = 3584 / 958;
const elephantAspect = 1250 / 887;

export async function createHeroScene(canvas: HTMLCanvasElement) {
  const loader = new TextureLoader();
  const [roofsMap, elephantMap] = await Promise.all(["/img/roofs.webp", "/img/elephant.webp"].map((url) => loader.loadAsync(url)));
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.5, 200);
  const addLayer = (map: typeof roofsMap, order: number, opacity = 1) => {
    map.colorSpace = SRGBColorSpace;
    map.minFilter = LinearFilter;
    const mesh = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map, opacity, transparent: true, depthTest: false }));
    mesh.renderOrder = order;
    scene.add(mesh);
    return mesh;
  };
  const frontRoofs = addLayer(roofsMap, 1);
  const roofLight = { value: 0 };
  // Keep the same roof geometry as the camera moves into the sandstone light.
  frontRoofs.material.onBeforeCompile = (shader) => {
    shader.uniforms.roofLight = roofLight;
    shader.fragmentShader = "uniform float roofLight;\n" + shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
      float roofLuminance = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
      vec3 sandstone = vec3(0.16, 0.105, 0.05) + roofLuminance * vec3(0.94, 0.81, 0.64);
      diffuseColor.rgb = mix(diffuseColor.rgb, sandstone, roofLight);`,
    );
  };
  const elephants = [-1, 1].map((side) => ({ side, mesh: addLayer(elephantMap, 2) }));
  const pointer = new Vector2();
  const easedPointer = new Vector2();
  let progress = 0;

  const viewAt = (depth: number) => ({ height: 2 * depth * halfAngleTangent, width: 2 * depth * halfAngleTangent * camera.aspect });
  const placeRoofs = (mesh: Mesh, depth: number, widthShare: number, minimumHeight: number, lift: number) => {
    const view = viewAt(depth);
    const width = Math.max(view.width * widthShare, view.height * minimumHeight * roofAspect);
    mesh.scale.set(width, width / roofAspect, 1);
    mesh.position.set(0, -view.height / 2 + width / roofAspect / 2 + view.height * lift, -depth);
  };
  const layout = () => {
    const { clientWidth, clientHeight } = canvas;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    placeRoofs(frontRoofs, 26, 1.06, 0.4, -0.015);
    const view = viewAt(13);
    const width = Math.min(view.width * 0.205, view.height * 0.42);
    for (const { side, mesh } of elephants) {
      mesh.scale.set(side * width, width / elephantAspect, 1);
      mesh.material.side = 2;
      mesh.position.set(side * (view.width / 2 - width * 0.44), -view.height / 2 + width / elephantAspect / 2 + view.height * 0.045, -13);
    }
  };

  renderer.setAnimationLoop(() => {
    easedPointer.lerp(pointer, 0.05);
    const travel = 1 - (1 - progress) ** 2;
    camera.position.set(easedPointer.x * 0.42, easedPointer.y * 0.2 + travel * 1.9, -travel * 5.1);
    renderer.render(scene, camera);
  });

  const followPointer = (event: PointerEvent) => pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
  const resizer = new ResizeObserver(layout);
  resizer.observe(canvas);
  addEventListener("pointermove", followPointer, { passive: true });

  return {
    setProgress(value: number, light: number) {
      progress = value;
      roofLight.value = light;
      frontRoofs.material.opacity = 1 - light * 0.16;
      for (const { mesh } of elephants) mesh.material.opacity = 1 - light;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      resizer.disconnect();
      removeEventListener("pointermove", followPointer);
      for (const mesh of [frontRoofs, ...elephants.map((elephant) => elephant.mesh)]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      roofsMap.dispose();
      elephantMap.dispose();
      renderer.dispose();
    },
  };
}
