"use client";

import type React from "react";
import { useRef, useMemo, useCallback, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

// All of Jasper's photos
export const JASPER_PHOTOS = Array.from({ length: 36 }, (_, i) =>
  `/photos/jasper-${String(i + 1).padStart(2, "0")}.jpg`
);

type ImageItem = string | { src: string; alt?: string };

interface PlaneData {
  index: number; z: number; imageIndex: number; x: number; y: number;
}

const DEFAULT_DEPTH_RANGE = 50;
const MAX_HORIZONTAL_OFFSET = 8;
const MAX_VERTICAL_OFFSET = 8;

const createClothMaterial = () => new THREE.ShaderMaterial({
  transparent: true,
  uniforms: {
    map: { value: null }, opacity: { value: 1.0 }, blurAmount: { value: 0.0 },
    scrollForce: { value: 0.0 }, time: { value: 0.0 }, isHovered: { value: 0.0 },
  },
  vertexShader: `
    uniform float scrollForce; uniform float time; uniform float isHovered;
    varying vec2 vUv; varying vec3 vNormal;
    void main() {
      vUv = uv; vNormal = normal; vec3 pos = position;
      float curveIntensity = scrollForce * 0.3;
      float distanceFromCenter = length(pos.xy);
      float curve = distanceFromCenter * distanceFromCenter * curveIntensity;
      float ripple1 = sin(pos.x * 2.0 + scrollForce * 3.0) * 0.02;
      float ripple2 = sin(pos.y * 2.5 + scrollForce * 2.0) * 0.015;
      float clothEffect = (ripple1 + ripple2) * abs(curveIntensity) * 2.0;
      float flagWave = 0.0;
      if (isHovered > 0.5) {
        float wavePhase = pos.x * 3.0 + time * 8.0;
        float dampening = smoothstep(-0.5, 0.5, pos.x);
        flagWave = sin(wavePhase) * 0.1 * dampening;
        flagWave += sin(pos.x * 5.0 + time * 12.0) * 0.03 * dampening;
      }
      pos.z -= (curve + clothEffect + flagWave);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D map; uniform float opacity; uniform float blurAmount; uniform float scrollForce;
    varying vec2 vUv; varying vec3 vNormal;
    void main() {
      vec4 color = texture2D(map, vUv);
      if (blurAmount > 0.0) {
        vec2 texelSize = vec2(0.002, 0.002) * blurAmount;
        vec4 blurred = vec4(0.0); float total = 0.0;
        for (float x = -2.0; x <= 2.0; x += 1.0) {
          for (float y = -2.0; y <= 2.0; y += 1.0) {
            vec2 offset = vec2(x, y) * texelSize;
            float weight = 1.0 / (1.0 + length(vec2(x, y)));
            blurred += texture2D(map, vUv + offset) * weight; total += weight;
          }
        }
        color = blurred / total;
      }
      float curveHighlight = abs(scrollForce) * 0.05;
      color.rgb += vec3(curveHighlight * 0.1);
      gl_FragColor = vec4(color.rgb, color.a * opacity);
    }
  `,
});

function ImagePlane({ texture, position, scale, material }: {
  texture: THREE.Texture; position: [number,number,number];
  scale: [number,number,number]; material: THREE.ShaderMaterial;
}) {
  const [isHovered, setIsHovered] = useState(false);
  useEffect(() => { if (material && texture) material.uniforms.map.value = texture; }, [material, texture]);
  useEffect(() => { if (material?.uniforms) material.uniforms.isHovered.value = isHovered ? 1 : 0; }, [material, isHovered]);
  return (
    <mesh position={position} scale={scale} material={material}
      onPointerEnter={() => setIsHovered(true)} onPointerLeave={() => setIsHovered(false)}>
      <planeGeometry args={[1, 1, 32, 32]} />
    </mesh>
  );
}

const FADE = { fadeIn: { start: 0.05, end: 0.25 }, fadeOut: { start: 0.4, end: 0.43 } };
const BLUR = { blurIn: { start: 0.0, end: 0.1 }, blurOut: { start: 0.4, end: 0.43 }, maxBlur: 6.0 };

function GalleryScene({ images, speed = 1, visibleCount = 12 }: {
  images: string[]; speed?: number; visibleCount?: number;
}) {
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const lastInteraction = useRef(Date.now());
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Use only first 20 photos to avoid texture overload
  const photoSlice = useMemo(() => images.slice(0, 20), [images]);
  const textures = useTexture(photoSlice);
  const materials = useMemo(() => Array.from({ length: visibleCount }, () => createClothMaterial()), [visibleCount]);

  const spatialPositions = useMemo(() => Array.from({ length: visibleCount }, (_, i) => {
    const hAngle = (i * 2.618) % (Math.PI * 2);
    const vAngle = (i * 1.618 + Math.PI / 3) % (Math.PI * 2);
    const hRadius = (i % 3) * 1.2; const vRadius = ((i + 1) % 4) * 0.8;
    return { x: (Math.sin(hAngle) * hRadius * MAX_HORIZONTAL_OFFSET) / 3, y: (Math.cos(vAngle) * vRadius * MAX_VERTICAL_OFFSET) / 4 };
  }), [visibleCount]);

  const totalImages = textures.length;
  const depthRange = DEFAULT_DEPTH_RANGE;

  const planesData = useRef<PlaneData[]>(Array.from({ length: visibleCount }, (_, i) => ({
    index: i,
    z: visibleCount > 0 ? ((depthRange / visibleCount) * i) % depthRange : 0,
    imageIndex: totalImages > 0 ? i % totalImages : 0,
    x: spatialPositions[i]?.x ?? 0, y: spatialPositions[i]?.y ?? 0,
  })));

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    setScrollVelocity((p) => p + e.deltaY * 0.01 * speed);
    setAutoPlay(false); lastInteraction.current = Date.now();
  }, [speed]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { setScrollVelocity((p) => p - 2 * speed); setAutoPlay(false); lastInteraction.current = Date.now(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowRight") { setScrollVelocity((p) => p + 2 * speed); setAutoPlay(false); lastInteraction.current = Date.now(); }
  }, [speed]);

  // Attach wheel to the wrapping div (not the canvas element — avoids the querySelector race)
  useEffect(() => {
    const el = document.getElementById("gallery-canvas-wrap");
    if (!el) return;
    el.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
    return () => { el.removeEventListener("wheel", handleWheel); window.removeEventListener("keydown", handleKeyDown); };
  }, [handleWheel, handleKeyDown]);

  useEffect(() => {
    const iv = setInterval(() => { if (Date.now() - lastInteraction.current > 3000) setAutoPlay(true); }, 1000);
    return () => clearInterval(iv);
  }, []);

  useFrame((state, delta) => {
    if (autoPlay) setScrollVelocity((p) => p + 0.3 * delta);
    setScrollVelocity((p) => p * 0.95);
    const time = state.clock.getElapsedTime();
    materials.forEach((m) => { if (m?.uniforms) { m.uniforms.time.value = time; m.uniforms.scrollForce.value = scrollVelocity; } });

    const imageAdvance = totalImages > 0 ? visibleCount % totalImages || totalImages : 0;
    const halfRange = depthRange / 2;

    planesData.current.forEach((plane, i) => {
      let newZ = plane.z + scrollVelocity * delta * 10;
      let fw = 0, bw = 0;
      if (newZ >= depthRange) { fw = Math.floor(newZ / depthRange); newZ -= depthRange * fw; }
      else if (newZ < 0) { bw = Math.ceil(-newZ / depthRange); newZ += depthRange * bw; }
      if (fw > 0 && imageAdvance > 0) plane.imageIndex = (plane.imageIndex + fw * imageAdvance) % totalImages;
      if (bw > 0 && imageAdvance > 0) { const s = plane.imageIndex - bw * imageAdvance; plane.imageIndex = ((s % totalImages) + totalImages) % totalImages; }
      plane.z = ((newZ % depthRange) + depthRange) % depthRange;
      plane.x = spatialPositions[i]?.x ?? 0; plane.y = spatialPositions[i]?.y ?? 0;

      const norm = plane.z / depthRange;
      let opacity = 1;
      if (norm < FADE.fadeIn.start) opacity = 0;
      else if (norm <= FADE.fadeIn.end) opacity = (norm - FADE.fadeIn.start) / (FADE.fadeIn.end - FADE.fadeIn.start);
      else if (norm >= FADE.fadeOut.end) opacity = 0;
      else if (norm >= FADE.fadeOut.start) opacity = 1 - (norm - FADE.fadeOut.start) / (FADE.fadeOut.end - FADE.fadeOut.start);

      let blur = 0;
      if (norm < BLUR.blurIn.start) blur = BLUR.maxBlur;
      else if (norm <= BLUR.blurIn.end) blur = BLUR.maxBlur * (1 - (norm - BLUR.blurIn.start) / (BLUR.blurIn.end - BLUR.blurIn.start));
      else if (norm >= BLUR.blurOut.end) blur = BLUR.maxBlur;
      else if (norm >= BLUR.blurOut.start) blur = BLUR.maxBlur * ((norm - BLUR.blurOut.start) / (BLUR.blurOut.end - BLUR.blurOut.start));

      const mat = materials[i];
      if (mat?.uniforms) {
        mat.uniforms.opacity.value = Math.max(0, Math.min(1, opacity));
        mat.uniforms.blurAmount.value = Math.max(0, Math.min(BLUR.maxBlur, blur));
      }
    });
  });

  if (totalImages === 0) return null;

  return (
    <>
      {planesData.current.map((plane, i) => {
        const texture = textures[plane.imageIndex % textures.length];
        const material = materials[i];
        if (!texture || !material) return null;
        const worldZ = plane.z - depthRange / 2;
        const img = texture.image as HTMLImageElement | null;
        const aspect = img ? img.width / img.height : 1;
        const scale: [number,number,number] = aspect > 1 ? [2 * aspect, 2, 1] : [2, 2 / aspect, 1];
        return <ImagePlane key={plane.index} texture={texture} position={[plane.x, plane.y, worldZ]} scale={scale} material={material} />;
      })}
    </>
  );
}

