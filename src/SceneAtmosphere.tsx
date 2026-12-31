import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { AdditiveBlending, type Mesh } from "three";

type FloatingParticle = {
  position: [number, number, number];
  phase: number;
  drift: number;
};

type CloudBankProps = {
  position: [number, number, number];
  scale: [number, number, number];
  opacity: number;
};

function CloudBank({ position, scale, opacity }: CloudBankProps) {
  return (
    <group position={position} scale={scale}>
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

function NightTree({
  position,
  scale,
}: {
  position: [number, number, number];
  scale: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 1.1, 5]} />
        <meshStandardMaterial color="#28231f" roughness={1} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <coneGeometry args={[0.72, 1.35, 6]} />
        <meshStandardMaterial
          color="#202a2d"
          emissive="#0c1419"
          emissiveIntensity={0.3}
          roughness={1}
        />
      </mesh>
      <mesh position={[0, 1.78, 0]}>
        <coneGeometry args={[0.52, 1.15, 6]} />
        <meshStandardMaterial
          color="#202a2d"
          emissive="#0c1419"
          emissiveIntensity={0.3}
          roughness={1}
        />
      </mesh>
      <mesh position={[0, 2.3, 0]}>
        <coneGeometry args={[0.34, 0.95, 6]} />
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

const FLOATING_PARTICLES: FloatingParticle[] = [
  { position: [-2.5, 0.8, -3], phase: 0.2, drift: 0.07 },
  { position: [2.8, 1.4, -4], phase: 1.3, drift: 0.09 },
  { position: [-3.2, 1.9, -5], phase: 2.1, drift: 0.06 },
  { position: [1.9, 0.3, -2.5], phase: 3.4, drift: 0.08 },
  { position: [3.5, 0.6, -5], phase: 4.2, drift: 0.05 },
  { position: [-1.8, 1.6, -4], phase: 5.1, drift: 0.07 },
];

function SceneAtmosphere() {
  const particles = useRef<Array<Mesh | null>>([]);
  const { size } = useThree();
  const aspectScale = Math.min(
    1,
    size.width / Math.max(size.height, 1) / (16 / 9),
  );
  const aspect = size.width / Math.max(size.height, 1);
  const backgroundX = Math.tan((42 * Math.PI) / 360) * 17 * aspect * 0.82;
  const moonX = Math.tan((42 * Math.PI) / 360) * 18 * aspect * 0.72;

  useFrame(({ camera, clock }) => {
    const time = clock.elapsedTime;
    camera.position.set(
      Math.sin(time * 0.08) * 0.14,
      2.3 + Math.sin(time * 0.06) * 0.03,
      10 - Math.sin(time * 0.08) * 0.18,
    );
    camera.lookAt(0, 0.18, 0);

    for (let index = 0; index < FLOATING_PARTICLES.length; index += 1) {
      const particle = particles.current[index];
      if (!particle) continue;

      const floatingParticle = FLOATING_PARTICLES[index];
      particle.position.set(
        (floatingParticle.position[0] +
          Math.sin(time * 0.2 + floatingParticle.phase) *
            floatingParticle.drift) *
          aspectScale,
        floatingParticle.position[1] +
          Math.sin(time * 0.35 + floatingParticle.phase) * floatingParticle.drift,
        floatingParticle.position[2],
      );
    }
  });

  return (
    <>
      <group position={[moonX, 4.2, -8]}>
        <mesh position={[0, 0, -0.08]} renderOrder={-1}>
          <planeGeometry args={[3.6, 3.6]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            toneMapped={false}
            blending={AdditiveBlending}
            vertexShader="varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
            fragmentShader="varying vec2 vUv; void main() { float radius = distance(vUv, vec2(0.5)); float glow = exp(-radius * radius * 22.0); vec3 glowColor = vec3(0.62, 0.72, 0.95); gl_FragColor = vec4(glowColor * glow * 0.22, glow * 0.22); }"
          />
        </mesh>
        <mesh scale={1.6}>
          <sphereGeometry args={[0.58, 24, 16]} />
          <meshBasicMaterial
            color="#cbd3df"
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
            color="#e1e5ef"
            transparent
            opacity={0.13}
            depthWrite={false}
            toneMapped={false}
            blending={AdditiveBlending}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.58, 24, 16]} />
          <meshBasicMaterial color="#deded8" toneMapped={false} />
        </mesh>
        <mesh position={[-0.18, 0.14, 0.536]} scale={[0.1, 0.075, 0.006]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshBasicMaterial
            color="#969a9d"
            transparent
            opacity={0.48}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[-0.18, 0.14, 0.544]}>
          <torusGeometry args={[0.078, 0.009, 5, 18]} />
          <meshBasicMaterial
            color="#f0eee7"
            transparent
            opacity={0.42}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.16, -0.1, 0.55]} scale={[0.065, 0.085, 0.005]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshBasicMaterial
            color="#a0a3a5"
            transparent
            opacity={0.42}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.05, 0.25, 0.53]} scale={[0.045, 0.04, 0.004]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial
            color="#9da0a1"
            transparent
            opacity={0.38}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <pointLight color="#c7d8ff" intensity={2.5} distance={8} />
      </group>
      <CloudBank
        position={[-backgroundX * 0.65, 3.4, -9]}
        scale={[1.35, 0.55, 0.75]}
        opacity={0.1}
      />
      <CloudBank
        position={[backgroundX * 0.55, 3, -10]}
        scale={[1.15, 0.5, 0.7]}
        opacity={0.08}
      />
      <CloudBank
        position={[-backgroundX * 0.88, 4.1, -13]}
        scale={[1.5, 0.6, 0.8]}
        opacity={0.055}
      />
      <CloudBank
        position={[-backgroundX * 0.25, 2.65, -14]}
        scale={[1.5, 0.5, 0.7]}
        opacity={0.05}
      />
      <CloudBank
        position={[backgroundX * 0.82, 2.85, -14]}
        scale={[1.35, 0.55, 0.8]}
        opacity={0.06}
      />
      <NightTree position={[-backgroundX * 0.88, -0.75, -8]} scale={1.1} />
      <NightTree position={[-backgroundX * 1.04, -0.75, -5]} scale={0.72} />
      <NightTree position={[backgroundX * 0.82, -0.75, -8.5]} scale={0.95} />
      <NightTree position={[backgroundX * 1.05, -0.75, -5.5]} scale={0.68} />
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
