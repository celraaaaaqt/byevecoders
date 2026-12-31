import { Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";

function Piccolo() {
  const model = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (model.current) {
      model.current.rotation.y = Math.sin(clock.elapsedTime * 0.45) * 0.08;
    }
  });

  return (
    <group ref={model} position={[0, 0.1875, 0]} scale={1.4}>
      <mesh castShadow>
        <cylinderGeometry args={[0.4, 0.4, 1.25, 32]} />
        <meshStandardMaterial
          color="#b62528"
          emissive="#5c1014"
          emissiveIntensity={0.35}
          roughness={0.55}
        />
      </mesh>

      <mesh position={[0, 0.53, 0]}>
        <cylinderGeometry args={[0.41, 0.41, 0.09, 32]} />
        <meshStandardMaterial
          color="#e5bd68"
          emissive="#6f5020"
          emissiveIntensity={0.25}
          metalness={0.65}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, -0.53, 0]}>
        <cylinderGeometry args={[0.41, 0.41, 0.09, 32]} />
        <meshStandardMaterial
          color="#e5bd68"
          emissive="#6f5020"
          emissiveIntensity={0.25}
          metalness={0.65}
          roughness={0.3}
        />
      </mesh>

      <mesh position={[0, 0, 0.38]}>
        <boxGeometry args={[0.68, 0.4, 0.025]} />
        <meshStandardMaterial
          color="#e5bd68"
          metalness={0.35}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 0, 0.397]}>
        <boxGeometry args={[0.63, 0.35, 0.02]} />
        <meshStandardMaterial color="#3a1718" roughness={0.65} />
      </mesh>
      <Text
        position={[0, 0, 0.411]}
        fontSize={0.075}
        lineHeight={1.15}
        maxWidth={0.59}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        color="#ffe8b0"
      >
        {"GOODBYE \n VIBECODER"}
      </Text>
    </group>
  );
}

export default Piccolo;
