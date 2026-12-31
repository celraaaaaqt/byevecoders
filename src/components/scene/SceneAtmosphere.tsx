import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import {
  AdditiveBlending,
  type Group,
  type Mesh,
  type PointLight,
} from "three";
import BackgroundFireworks from "../effects/BackgroundFireworks";
import CrowdSilhouettes from "./CrowdSilhouettes";

type FloatingParticle = {
  position: [number, number, number];
  phase: number;
  drift: number;
};

type CloudBankProps = {
  position: [number, number, number];
  scale: [number, number, number];
  opacity: number;
  drift: number;
  speed: number;
  phase: number;
  reducedMotion: boolean;
};

function CloudBank({
  position,
  scale,
  opacity,
  drift,
  speed,
  phase,
  reducedMotion,
}: CloudBankProps) {
  const cloudRef = useRef<Group | null>(null);

  useFrame(({ clock }) => {
    if (!cloudRef.current) return;

    if (reducedMotion) {
      cloudRef.current.position.set(...position);
      return;
    }

    const time = clock.elapsedTime * speed + phase;
    cloudRef.current.position.x = position[0] + Math.sin(time) * drift;
    cloudRef.current.position.y =
      position[1] + Math.sin(time * 0.65) * drift * 0.12;
  });

  return (
    <group ref={cloudRef} position={position} scale={scale}>
      <mesh position={[-0.72, 0, 0]} scale={[1.1, 0.7, 0.85]}>
        <sphereGeometry args={[0.7, 10, 8]} />
        <meshBasicMaterial
          color="#8993a3"
          transparent
          opacity={opacity}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.14, 0]} scale={[1.25, 0.9, 0.95]}>
        <sphereGeometry args={[0.7, 10, 8]} />
        <meshBasicMaterial
          color="#8993a3"
          transparent
          opacity={opacity}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0.72, 0, 0]} scale={[1.05, 0.68, 0.9]}>
        <sphereGeometry args={[0.7, 10, 8]} />
        <meshBasicMaterial
          color="#8993a3"
          transparent
          opacity={opacity}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

type NightTreeProps = {
  position: [number, number, number];
  scale: number;
  variant: "pine" | "faceted";
  lean: number;
};

function TreeCanopy({
  variant,
  radius,
  height,
}: {
  variant: NightTreeProps["variant"];
  radius: number;
  height: number;
}) {
  return variant === "pine" ? (
    <coneGeometry args={[radius, height, 6]} />
  ) : (
    <dodecahedronGeometry args={[radius, 0]} />
  );
}

function NightTree({
  position,
  scale,
  variant,
  lean,
}: NightTreeProps) {
  return (
    <group
      position={position}
      scale={[scale, scale, scale * (variant === "faceted" ? 0.86 : 1)]}
      rotation={[0, lean, variant === "faceted" ? lean * 0.45 : 0]}
    >
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 1.1, 5]} />
        <meshStandardMaterial color="#28231f" roughness={1} />
      </mesh>
      <mesh
        position={[0, 1.15, 0]}
        scale={variant === "faceted" ? [1, 0.82, 1] : 1}
      >
        <TreeCanopy variant={variant} radius={0.72} height={1.35} />
        <meshStandardMaterial
          color="#202a2d"
          emissive="#0c1419"
          emissiveIntensity={0.3}
          roughness={1}
        />
      </mesh>
      <mesh
        position={[0, variant === "faceted" ? 1.72 : 1.78, 0]}
        scale={variant === "faceted" ? [1.05, 0.9, 1] : 1}
      >
        <TreeCanopy variant={variant} radius={0.52} height={1.15} />
        <meshStandardMaterial
          color="#202a2d"
          emissive="#0c1419"
          emissiveIntensity={0.3}
          roughness={1}
        />
      </mesh>
      <mesh
        position={[0, variant === "faceted" ? 2.22 : 2.3, 0]}
        scale={variant === "faceted" ? [0.9, 0.88, 1] : 1}
      >
        <TreeCanopy variant={variant} radius={0.34} height={0.95} />
        <meshStandardMaterial
          color="#202a2d"
          emissive="#0c1419"
          emissiveIntensity={0.3}
          roughness={1}
        />
      </mesh>
    </group>
  );
}

type LunarCraterProps = {
  position: [number, number, number];
  radius: number;
  rotation: number;
};