function FallbackGallery({ images }: { images: string[] }) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 h-full overflow-y-auto p-4">
      {images.slice(0, 12).map((src, i) => (
        <img key={i} src={src} alt={`Jasper ${i+1}`} className="w-full h-28 object-cover rounded-lg" style={{ objectPosition: "center top" }}/>
      ))}
    </div>
  );
}

export default function InfiniteGallery({ images = JASPER_PHOTOS, className = "h-screen w-full" }: { images?: string[]; className?: string }) {
  const [webgl, setWebgl] = useState(true);
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      if (!c.getContext("webgl") && !c.getContext("experimental-webgl")) setWebgl(false);
    } catch { setWebgl(false); }
  }, []);

  if (!webgl) return <div className={className}><FallbackGallery images={images} /></div>;

  return (
    <div id="gallery-canvas-wrap" className={className} style={{ touchAction: "none" }}>
      {/* Overlay text */}
      <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center mix-blend-exclusion">
        <p className="text-white/20 text-xs uppercase tracking-[0.4em]" style={{ fontFamily: "var(--font-inter)" }}>
          scroll to fly · arrow keys work too
        </p>
      </div>
      <Canvas camera={{ position: [0, 0, 0], fov: 55 }} gl={{ antialias: true, alpha: true }}>
        <GalleryScene images={images} speed={1.2} visibleCount={12} />
      </Canvas>
    </div>
  );
}
