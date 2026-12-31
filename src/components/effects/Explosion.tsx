import { AdditiveBlending, type Mesh, type MeshBasicMaterial } from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";

const PARTICLE_COLORS = ["#ff6a22", "#ffb52e", "#ffe16a", "#fff3cf"];
const PARTICLE_COUNT = 96;
const EXPLOSION_SCALE = 1.5;
const DURATION = 1.35;
const SPARKLE_DURATION = 0.4;
const DUST_DIRECTIONS = Array.from({ length: 8 }, (_, index) => {
  const angle = (index / 8) * Math.PI * 2;
  return [Math.cos(angle), Math.sin(angle)] as const;
});

type ParticleData = {
  color: string;
  direction: [number, number, number];
  delay: number;
  isSpark: boolean;
  origin: [number, number, number];
  size: number;
  speed: number;
};

type SparkleData = {
  color: string;
  direction: [number, number, number];
  size: number;
};

function createParticles(): ParticleData[] {
  return Array.from({ length: PARTICLE_COUNT }, (_, index) => {
    const angle =
      index * 2.399963229728653 + (Math.random() - 0.5) * 0.8;
    const spread = 0.72 + Math.random() * 0.6;
    const isSpark = index % 4 === 0;

    return {
      color: isSpark
        ? index % 8 === 0
          ? "#fff3cf"
          : "#ffe16a"
        : PARTICLE_COLORS[
            Math.floor(Math.random() * PARTICLE_COLORS.length)
          ],
      direction: [
        Math.cos(angle) * spread,
        Math.sin(angle) * spread * 0.85 + Math.random() * 0.45,
        (Math.random() - 0.5) * 0.9,
      ],
      delay: Math.random() * (isSpark ? 0.12 : 0.08),
      isSpark,
      origin: [
        (Math.random() - 0.5) * 0.24,
        (Math.random() - 0.5) * 0.18,
        (Math.random() - 0.5) * 0.24,
      ],
      size: isSpark
        ? 0.45 + Math.random() * 0.35
        : 0.7 + Math.random() * 0.55,
      speed: isSpark
        ? 1.5 + Math.random() * 0.7
        : 1.15 + Math.random() * 0.95,
    };
  });
}

function createSparkles(): SparkleData[] {
  return Array.from({ length: PARTICLE_COUNT }, () => {
    const angle = Math.random() * Math.PI * 2;
    const vertical = (Math.random() - 0.5) * 0.8;
    const planar = Math.sqrt(1 - vertical * vertical);

    return {
      color:
        PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
      direction: [
        Math.cos(angle) * planar,
        vertical,
        Math.sin(angle) * planar,
      ],
      size: 0.8 + Math.random() * 0.5,
    };
  });
}

type ExplosionProps = {
  position: [number, number, number];
  reducedMotion: boolean;
};

