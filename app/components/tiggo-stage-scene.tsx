"use client";

import { Environment, Lightformer, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useMemo } from "react";

import { createTiggoModel } from "./tiggo-model-geometry";

/**
 * Camera with a field of view that widens on narrow stages, so the car is
 * never cropped on a 390 px viewport. Declarative (drei `PerspectiveCamera`
 * with `makeDefault`) instead of mutating the camera from an effect.
 */
function StageCamera() {
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(1, size.height);
  const fov = aspect < 1.35 ? Math.min(58, 32 * (1.35 / aspect)) : 32;

  return (
    <PerspectiveCamera
      makeDefault
      position={[6.7, 1.25, 4.9]}
      fov={fov}
      near={0.1}
      far={60}
      onUpdate={(camera) => camera.updateProjectionMatrix()}
    />
  );
}

/**
 * The WebGL half of the 3D car stage, loaded client-only (see
 * `hero-stage-3d.tsx`) so the model is never built during prerender — three's
 * materials call `Math.random()`, which Next's cacheComponents rejects in a
 * prerendered Client Component.
 *
 * Everything here is local: geometry from `tiggo-model-geometry.ts`, lighting
 * and reflections from `Lightformer` panels, no HDRI, font or mesh fetched at
 * runtime.
 */
export default function TiggoStageScene({ accent }: { accent: string }) {
  // Pure geometry, no DOM: safe to build during render (memoised per mount).
  const model = useMemo(() => createTiggoModel(), []);

  return (
    <div data-model-triangles={model.triangles} className="absolute inset-0">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        gl={{ antialias: true, toneMappingExposure: 0.95 }}
      >
        <ambientLight intensity={0.22} />
        <StageCamera />
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.7}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1}
          shadow-camera-far={26}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-bias={-0.0006}
        />
        <directionalLight position={[-6, 4, -6]} intensity={0.6} color={accent} />

        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#0e1622"]} />
          <Lightformer
            form="rect"
            intensity={1.8}
            position={[0, 8, 0]}
            rotation-x={Math.PI / 2}
            scale={[16, 8, 1]}
            color="#ffffff"
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            position={[0, 4, 7]}
            rotation-y={Math.PI}
            scale={[14, 5, 1]}
            color="#dfe9ff"
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            position={[-7, 3, -2]}
            rotation-y={Math.PI / 2}
            scale={[10, 5, 1]}
            color="#b9d0ff"
          />
          <Lightformer
            form="rect"
            intensity={1}
            position={[7, 2.5, -3]}
            rotation-y={-Math.PI / 2}
            scale={[8, 4, 1]}
            color="#ffe2c4"
          />
          {/* Low horizon strips at the diagonals, so glass and paint have a
              horizon to reflect instead of a black void. */}
          <Lightformer
            form="rect"
            intensity={1.1}
            position={[6, 2.2, 6]}
            rotation-y={-Math.PI / 4}
            scale={[9, 3, 1]}
            color="#cfdcf2"
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            position={[-6, 2.2, 6]}
            rotation-y={(Math.PI * 3) / 4}
            scale={[9, 3, 1]}
            color="#cfdcf2"
          />
          <Lightformer
            form="rect"
            intensity={0.9}
            position={[6, 2.2, -6]}
            rotation-y={Math.PI / 4}
            scale={[9, 3, 1]}
            color="#bdd0ee"
          />
          <Lightformer
            form="rect"
            intensity={0.9}
            position={[-6, 2.2, -6]}
            rotation-y={(-Math.PI * 3) / 4}
            scale={[9, 3, 1]}
            color="#bdd0ee"
          />
          {/* Dim bounce from the floor of the environment. */}
          <Lightformer
            form="circle"
            intensity={0.55}
            position={[0, -4, 0]}
            rotation-x={-Math.PI / 2}
            scale={16}
            color="#1a2637"
          />
        </Environment>

        <primitive object={model.group} />

        {/* Studio floor — receives the key-light shadow */}
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.004, 0]} receiveShadow>
          <circleGeometry args={[10, 64]} />
          <meshStandardMaterial color="#141b26" roughness={0.62} metalness={0.2} />
        </mesh>

        {/* Thin accent ring under the car, echoing the chapter colour */}
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.002, 0]}>
          <ringGeometry args={[2.5, 2.62, 96]} />
          <meshBasicMaterial color={accent} transparent opacity={0.3} />
        </mesh>

        <OrbitControls
          target={[0, 0.78, 0]}
          enablePan={false}
          enableDamping
          autoRotate
          autoRotateSpeed={0.55}
          minDistance={6.2}
          maxDistance={11}
          minPolarAngle={Math.PI / 3.6}
          maxPolarAngle={Math.PI / 2.06}
        />
      </Canvas>
    </div>
  );
}
