import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh, MeshBasicMaterial } from "three";

type SparkProps = {
  color: string;
  direction: [number, number];
  phase: number;
  speed: number;
};

function Spark({ color, direction, phase, speed }: SparkProps) {
  const spark = useRef<Mesh>(null);
  const material = useRef<MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    if (!spark.current || !material.current) return;

    const time = clock.elapsedTime * speed + phase;
    const progress = time % 1;
    const opacity = Math.sin(Math.PI * progress);

    spark.current.position.set(
      direction[0] * progress * 0.13 + Math.sin(time * 8) * 0.01,
      progress * 0.22,
      direction[1] * progress * 0.08,
    );
    spark.current.scale.setScalar(0.35 + opacity * 0.65);
    material.current.opacity = opacity;
  });

  return (
    <mesh ref={spark}>
      <sphereGeometry args={[0.018, 6, 6]} />
      <meshBasicMaterial
        ref={material}
        color={color}
        transparent
        opacity={0}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

type FuseProps = {
  lit: boolean;
  burnProgressRef: { current: number };
};

function Fuse({ lit, burnProgressRef }: FuseProps) {
  const burningPoint = useRef<Group>(null);
  const flame = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (burningPoint.current) {
      burningPoint.current.position.y = 0.23 - 0.21 * burnProgressRef.current;
    }
    if (!flame.current) return;

    const flicker = clock.elapsedTime * 10;
    flame.current.scale.set(
      0.9 + Math.sin(flicker) * 0.1,
      0.9 + Math.sin(flicker + 1) * 0.16,
      0.9 + Math.sin(flicker) * 0.1,
    );
  });

  return (
    <group position={[0, 1.0625, 0]} scale={0.93}>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.018, 0.023, 0.2, 6]} />
        <meshStandardMaterial
          color="#482b1d"
          emissive="#5c2d12"
          emissiveIntensity={0.25}
          roughness={1}
        />
      </mesh>

      {lit && (
        <group ref={burningPoint} position={[0, 0.23, 0]}>
          <pointLight
            color="#ff6a24"
            intensity={0.7}
            distance={1.2}
          />
          <mesh ref={flame}>
            <coneGeometry args={[0.055, 0.16, 7]} />
            <meshBasicMaterial color="#ff6420" toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.03, 0.006]} scale={[0.5, 0.6, 0.5]}>
            <coneGeometry args={[0.035, 0.1, 7]} />
            <meshBasicMaterial color="#ffd34a" toneMapped={false} />
          </mesh>

          <Spark color="#ff7828" direction={[-1, 0.5]} phase={0} speed={0.9} />
          <Spark color="#ffd34a" direction={[0.7, -1]} phase={0.28} speed={1.1} />
          <Spark color="#ff9b2f" direction={[1, 0.4]} phase={0.56} speed={0.8} />
          <Spark color="#ffe16a" direction={[-0.5, -1]} phase={0.78} speed={1} />
        </group>
      )}
    </group>
  );
}

export default Fuse;