function Explosion({ position, reducedMotion }: ExplosionProps) {
  const { size } = useThree();
  const aspect = size.width / Math.max(size.height, 1);
  const horizontalSpread = Math.min(1, aspect / 0.8);
  const motionScale = reducedMotion ? 0.2 : 1;
  const particleCount = reducedMotion ? 24 : PARTICLE_COUNT;
  const particleData = useMemo(createParticles, []);
  const sparkleData = useMemo(createSparkles, []);
  const particles = useRef<Array<Mesh | null>>([]);
  const materials = useRef<Array<MeshBasicMaterial | null>>([]);
  const sparkles = useRef<Array<Mesh | null>>([]);
  const sparkleMaterials = useRef<Array<MeshBasicMaterial | null>>([]);
  const dustPuffs = useRef<Array<Mesh | null>>([]);
  const dustMaterials = useRef<Array<MeshBasicMaterial | null>>([]);
  const flash = useRef<Mesh>(null);
  const flashMaterial = useRef<MeshBasicMaterial>(null);
  const shockwave = useRef<Mesh>(null);
  const shockwaveMaterial = useRef<MeshBasicMaterial>(null);
  const startedAt = useRef<number | null>(null);

  useFrame(({ clock }) => {
    if (startedAt.current === null) startedAt.current = clock.elapsedTime;

    const elapsed = clock.elapsedTime - startedAt.current;
    const progress = Math.min(elapsed / DURATION, 1);

    for (let index = 0; index < particleData.length; index += 1) {
      const particle = particles.current[index];
      const material = materials.current[index];
      if (!particle || !material) continue;

      const data = particleData[index];
      const particleProgress = Math.min(
        Math.max(0, elapsed - data.delay) / (DURATION - data.delay),
        1,
      );
      const fade = Math.pow(1 - particleProgress, 1.5);
      const expansion = 1 - Math.pow(1 - particleProgress, 3);
      const distance =
        expansion * data.speed * EXPLOSION_SCALE * motionScale;
      const arc =
        (particleProgress * 1.1 -
          particleProgress * particleProgress * 1.9) *
        motionScale;
      const velocityX =
        data.direction[0] *
        data.speed *
        3 *
        Math.pow(1 - particleProgress, 2) *
        EXPLOSION_SCALE *
        horizontalSpread;
      const velocityY =
        data.direction[1] *
          data.speed *
          3 *
          Math.pow(1 - particleProgress, 2) *
          EXPLOSION_SCALE +
        1.1 -
        particleProgress * 3.8;
      particle.position.set(
        data.origin[0] + data.direction[0] * distance * horizontalSpread,
        data.origin[1] + data.direction[1] * distance + 0.2 + arc,
        data.origin[2] + data.direction[2] * distance,
      );
      particle.rotation.z = reducedMotion
        ? 0
        : Math.atan2(velocityY, velocityX) - Math.PI / 2;
      const thickness =
        data.size * (data.isSpark ? 0.45 + fade * 0.25 : 0.7 + fade * 0.3);
      const trailLength =
        data.size * (data.isSpark ? 2.4 : 1.6 + data.speed * 0.35);
      particle.scale.set(
        thickness,
        trailLength * (0.65 + particleProgress * 0.85),
        thickness,
      );
      const flicker = data.isSpark && !reducedMotion
        ? 0.55 + Math.sin(elapsed * 42 + index * 2) * 0.45
        : 1;
      material.opacity = fade * Math.min(particleProgress * 12, 1) * flicker;
    }

    for (let index = 0; index < sparkleData.length; index += 1) {
      const sparkleMesh = sparkles.current[index];
      const material = sparkleMaterials.current[index];
      if (!sparkleMesh || !material) continue;

      const particle = particleData[index];
      const sparkleInfo = sparkleData[index];
      const sparkleStart = DURATION + particle.delay;
      const sparkleProgress = Math.min(
        Math.max(0, elapsed - sparkleStart) / SPARKLE_DURATION,
        1,
      );
      const fade = Math.sin(sparkleProgress * Math.PI);
      const distance = sparkleProgress * 0.28 * sparkleInfo.size;
      const endpointDistance =
        particle.speed * EXPLOSION_SCALE * motionScale;

      sparkleMesh.visible = sparkleProgress > 0 && sparkleProgress < 1;
      sparkleMesh.position.set(
        particle.origin[0] +
          particle.direction[0] * endpointDistance * horizontalSpread +
          sparkleInfo.direction[0] * distance * motionScale,
        particle.origin[1] +
          particle.direction[1] * endpointDistance -
          0.6 +
          sparkleInfo.direction[1] * distance * motionScale,
        particle.origin[2] +
          particle.direction[2] * endpointDistance +
          sparkleInfo.direction[2] * distance * motionScale,
      );
      sparkleMesh.rotation.set(
        (elapsed * 3 + index) * motionScale,
        elapsed * 2 * motionScale,
        (elapsed * 5 + index) * motionScale,
      );
      sparkleMesh.scale.setScalar(
        sparkleInfo.size * (0.35 + fade * 1.7),
      );
      material.opacity =
        fade * (0.65 + Math.sin(elapsed * 55 + index) * 0.2);
    }

    const dustProgress = Math.min(elapsed / 0.75, 1);
    const dustFade = Math.sin(dustProgress * Math.PI);
    for (let index = 0; index < DUST_DIRECTIONS.length; index += 1) {
      const puff = dustPuffs.current[index];
      const material = dustMaterials.current[index];
      if (!puff || !material) continue;

      const direction = DUST_DIRECTIONS[index];
      const distance =
        dustProgress * (0.35 + (index % 3) * 0.12) * motionScale;
      puff.position.set(
        direction[0] * distance,
        -0.25 + dustProgress * 0.12,
        direction[1] * distance,
      );
      puff.scale.setScalar(0.2 + dustProgress * 0.65 * motionScale);
      material.opacity = dustFade * (reducedMotion ? 0.07 : 0.14);
    }

    if (flash.current && flashMaterial.current) {
      const flashProgress = Math.min(elapsed / 0.28, 1);
      const flashExpansion = 1 - Math.pow(1 - flashProgress, 3);
      flash.current.scale.setScalar(0.2 + flashExpansion * 4.4 * motionScale);
      flashMaterial.current.opacity =
        (1 - flashProgress) * (reducedMotion ? 0.15 : 0.75);
    }

    if (shockwave.current && shockwaveMaterial.current) {
      const waveProgress = Math.min(elapsed / 0.9, 1);
      shockwave.current.scale.setScalar(0.2 + waveProgress * 5.2 * motionScale);
      shockwaveMaterial.current.opacity =
        (1 - waveProgress) * (reducedMotion ? 0.2 : 0.55);
    }
  });

  return (
    <group position={position}>
      <mesh ref={flash}>
        <sphereGeometry args={[0.18, 10, 10]} />
        <meshBasicMaterial
          ref={flashMaterial}
          color="#fff0bd"
          transparent
          opacity={0.7}
          depthWrite={false}
          toneMapped={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh ref={shockwave} position={[0, 0.2, 0.02]}>
        <torusGeometry args={[0.16, 0.012, 6, 32]} />
        <meshBasicMaterial
          ref={shockwaveMaterial}
          color="#ffad45"
          transparent
          opacity={0.55}
          depthWrite={false}
          toneMapped={false}
          blending={AdditiveBlending}
        />
      </mesh>
      {particleData.slice(0, particleCount).map((particle, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            particles.current[index] = mesh;
          }}
        >
          <sphereGeometry args={[0.045, 6, 6]} />
          <meshBasicMaterial
            ref={(material) => {
              materials.current[index] = material;
            }}
            color={particle.color}
            transparent
            opacity={0}
            depthWrite={false}
            toneMapped={false}
            blending={AdditiveBlending}
          />
        </mesh>
      ))}
      {sparkleData.slice(0, particleCount).map((sparkle, index) => (
        <mesh
          key={`sparkle-${index}`}
          ref={(mesh) => {
            sparkles.current[index] = mesh;
          }}
          visible={false}
        >
          <octahedronGeometry args={[0.04, 0]} />
          <meshBasicMaterial
            ref={(material) => {
              sparkleMaterials.current[index] = material;
            }}
            color={sparkle.color}
            transparent
            opacity={0}
            depthWrite={false}
            toneMapped={false}
            blending={AdditiveBlending}
          />
        </mesh>
      ))}
      {DUST_DIRECTIONS.map((_, index) => (
        <mesh
          key={`dust-${index}`}
          ref={(mesh) => {
            dustPuffs.current[index] = mesh;
          }}
        >
          <sphereGeometry args={[0.14, 6, 5]} />
          <meshBasicMaterial
            ref={(material) => {
              dustMaterials.current[index] = material;
            }}
            color="#a79b88"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export default Explosion;
