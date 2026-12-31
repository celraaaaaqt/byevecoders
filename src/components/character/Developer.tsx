import { Html, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Group } from "three";

const HOODIE_COLOR = "#17191f";
const HOOD_COLOR = "#22252c";
const HOODIE_DETAIL_COLOR = "#2a2d34";
const HAIR_COLOR = "#242328";
const DEVELOPER_HEIGHT_SCALE = 1.1;
const SKIN_COLOR = "#f0d1b8";
const NECK_SKIN_COLOR = "#dfbda4";

type DeveloperProps = {
  position: [number, number, number];
  developerRef: RefObject<Group | null>;
  throwingArmRef: RefObject<Group | null>;
  thoughtMessage: string | null;
  onCharacterClick: () => void;
  eyesClosed: boolean;
  reducedMotion: boolean;
};

function Developer({
  position,
  developerRef,
  throwingArmRef,
  thoughtMessage,
  onCharacterClick,
  eyesClosed,
  reducedMotion,
}: DeveloperProps) {
  useFrame(({ clock }) => {
    const developer = developerRef.current;
    if (!developer) return;

    if (eyesClosed || reducedMotion) {
      developer.scale.set(1, DEVELOPER_HEIGHT_SCALE, 1);
      return;
    }

    const breath = Math.sin((clock.elapsedTime * Math.PI * 2) / 3.4);
    developer.scale.set(
      1 + breath * 0.003,
      DEVELOPER_HEIGHT_SCALE + breath * 0.009,
      1 + breath * 0.003,
    );
  });

  return (
    <group
      ref={developerRef}
      position={position}
      onClick={onCharacterClick}
    >
      <mesh
        position={[0, 1.54, -0.075]}
        scale={[1.05, 1.1, 0.68]}
      >
        <sphereGeometry args={[0.18, 12, 8]} />
        <meshStandardMaterial color={HAIR_COLOR} roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.03, 0]}>
        <boxGeometry args={[0.62, 0.7, 0.34]} />
        <meshStandardMaterial color={HOODIE_COLOR} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.3, -0.13]} scale={[1.05, 1.1, 0.7]}>
        <sphereGeometry args={[0.21, 8, 6]} />
        <meshStandardMaterial color={HOOD_COLOR} roughness={0.95} />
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
        <meshStandardMaterial color={NECK_SKIN_COLOR} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.64, 0]} scale={[0.94, 1.08, 0.96]}>
        <sphereGeometry args={[0.18, 10, 8]} />
        <meshStandardMaterial color={SKIN_COLOR} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.73, 0]} scale={[1.02, 0.58, 1.02]}>
        <sphereGeometry args={[0.185, 10, 6]} />
        <meshStandardMaterial color={HAIR_COLOR} roughness={0.95} />
      </mesh>
      <mesh position={[-0.12, 1.65, -0.17]} scale={[0.75, 0.7, 0.7]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial color={HAIR_COLOR} roughness={0.95} />
      </mesh>
      <mesh
        position={[-0.12, 1.57, -0.205]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.05, 0.007, 6, 16]} />
        <meshStandardMaterial
          color="#8a744f"
          metalness={0.25}
          roughness={0.65}
        />
      </mesh>
      <mesh
        position={[-0.12, 1.48, -0.18]}
        rotation={[0, 0, -0.12]}
      >
        <capsuleGeometry args={[0.05, 0.28, 4, 8]} />
        <meshStandardMaterial color={HAIR_COLOR} roughness={0.95} />
      </mesh>
      {[-1, 1].map((side) => (
        <group
          key={`ear-${side}`}
          position={[side * 0.18, 1.615, 0.07]}
        >
          <mesh scale={[0.45, 0.85, 0.42]}>
            <sphereGeometry args={[0.05, 10, 8]} />
            <meshStandardMaterial color={SKIN_COLOR} roughness={0.9} />
          </mesh>
          <mesh
            position={[-side * 0.008, 0, 0.013]}
            scale={[0.36, 0.58, 0.28]}
          >
            <sphereGeometry args={[0.028, 8, 6]} />
            <meshStandardMaterial color="#d5aa91" roughness={0.9} />
          </mesh>
        </group>
      ))}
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

      <group position={[0, 1.65, 0.176]}>
        {[-0.056, 0.056].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh>
              <planeGeometry args={[0.078, 0.06]} />
              <meshBasicMaterial
                color="#b9d6e8"
                transparent
                opacity={0.13}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0, 0.032, 0.004]}>
              <boxGeometry args={[0.09, 0.008, 0.008]} />
              <meshStandardMaterial
                color="#111317"
                metalness={0.25}
                roughness={0.45}
              />
            </mesh>
            <mesh position={[0, -0.032, 0.004]}>
              <boxGeometry args={[0.09, 0.008, 0.008]} />
              <meshStandardMaterial
                color="#111317"
                metalness={0.25}
                roughness={0.45}
              />
            </mesh>
            <mesh position={[-0.041, 0, 0.004]}>
              <boxGeometry args={[0.008, 0.064, 0.008]} />
              <meshStandardMaterial
                color="#111317"
                metalness={0.25}
                roughness={0.45}
              />
            </mesh>
            <mesh position={[0.041, 0, 0.004]}>
              <boxGeometry args={[0.008, 0.064, 0.008]} />
              <meshStandardMaterial
                color="#111317"
                metalness={0.25}
                roughness={0.45}
              />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0, 0.004]}>
          <boxGeometry args={[0.027, 0.008, 0.008]} />
          <meshStandardMaterial color="#111317" roughness={0.45} />
        </mesh>
        <mesh position={[-0.104, 0, -0.024]}>
          <boxGeometry args={[0.008, 0.008, 0.055]} />
          <meshStandardMaterial color="#111317" roughness={0.45} />
        </mesh>
        <mesh position={[0.104, 0, -0.024]}>
          <boxGeometry args={[0.008, 0.008, 0.055]} />
          <meshStandardMaterial color="#111317" roughness={0.45} />
        </mesh>
      </group>

      <mesh position={[0, 1.605, 0.18]} scale={[0.72, 0.62, 0.7]}>
        <sphereGeometry args={[0.026, 8, 6]} />
        <meshStandardMaterial color={NECK_SKIN_COLOR} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.56, 0.17]}>
        <boxGeometry args={[0.045, 0.006, 0.006]} />
        <meshBasicMaterial color="#563f38" />
      </mesh>
      <mesh position={[0, 0.96, 0.18]}>
        <boxGeometry args={[0.38, 0.18, 0.025]} />
        <meshStandardMaterial color={HOODIE_DETAIL_COLOR} roughness={0.9} />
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
        <meshStandardMaterial color={HOODIE_COLOR} roughness={0.9} />
      </mesh>
      <group ref={throwingArmRef} position={[-0.28, 1.4, 0]}>
        <mesh position={[-0.12, -0.08, 0]}>
          <boxGeometry args={[0.18, 0.3, 0.2]} />
          <meshStandardMaterial color={HOODIE_COLOR} roughness={0.9} />
        </mesh>
        <mesh position={[-0.32, -0.18, 0]}>
          <boxGeometry args={[0.15, 0.25, 0.17]} />
          <meshStandardMaterial color={HOODIE_COLOR} roughness={0.9} />
        </mesh>
        <mesh position={[-0.46, -0.25, 0]}>
          <sphereGeometry args={[0.09, 8, 6]} />
          <meshStandardMaterial color={SKIN_COLOR} roughness={0.9} />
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
