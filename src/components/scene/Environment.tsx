function Environment() {
  return (
    <>
      <color attach="background" args={["#101114"]} />
      <fog attach="fog" args={["#101114", 8, 26]} />

      <ambientLight intensity={0.22} />
      <pointLight
        color="#ff4d32"
        intensity={38}
        distance={18}
        position={[-4, 3, -4]}
      />
      <pointLight
        color="#4b78ff"
        intensity={10}
        distance={16}
        position={[5, 2, -2]}
      />

      <mesh
        position={[0, -0.75, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#17181c" roughness={1} />
      </mesh>
    </>
  );
}

export default Environment;
