type LighterProps = {
  lit: boolean;
};

function Lighter({ lit }: LighterProps) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.14, 0.22, 0.08]} />
        <meshStandardMaterial
          color="#ad7841"
          metalness={0.55}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.125, 0]}>
        <boxGeometry args={[0.15, 0.045, 0.09]} />
        <meshStandardMaterial color="#c6c5c0" metalness={0.7} roughness={0.3} />
      </mesh>
      {lit && (
        <>
          <mesh position={[-0.025, 0.19, 0]} rotation={[0, 0, 0.35]}>
            <coneGeometry args={[0.035, 0.1, 6]} />
            <meshBasicMaterial color="#ffc44a" toneMapped={false} />
          </mesh>
          <pointLight
            position={[-0.025, 0.2, 0]}
            color="#ff9b32"
            intensity={0.3}
            distance={0.6}
          />
        </>
      )}
    </group>
  );
}

export default Lighter;