function LunarCrater({ position, radius, rotation }: LunarCraterProps) {
  return (
    <group position={position} rotation={[0, 0, rotation]}>
      <mesh position={[0, 0, 0.001]} scale={[radius * 0.72, radius * 0.58, 0.004]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshBasicMaterial
          color="#777a79"
          transparent
          opacity={0.35}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, 0.006]}>
        <torusGeometry args={[radius, radius * 0.09, 5, 16]} />
        <meshBasicMaterial
          color="#e1e2df"
          transparent
          opacity={0.28}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

const LUNAR_CRATERS: LunarCraterProps[] = [
  { position: [-0.18, 0.14, 0.536], radius: 0.078, rotation: 0.25 },
  { position: [0.16, -0.1, 0.55], radius: 0.065, rotation: -0.4 },
  { position: [0.05, 0.25, 0.53], radius: 0.045, rotation: 0.1 },
  { position: [0.28, 0, 0.512], radius: 0.04, rotation: -0.2 },
  { position: [-0.03, -0.32, 0.488], radius: 0.032, rotation: 0.3 },
  { position: [0.26, -0.17, 0.494], radius: 0.04, rotation: -0.5 },
  { position: [-0.32, 0.15, 0.465], radius: 0.035, rotation: 0.45 },
];

type SceneAtmosphereProps = {
  explosionActive: boolean;
  explosionPosition: [number, number, number];
  reducedMotion: boolean;
};

const FLOATING_PARTICLES: FloatingParticle[] = [
  { position: [-2.5, 0.8, -3], phase: 0.2, drift: 0.07 },
  { position: [2.8, 1.4, -4], phase: 1.3, drift: 0.09 },
  { position: [-3.2, 1.9, -5], phase: 2.1, drift: 0.06 },
  { position: [1.9, 0.3, -2.5], phase: 3.4, drift: 0.08 },
  { position: [3.5, 0.6, -5], phase: 4.2, drift: 0.05 },
  { position: [-1.8, 1.6, -4], phase: 5.1, drift: 0.07 },
];

function SceneAtmosphere({
  explosionActive,
  explosionPosition,
  reducedMotion,
}: SceneAtmosphereProps) {
  const particles = useRef<Array<Mesh | null>>([]);
  const impactLightRef = useRef<PointLight | null>(null);
  const wasExplosionActive = useRef(false);
  const explosionStartedAt = useRef<number | null>(null);
  const { size } = useThree();
  const aspectScale = Math.min(
    1,
    size.width / Math.max(size.height, 1) / (16 / 9),
  );
  const aspect = size.width / Math.max(size.height, 1);
  const isPortrait = aspect < 0.85;
  const backgroundX = Math.tan((42 * Math.PI) / 360) * 17 * aspect * 0.82;
  const moonDistance = Math.tan((42 * Math.PI) / 360) * 18 * aspect;
  const moonX = isPortrait
    ? -moonDistance * 0.25
    : moonDistance * 0.72;
  const moonY = isPortrait ? 3.85 : 4.45;

  useFrame(({ camera, clock }) => {
    const time = clock.elapsedTime;
    if (explosionActive && !wasExplosionActive.current) {
      explosionStartedAt.current = time;
    }
    wasExplosionActive.current = explosionActive;

    const explosionElapsed =
      explosionStartedAt.current === null
        ? 0
        : Math.max(0, time - explosionStartedAt.current);
    const shakeStrength = !reducedMotion && explosionActive
      ? Math.max(0, 1 - explosionElapsed / 0.55)
      : 0;
    const cameraDrift = reducedMotion ? 0 : 1;
    camera.position.set(
      Math.sin(time * 0.08) * 0.14 * cameraDrift +
        Math.sin(explosionElapsed * 54) * 0.11 * shakeStrength,
      2.3 +
        Math.sin(time * 0.06) * 0.03 * cameraDrift +
        Math.sin(explosionElapsed * 47) * 0.07 * shakeStrength,
      10 - Math.sin(time * 0.08) * 0.18 * cameraDrift,
    );
    camera.lookAt(0, 0.18, 0);

    if (impactLightRef.current) {
      impactLightRef.current.position.set(...explosionPosition);
      impactLightRef.current.intensity = explosionActive
        ? (reducedMotion ? 8 : 75) * Math.exp(-explosionElapsed * 8)
        : 0;
    }

    for (let index = 0; index < FLOATING_PARTICLES.length; index += 1) {
      const particle = particles.current[index];
      if (!particle) continue;

      const floatingParticle = FLOATING_PARTICLES[index];
      particle.position.set(
        (floatingParticle.position[0] +
          (reducedMotion
            ? 0
            : Math.sin(time * 0.2 + floatingParticle.phase) *
              floatingParticle.drift)) *
          aspectScale,
        floatingParticle.position[1] +
          (reducedMotion
            ? 0
            : Math.sin(time * 0.35 + floatingParticle.phase) *
              floatingParticle.drift),
        floatingParticle.position[2],
      );
    }
  });

  return (
    <>
      <group position={[moonX, moonY, -8]}>
        <mesh position={[0, 0, -0.08]} renderOrder={-1}>
          <planeGeometry args={[3.6, 3.6]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            toneMapped={false}
            blending={AdditiveBlending}
            vertexShader="varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
            fragmentShader="varying vec2 vUv; void main() { float radius = distance(vUv, vec2(0.5)); float glow = exp(-radius * radius * 22.0); vec3 glowColor = vec3(0.88, 0.89, 0.9); gl_FragColor = vec4(glowColor * glow * 0.22, glow * 0.22); }"
          />
        </mesh>
        <mesh scale={1.6}>
          <sphereGeometry args={[0.58, 24, 16]} />
          <meshBasicMaterial
            color="#e0e2e3"
            transparent
            opacity={0.07}
            depthWrite={false}
            toneMapped={false}
            blending={AdditiveBlending}
          />
        </mesh>
        <mesh scale={1.25}>
          <sphereGeometry args={[0.58, 24, 16]} />
          <meshBasicMaterial
            color="#ececea"
            transparent
            opacity={0.13}
            depthWrite={false}
            toneMapped={false}
            blending={AdditiveBlending}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.58, 40, 28]} />
          <meshStandardMaterial
            color="#c6c8c7"
            emissive="#363837"
            emissiveIntensity={0.35}
            roughness={1}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[-0.24, 0, 0.532]} scale={[0.14, 0.21, 0.004]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial
            color="#858987"
            transparent
            opacity={0.2}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.21, 0.2, 0.503]} scale={[0.16, 0.12, 0.004]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial
            color="#858987"
            transparent
            opacity={0.18}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        {LUNAR_CRATERS.map((crater, index) => (
          <LunarCrater key={index} {...crater} />
        ))}
        <pointLight
          position={[-0.7, 0.6, 1.5]}
          color="#e4e4df"
          intensity={2.2}
          distance={7}
        />
      </group>
      <CloudBank
        position={[-backgroundX * 0.65, 3.4, -9]}
        scale={[1.35, 0.55, 0.75]}
        opacity={0.1}
        drift={0.36}
        speed={0.018}
        phase={0.4}
        reducedMotion={reducedMotion}
      />
      <CloudBank
        position={[backgroundX * 0.55, 3, -10]}
        scale={[1.15, 0.5, 0.7]}
        opacity={0.08}
        drift={0.28}
        speed={0.022}
        phase={1.7}
        reducedMotion={reducedMotion}
      />
      <CloudBank
        position={[-backgroundX * 0.88, 4.1, -13]}
        scale={[1.5, 0.6, 0.8]}
        opacity={0.055}
        drift={0.52}
        speed={0.012}
        phase={2.2}
        reducedMotion={reducedMotion}
      />
      <CloudBank
        position={[-backgroundX * 0.25, 2.65, -14]}
        scale={[1.5, 0.5, 0.7]}
        opacity={0.05}
        drift={0.44}
        speed={0.015}
        phase={3.1}
        reducedMotion={reducedMotion}
      />
      <CloudBank
        position={[backgroundX * 0.82, 2.85, -14]}
        scale={[1.35, 0.55, 0.8]}
        opacity={0.06}
        drift={0.5}
        speed={0.013}
        phase={4.4}
        reducedMotion={reducedMotion}
      />
      <CrowdSilhouettes />
      {!reducedMotion && (
        <BackgroundFireworks
          backgroundX={backgroundX}
          moonPosition={[moonX, moonY, -8]}
        />
      )}
      <NightTree
        position={[-backgroundX * 0.78, -0.75, -7.5]}
        scale={1.08}
        variant="pine"
        lean={0.15}
      />
      <NightTree
        position={[-backgroundX * 1.12, -0.75, -11]}
        scale={0.72}
        variant="faceted"
        lean={-0.35}
      />
      <NightTree
        position={[backgroundX * 0.9, -0.75, -9]}
        scale={0.92}
        variant="faceted"
        lean={0.22}
      />
      <NightTree
        position={[backgroundX * 1.16, -0.75, -5.8]}
        scale={0.64}
        variant="pine"
        lean={-0.18}
      />
      <group position={[-1.25, -0.75, -4.8]} rotation={[0.1, 0.2, -0.08]}>
        <mesh position={[-0.28, 0.22, 0]} scale={[1.1, 0.7, 0.9]}>
          <dodecahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#292b30" roughness={1} />
        </mesh>
        <mesh position={[0.3, 0.16, 0.12]} scale={[0.85, 0.6, 0.8]}>
          <icosahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial color="#24272c" roughness={1} />
        </mesh>
      </group>
      <group position={[0.15, -0.75, -5.4]} rotation={[0, -0.08, 0]}>
        <mesh position={[-0.85, 0.42, 0]}>
          <boxGeometry args={[0.14, 0.84, 0.14]} />
          <meshStandardMaterial color="#29231f" roughness={1} />
        </mesh>
        <mesh position={[0, 0.38, 0]}>
          <boxGeometry args={[0.14, 0.76, 0.14]} />
          <meshStandardMaterial color="#29231f" roughness={1} />
        </mesh>
        <mesh position={[0.85, 0.42, 0]}>
          <boxGeometry args={[0.14, 0.84, 0.14]} />
          <meshStandardMaterial color="#29231f" roughness={1} />
        </mesh>
        <mesh position={[0, 0.64, 0.02]}>
          <boxGeometry args={[1.85, 0.12, 0.12]} />
          <meshStandardMaterial color="#302820" roughness={1} />
        </mesh>
        <mesh position={[0, 0.3, 0.02]} rotation={[0, 0, -0.04]}>
          <boxGeometry args={[1.7, 0.1, 0.1]} />
          <meshStandardMaterial color="#302820" roughness={1} />
        </mesh>
      </group>
      <group position={[1.35, -0.75, -4.6]} rotation={[0.08, -0.3, 0.06]}>
        <mesh position={[0, 0.2, 0]} scale={[1, 0.65, 0.8]}>
          <dodecahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#292b30" roughness={1} />
        </mesh>
        <mesh position={[0.45, 0.14, -0.08]} scale={[0.72, 0.55, 0.7]}>
          <icosahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial color="#24272c" roughness={1} />
        </mesh>
      </group>
      <group position={[-backgroundX, -0.75, -7]} rotation={[0, 0.18, -0.06]}>
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.32, 0.55, 2.2, 5]} />
          <meshStandardMaterial color="#20232a" roughness={1} />
        </mesh>
        <mesh position={[0.2, 2.4, 0]} rotation={[0.1, 0, 0.2]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color="#293140"
            emissive="#111c2e"
            emissiveIntensity={0.35}
            roughness={1}
          />
        </mesh>
        <mesh position={[0, 0.5, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.025, 5, 20]} />
          <meshStandardMaterial
            color="#293140"
            emissive="#172033"
            emissiveIntensity={0.25}
          />
        </mesh>
      </group>
      <group position={[backgroundX, -0.75, -7]} rotation={[0, -0.3, 0.04]}>
        <mesh position={[0, 0.5, 0]}>
          <dodecahedronGeometry args={[0.65, 0]} />
          <meshStandardMaterial color="#20232a" roughness={1} />
        </mesh>
        <mesh position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.38, 0.48, 1.4, 6]} />
          <meshStandardMaterial color="#242833" roughness={1} />
        </mesh>
        <mesh position={[-0.15, 2.35, 0]}>
          <octahedronGeometry args={[0.48, 0]} />
          <meshStandardMaterial
            color="#293140"
            emissive="#111c2e"
            emissiveIntensity={0.3}
            roughness={1}
          />
        </mesh>
      </group>
      <spotLight
        position={[0, 4, 3]}
        color="#fff0df"
        intensity={24}
        distance={12}
        angle={0.65}
        penumbra={0.85}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-radius={3}
      />
      <pointLight
        ref={impactLightRef}
        color="#ffb36b"
        intensity={0}
        distance={10}
        decay={2}
      />
      {FLOATING_PARTICLES.map((particle, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            particles.current[index] = mesh;
          }}
          position={particle.position}
        >
          <sphereGeometry args={[0.014, 6, 6]} />
          <meshBasicMaterial
            color="#c5c8d1"
            transparent
            opacity={0.28}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </>
  );
}

export default SceneAtmosphere;
