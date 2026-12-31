import { Html, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Group } from "three";

type DeveloperProps = {
  position: [number, number, number];
  developerRef: RefObject<Group | null>;
  throwingArmRef: RefObject<Group | null>;
  thoughtMessage: string | null;
  eyesClosed: boolean;
  reducedMotion: boolean;
};

function Developer({
  position,
  developerRef,
  throwingArmRef,
  thoughtMessage,
  eyesClosed,
  reducedMotion,
}: DeveloperProps) {
  useFrame(({ clock }) => {
    const developer = developerRef.current;
    if (!developer) return;

    if (eyesClosed || reducedMotion) {
      developer.scale.set(1, 1, 1);
      return;
    }

    const breath = Math.sin((clock.elapsedTime * Math.PI * 2) / 3.4);
    developer.scale.set(
      1 + breath * 0.003,
      1 + breath * 0.009,
      1 + breath * 0.003,
    );
  });

  return (
    <group ref={developerRef} position={position}>
      <mesh position={[0, 1.03, 0]}>
        <boxGeometry args={[0.62, 0.7, 0.34]} />
        <meshStandardMaterial color="#344f6b" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.3, -0.13]} scale={[1.05, 1.1, 0.7]}>
        <sphereGeometry args={[0.21, 8, 6]} />
        <meshStandardMaterial color="#344f6b" roughness={0.9} />
      </mesh>
      <Text
        position={[0, 1.209, 0.176]}
        fontSize={0.095}
        maxWidth={0.5}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        color="#f2f0ec"
      >
        VIBE CODER
      </Text>
      <mesh position={[0, 1.46, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.14, 8]} />
        <meshStandardMaterial color="#c88764" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.64, 0]}>
        <sphereGeometry args={[0.18, 10, 8]} />
        <meshStandardMaterial color="#d99a76" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.73, 0]} scale={[1.02, 0.52, 1.02]}>
        <sphereGeometry args={[0.185, 10, 6]} />
        <meshStandardMaterial color="#242328" roughness={0.95} />
      </mesh>
      {eyesClosed ? (
        <>
          <mesh position={[-0.06, 1.65, 0.16]}>
            <boxGeometry args={[0.04, 0.006, 0.008]} />
            <meshBasicMaterial color="#181719" />
          </mesh>
          <mesh position={[0.06, 1.65, 0.16]}>
            <boxGeometry args={[0.04, 0.006, 0.008]} />
            <meshBasicMaterial color="#181719" />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[-0.06, 1.65, 0.16]}>
            <sphereGeometry args={[0.018, 6, 6]} />
            <meshBasicMaterial color="#181719" />
          </mesh>
          <mesh position={[0.06, 1.65, 0.16]}>
            <sphereGeometry args={[0.018, 6, 6]} />
            <meshBasicMaterial color="#181719" />
          </mesh>
        </>
      )}

      <mesh position={[0, 0.96, 0.18]}>
        <boxGeometry args={[0.38, 0.18, 0.025]} />
        <meshStandardMaterial color="#2b435b" roughness={0.9} />
      </mesh>
      <mesh position={[-0.06, 1.12, 0.18]}>
        <cylinderGeometry args={[0.006, 0.006, 0.2, 5]} />
        <meshStandardMaterial color="#b8bfc4" roughness={1} />
      </mesh>
      <mesh position={[0.06, 1.12, 0.18]}>
        <cylinderGeometry args={[0.006, 0.006, 0.2, 5]} />
        <meshStandardMaterial color="#b8bfc4" roughness={1} />
      </mesh>

      <mesh position={[-0.17, 0.37, 0]}>
        <capsuleGeometry args={[0.095, 0.38, 4, 6]} />
        <meshStandardMaterial color="#252b36" roughness={0.95} />
      </mesh>
      <mesh position={[0.17, 0.37, 0]}>
        <capsuleGeometry args={[0.095, 0.38, 4, 6]} />
        <meshStandardMaterial color="#252b36" roughness={0.95} />
      </mesh>
      <mesh position={[-0.17, 0.075, 0.055]}>
        <boxGeometry args={[0.24, 0.14, 0.34]} />
        <meshStandardMaterial color="#33343a" roughness={0.8} />
      </mesh>
      <mesh position={[0.17, 0.075, 0.055]}>
        <boxGeometry args={[0.24, 0.14, 0.34]} />
        <meshStandardMaterial color="#33343a" roughness={0.8} />
      </mesh>
      <mesh position={[-0.17, 0.015, 0.055]}>
        <boxGeometry args={[0.24, 0.03, 0.34]} />
        <meshStandardMaterial color="#c8c7c3" roughness={0.8} />
      </mesh>
      <mesh position={[0.17, 0.015, 0.055]}>
        <boxGeometry args={[0.24, 0.03, 0.34]} />
        <meshStandardMaterial color="#c8c7c3" roughness={0.8} />
      </mesh>

      <mesh position={[0.39, 1.02, 0]} rotation={[0, 0, -0.3]}>
        <capsuleGeometry args={[0.08, 0.3, 4, 6]} />
        <meshStandardMaterial color="#344f6b" roughness={0.85} />
      </mesh>
      <group ref={throwingArmRef} position={[-0.28, 1.4, 0]}>
        <mesh position={[-0.12, -0.08, 0]}>
          <boxGeometry args={[0.18, 0.3, 0.2]} />
          <meshStandardMaterial color="#344f6b" roughness={0.85} />
        </mesh>
        <mesh position={[-0.32, -0.18, 0]}>
          <boxGeometry args={[0.15, 0.25, 0.17]} />
          <meshStandardMaterial color="#344f6b" roughness={0.85} />
        </mesh>
        <mesh position={[-0.46, -0.25, 0]}>
          <sphereGeometry args={[0.09, 8, 6]} />
          <meshStandardMaterial color="#d99a76" roughness={0.9} />
        </mesh>
      </group>
      {thoughtMessage !== null && (
        <Html position={[0, 2.15, 0.2]} center>
          <div className="thought-bubble" role="status" key={thoughtMessage}>
            {thoughtMessage}
          </div>
        </Html>
      )}
    </group>
  );
}

export default Developer;
