import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  Color,
  Object3D,
  Vector3,
  type InstancedMesh,
  type Mesh,
  type MeshBasicMaterial,
} from "three";
import {
  createRadialDirections,
  getFireworkTargetY,
  seededValue,
} from "./fireworksUtils";
import { playFireworksSound } from "../../audio/soundEffects";

const TRAIL_COUNT = 128;
const INNER_SPARK_COUNT = 72;
const SMOKE_PUFF_COUNT = 5;
const LAUNCH_SPARK_COUNT = 9;
const LAUNCH_DURATION = 1.1;
const BURST_DURATION = 2.6;
const BURST_GRAVITY = 0.28;
const GROUND_HEIGHT = -0.75;
const HORIZONTAL_SPREAD = 1.2;
const VERTICAL_SPREAD = 1.2;
const MOON_RADIUS = 0.93;
const MOON_BURST_CLEARANCE = 1.15;
const DISTANT_BURST_CLEARANCE = 0.25;
const MOON_AXIS = new Vector3(0, 1, 0);
const FIREWORK_COLORS = [
  "#ffd166",
  "#f4f6ff",
  "#ff4d6d",
  "#45b7ff",
  "#a66bff",
  "#ff55b8",
  "#55f0a0",
];

type FireworkPattern = "chrysanthemum" | "peony" | "willow" | "multicolor";

type FireworkBurstProps = {
  position: [number, number, number];
  moonPosition: [number, number, number];
  color: string;
  innerColor: string;
  pattern: FireworkPattern;
  delay: number;
  interval: number;
  radius: number;
};

function FireworkBurst({
  position,
  moonPosition,
  color,
  innerColor,
  pattern,
  delay,
  interval,
  radius,
}: FireworkBurstProps) {
  const trailRef = useRef<InstancedMesh | null>(null);
  const tipRef = useRef<InstancedMesh | null>(null);
  const innerSparkRef = useRef<InstancedMesh | null>(null);
  const smokeRef = useRef<InstancedMesh | null>(null);
  const smokeMaterialRef = useRef<MeshBasicMaterial | null>(null);
  const launchSparkRef = useRef<InstancedMesh | null>(null);
  const launchTrailRef = useRef<Mesh | null>(null);
  const launchTrailMaterialRef = useRef<MeshBasicMaterial | null>(null);
  const launchHeadRef = useRef<Mesh | null>(null);
  const launchHeadMaterialRef = useRef<MeshBasicMaterial | null>(null);
  const coreRef = useRef<Mesh | null>(null);
  const coreMaterialRef = useRef<MeshBasicMaterial | null>(null);
  const flashRef = useRef<Mesh | null>(null);
  const flashMaterialRef = useRef<MeshBasicMaterial | null>(null);
  const lastLaunchCycle = useRef<number | null>(null);
  const particle = useMemo(() => new Object3D(), []);
  const sparkVelocity = useMemo(() => new Vector3(), []);
  const sparkDriftDirection = useMemo(() => new Vector3(), []);
  const trailColor = useMemo(() => new Color(), []);
  const tipColor = useMemo(() => new Color(), []);
  const innerSparkColor = useMemo(() => new Color(), []);
  const palette = useMemo(
    () => FIREWORK_COLORS.map((paletteColor) => new Color(paletteColor)),
    [],
  );
  const sparkDirection = useMemo(() => new Vector3(), []);
  const gold = useMemo(() => new Color(color), [color]);
  const magenta = useMemo(() => new Color(innerColor), [innerColor]);
  const trailDirections = useMemo(
    () => createRadialDirections(TRAIL_COUNT, delay),
    [delay],
  );
  const innerDirections = useMemo(
    () => createRadialDirections(INNER_SPARK_COUNT, delay + 11),
    [delay],
  );
  const smokeDirections = useMemo(
    () => createRadialDirections(SMOKE_PUFF_COUNT, delay + 23),
    [delay],
  );

  useFrame(({ clock }) => {
    const trails = trailRef.current;
    const tips = tipRef.current;
    const innerSparks = innerSparkRef.current;
    const smoke = smokeRef.current;
    const smokeMaterial = smokeMaterialRef.current;
    const launchSparks = launchSparkRef.current;
    if (
      !trails ||
      !tips ||
      !innerSparks ||
      !smoke ||
      !smokeMaterial ||
      !launchSparks
    ) {
      return;
    }

    const elapsedTime = clock.elapsedTime - delay;
    const cycleTime =
      ((elapsedTime % interval) + interval) % interval;
    const cycleIndex = Math.max(0, Math.floor(elapsedTime / interval));
    const currentRadius =
      radius * (0.82 + seededValue(cycleIndex, delay + 7) * 0.36);
    const gravity =
      pattern === "willow"
        ? BURST_GRAVITY * 1.65
        : pattern === "peony"
          ? BURST_GRAVITY * 0.72
          : BURST_GRAVITY;
    const spreadExponent =
      pattern === "willow" ? 1.55 : pattern === "peony" ? 2.35 : 2;
    const speedScale =
      pattern === "peony" ? 1.12 : pattern === "willow" ? 0.88 : 1;
    const targetY = getFireworkTargetY(
      moonPosition,
      position[2],
      currentRadius,
    );
    const horizontalExtent =
      currentRadius * 1.14 * HORIZONTAL_SPREAD + MOON_RADIUS;
    const moonOverlap =
      Math.abs(position[0] - moonPosition[0]) <= horizontalExtent;
    const safeTopY =
      moonPosition[1] -
      (moonOverlap ? MOON_BURST_CLEARANCE : DISTANT_BURST_CLEARANCE);
    const safeTargetY =
      safeTopY - currentRadius * 1.14 * VERTICAL_SPREAD;
    const launchTargetY = Math.min(targetY, safeTargetY);
    const launching = cycleTime < LAUNCH_DURATION;
    const burstElapsed = cycleTime - LAUNCH_DURATION;
    const bursting = burstElapsed >= 0 && burstElapsed < BURST_DURATION;
    const launchProgress = launching ? cycleTime / LAUNCH_DURATION : 0;
    if (
      elapsedTime >= 0 &&
      launching &&
      lastLaunchCycle.current !== cycleIndex
    ) {
      if (playFireworksSound(launchProgress * LAUNCH_DURATION)) {
        lastLaunchCycle.current = cycleIndex;
      }
    }
    const launchEase = 1 - Math.pow(1 - launchProgress, 2);
    const rocketY =
      GROUND_HEIGHT + (launchTargetY - GROUND_HEIGHT) * launchEase;
    const progress = bursting ? burstElapsed / BURST_DURATION : 1;
    const expansion = 1 - Math.pow(1 - progress, spreadExponent);
    const fade = bursting
      ? Math.min(progress * 12, 1) * Math.pow(1 - progress, 0.72)
      : 0;
    const fallDistance = 0.5 * gravity * burstElapsed * burstElapsed;
    const fallSpeed = gravity * burstElapsed;

    if (launchTrailRef.current && launchTrailMaterialRef.current) {
      launchTrailRef.current.position.set(
        0,
        (GROUND_HEIGHT + rocketY) / 2,
        0,
      );
      launchTrailRef.current.scale.set(
        1,
        launching ? Math.max(rocketY - GROUND_HEIGHT, 0.001) : 0,
        1,
      );
      launchTrailMaterialRef.current.opacity = launching
        ? 0.22 + launchProgress * 0.38
        : 0;
    }

    if (launchHeadRef.current && launchHeadMaterialRef.current) {
      launchHeadRef.current.position.set(0, rocketY, 0);
      launchHeadRef.current.scale.setScalar(
        launching ? 0.72 + Math.sin(clock.elapsedTime * 30) * 0.1 : 0,
      );
      launchHeadMaterialRef.current.opacity = launching ? 0.9 : 0;
    }

    for (let index = 0; index < LAUNCH_SPARK_COUNT; index += 1) {
      const lag = 0.06 + seededValue(index, delay + 19) * 0.22;
      const sparkProgress = Math.max(0, launchProgress - lag);
      const jitter = seededValue(index, delay + 23) - 0.5;
      particle.position.set(
        jitter * 0.11,
        GROUND_HEIGHT +
          (targetY - GROUND_HEIGHT) *
            (1 - Math.pow(1 - sparkProgress, 2)),
        (seededValue(index, delay + 29) - 0.5) * 0.08,
      );
      particle.scale.setScalar(launching ? 0.45 + sparkProgress * 0.25 : 0);
      particle.updateMatrix();
      launchSparks.setMatrixAt(index, particle.matrix);
      tipColor.copy(gold).multiplyScalar(launching ? 0.6 + sparkProgress : 0);
      launchSparks.setColorAt(index, tipColor);
    }

    for (let index = 0; index < TRAIL_COUNT; index += 1) {
      const particleTurn =
        (seededValue(index, delay + cycleIndex * 53) - 0.5) *
        (pattern === "willow" ? 1.35 : 0.9);
      sparkDirection
        .copy(trailDirections[index])
        .applyAxisAngle(
          MOON_AXIS,
          cycleIndex * 2.399 + particleTurn * progress * progress,
        );
      sparkDirection.x *= HORIZONTAL_SPREAD;
      sparkDirection.y *= VERTICAL_SPREAD;
      sparkDirection.z *= HORIZONTAL_SPREAD;
      const colorIndex = Math.floor(
        seededValue(index, delay + cycleIndex * 31) * palette.length,
      );
      const particleColor =
        pattern === "multicolor" ? palette[colorIndex] : gold;
      const particleRadius =
        currentRadius *
        (pattern === "willow"
          ? 0.82 + seededValue(index, 13) * 0.36
          : 0.86 + seededValue(index, 13) * 0.28);
      const trailMultiplier =
        pattern === "willow"
          ? 1.7
          : pattern === "peony"
            ? 0.65
            : pattern === "chrysanthemum"
              ? 1.2
              : 0.95;
      const length =
        currentRadius *
        (0.1 + seededValue(index, 2) * 0.12) *
        trailMultiplier *
        (1 - progress * 0.35);
      const distance = particleRadius * expansion;
      const thickness = 0.85 + seededValue(index, 3) * 0.55;
      const twinkle =
        0.72 + 0.28 * Math.sin(clock.elapsedTime * 17 + index * 1.7);
      sparkDriftDirection.set(sparkDirection.z, 0, -sparkDirection.x);
      if (sparkDriftDirection.lengthSq() < 0.001) {
        sparkDriftDirection.set(1, 0, 0);
      } else {
        sparkDriftDirection.normalize();
      }

      particle.position.copy(sparkDirection).multiplyScalar(distance);
      particle.position.y += launchTargetY - fallDistance;
      sparkVelocity
        .copy(sparkDirection)
        .multiplyScalar(
          (particleRadius *
            spreadExponent *
            Math.pow(1 - progress, spreadExponent - 1) *
            speedScale) /
            BURST_DURATION,
        )
        .addScaledVector(
          sparkDriftDirection,
          distance * (2 * particleTurn * progress) / BURST_DURATION,
        );
      sparkVelocity.y -= fallSpeed;
      if (sparkVelocity.lengthSq() < 0.0001) {
        sparkVelocity.copy(sparkDirection);
      }
      sparkVelocity.normalize();
      particle.position.addScaledVector(sparkVelocity, -length * 0.48);
      particle.quaternion.setFromUnitVectors(MOON_AXIS, sparkVelocity);
      particle.scale.set(thickness, bursting ? length : 0, thickness);
      particle.updateMatrix();
      trails.setMatrixAt(index, particle.matrix);
      trailColor
        .copy(particleColor)
        .multiplyScalar(fade * (1.5 + thickness * 0.35) * twinkle);
      trails.setColorAt(index, trailColor);

      particle.position.copy(sparkDirection).multiplyScalar(distance);
      particle.position.y += launchTargetY - fallDistance;
      particle.scale.setScalar(bursting ? 0.8 + fade * 0.7 : 0);
      particle.updateMatrix();
      tips.setMatrixAt(index, particle.matrix);
      tipColor.copy(particleColor).multiplyScalar(fade * 2.2 * twinkle);
      tips.setColorAt(index, tipColor);
    }

    for (let index = 0; index < INNER_SPARK_COUNT; index += 1) {
      const secondaryDelay = 0.12 + seededValue(index, delay + 8) * 0.34;
      const secondaryElapsed = Math.max(0, burstElapsed - secondaryDelay);
      const secondaryDuration = BURST_DURATION - secondaryDelay;
      const secondaryProgress = Math.min(
        1,
        secondaryElapsed / secondaryDuration,
      );
      const secondaryFade =
        bursting && burstElapsed > secondaryDelay
          ? Math.min(secondaryElapsed * 8, 1) *
            Math.pow(1 - progress, 0.8)
          : 0;
      const particleTurn =
        (seededValue(index, delay + cycleIndex * 59) - 0.5) * 0.8;
      sparkDirection
        .copy(innerDirections[index])
        .applyAxisAngle(
          MOON_AXIS,
          cycleIndex * 2.399 +
            particleTurn * secondaryProgress * secondaryProgress,
        );
      sparkDirection.x *= HORIZONTAL_SPREAD;
      sparkDirection.y *= VERTICAL_SPREAD;
      sparkDirection.z *= HORIZONTAL_SPREAD;
      const sparkRadius = 0.52 + seededValue(index, 5) * 0.48;
      const particleRadius = currentRadius * sparkRadius;
      const secondaryExpansion =
        1 - Math.pow(1 - secondaryProgress, spreadExponent);
      const distance = particleRadius * secondaryExpansion;
      particle.position.copy(sparkDirection).multiplyScalar(distance);
      particle.position.y +=
        launchTargetY - 0.5 * gravity * secondaryElapsed * secondaryElapsed;
      sparkDriftDirection.set(sparkDirection.z, 0, -sparkDirection.x);
      if (sparkDriftDirection.lengthSq() < 0.001) {
        sparkDriftDirection.set(1, 0, 0);
      } else {
        sparkDriftDirection.normalize();
      }
      sparkVelocity
        .copy(sparkDirection)
        .multiplyScalar(
          (particleRadius *
            spreadExponent *
            Math.pow(1 - secondaryProgress, spreadExponent - 1) *
            speedScale) /
            secondaryDuration,
        )
        .addScaledVector(
          sparkDriftDirection,
          distance *
            (2 * particleTurn * secondaryProgress) /
            secondaryDuration,
        );
      sparkVelocity.y -= gravity * secondaryElapsed;
      sparkVelocity.normalize();
      particle.quaternion.setFromUnitVectors(MOON_AXIS, sparkVelocity);
      particle.scale.setScalar(
        secondaryFade > 0
          ? 0.38 + seededValue(index, 17) * 0.45
          : 0,
      );
      particle.updateMatrix();
      innerSparks.setMatrixAt(index, particle.matrix);
      const sparkleColor =
        pattern === "multicolor"
          ? palette[
              Math.floor(
                seededValue(index, delay + cycleIndex * 37) * palette.length,
              )
            ]
          : magenta;
      innerSparkColor
        .copy(sparkleColor)
        .multiplyScalar(
          secondaryFade *
            (1.6 + seededValue(index, 6) * 0.6) *
            (0.7 + 0.3 * Math.sin(clock.elapsedTime * 22 + index)),
        );
      innerSparks.setColorAt(index, innerSparkColor);
    }

    const smokeElapsed = Math.max(0, burstElapsed - 0.14);
    const smokeProgress = Math.min(
        1,
        smokeElapsed / (BURST_DURATION - 0.14),
    );
    smokeMaterial.opacity =
        bursting && burstElapsed > 0.14
          ? 0.085 * Math.pow(1 - smokeProgress, 1.25)
          : 0;
    for (let index = 0; index < SMOKE_PUFF_COUNT; index += 1) {
        sparkDirection
          .copy(smokeDirections[index])
          .applyAxisAngle(MOON_AXIS, cycleIndex * 2.399);
        sparkDirection.x *= HORIZONTAL_SPREAD;
        sparkDirection.y *= VERTICAL_SPREAD;
        sparkDirection.z *= HORIZONTAL_SPREAD;
        const puffSize = 0.72 + seededValue(index, 29) * 0.56;
        const puffSpread =
          currentRadius * (0.16 + smokeProgress * 0.28) * puffSize;
        particle.position.copy(sparkDirection).multiplyScalar(puffSpread);
        particle.position.y +=
          launchTargetY - 0.5 * gravity * smokeElapsed * smokeElapsed * 0.25;
        particle.scale.set(
          (0.3 + smokeProgress * 0.68) * puffSize,
          (0.24 + smokeProgress * 0.55) * puffSize,
          (0.3 + smokeProgress * 0.68) * puffSize,
        );
        particle.updateMatrix();
        smoke.setMatrixAt(index, particle.matrix);
    }

    trails.instanceMatrix.needsUpdate = true;
    tips.instanceMatrix.needsUpdate = true;
    innerSparks.instanceMatrix.needsUpdate = true;
    smoke.instanceMatrix.needsUpdate = true;
    launchSparks.instanceMatrix.needsUpdate = true;
    if (trails.instanceColor) trails.instanceColor.needsUpdate = true;
    if (tips.instanceColor) tips.instanceColor.needsUpdate = true;
    if (innerSparks.instanceColor) {
      innerSparks.instanceColor.needsUpdate = true;
    }
    if (launchSparks.instanceColor) {
      launchSparks.instanceColor.needsUpdate = true;
    }

    if (coreRef.current && coreMaterialRef.current) {
      coreRef.current.position.set(
        0,
        launchTargetY - fallDistance * 0.2,
        0.05,
      );
      coreRef.current.scale.setScalar(bursting ? 0.8 + fade * 1.1 : 0);
      coreMaterialRef.current.opacity = bursting ? fade : 0;
    }

    if (flashRef.current && flashMaterialRef.current) {
      const flashProgress = bursting
        ? Math.max(0, 1 - burstElapsed / 0.14)
        : 0;
      flashRef.current.position.set(0, launchTargetY, 0.08);
      flashRef.current.scale.setScalar(
        flashProgress > 0 ? 0.65 + (1 - flashProgress) * 2.8 : 0,
      );
      flashMaterialRef.current.opacity = flashProgress;
    }
  });

  return (
    <group position={[position[0], 0, position[2]]}>
      <instancedMesh
        ref={smokeRef}
        args={[undefined, undefined, SMOKE_PUFF_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial
          ref={smokeMaterialRef}
          color="#aeb5c0"
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>
      <mesh ref={launchTrailRef} scale={[1, 0, 1]}>
        <cylinderGeometry args={[0.016, 0.034, 1, 6]} />
        <meshBasicMaterial
          ref={launchTrailMaterialRef}
          color={color}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh ref={launchHeadRef} scale={0}>
        <sphereGeometry args={[0.08, 8, 6]} />
        <meshBasicMaterial
          ref={launchHeadMaterialRef}
          color="#fff5d6"
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <instancedMesh
        ref={launchSparkRef}
        args={[undefined, undefined, LAUNCH_SPARK_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.024, 5, 4]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.8}
          depthWrite={false}
          toneMapped={false}
          blending={AdditiveBlending}
        />
      </instancedMesh>
      <instancedMesh
        ref={trailRef}
        args={[undefined, undefined, TRAIL_COUNT]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.008, 0.016, 1, 5]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.92}
          depthWrite={false}
          toneMapped={false}
          blending={AdditiveBlending}
        />
      </instancedMesh>
      <instancedMesh
        ref={tipRef}
        args={[undefined, undefined, TRAIL_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.035, 6, 5]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.9}
          depthWrite={false}
          toneMapped={false}
          blending={AdditiveBlending}
        />
      </instancedMesh>
      <instancedMesh
        ref={innerSparkRef}
        args={[undefined, undefined, INNER_SPARK_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.034, 6, 5]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.88}
          depthWrite={false}
          toneMapped={false}
          blending={AdditiveBlending}
        />
      </instancedMesh>
      <mesh ref={coreRef} scale={0}>
        <sphereGeometry args={[0.16, 8, 6]} />
        <meshBasicMaterial
          ref={coreMaterialRef}
          color={innerColor}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh ref={flashRef} scale={0}>
        <sphereGeometry args={[0.2, 8, 6]} />
        <meshBasicMaterial
          ref={flashMaterialRef}
          color="#fff7df"
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

type BackgroundFireworksProps = {
  backgroundX: number;
  moonPosition: [number, number, number];
};

function BackgroundFireworks({
  backgroundX,
  moonPosition,
}: BackgroundFireworksProps) {
  return (
    <>
      <FireworkBurst
        position={[-backgroundX * 0.42, 0, -8.5]}
        moonPosition={moonPosition}
        color="#ffc45b"
        innerColor="#fff1c2"
        pattern="chrysanthemum"
        delay={0.8}
        interval={7.2}
        radius={1.5}
      />
      <FireworkBurst
        position={[backgroundX * 0.38, 0, -8.8]}
        moonPosition={moonPosition}
        color="#4eb9ff"
        innerColor="#f4f6ff"
        pattern="peony"
        delay={2.1}
        interval={7.8}
        radius={1.74}
      />
      <FireworkBurst
        position={[-backgroundX * 0.12, 0, -9]}
        moonPosition={moonPosition}
        color="#ff4c54"
        innerColor="#ffe66d"
        pattern="multicolor"
        delay={3.5}
        interval={8.8}
        radius={1.32}
      />
      <FireworkBurst
        position={[backgroundX * 0.28, 0, -8.3]}
        moonPosition={moonPosition}
        color="#d8c28d"
        innerColor="#f4f6ff"
        pattern="willow"
        delay={4.9}
        interval={7.6}
        radius={1.44}
      />
      <FireworkBurst
        position={[-backgroundX * 0.68, 0, -8.7]}
        moonPosition={moonPosition}
        color="#9c5bff"
        innerColor="#ff63d3"
        pattern="chrysanthemum"
        delay={6.1}
        interval={8.9}
        radius={1.62}
      />
      <FireworkBurst
        position={[backgroundX * 0.08, 0, -8.4]}
        moonPosition={moonPosition}
        color="#f4f6ff"
        innerColor="#42a5ff"
        pattern="peony"
        delay={7.8}
        interval={7.8}
        radius={1.56}
      />
      <FireworkBurst
        position={[-backgroundX * 0.88, 0, -8.2]}
        moonPosition={moonPosition}
        color="#ff8a35"
        innerColor="#ffe16a"
        pattern="multicolor"
        delay={9.1}
        interval={9.6}
        radius={1.46}
      />
      <FireworkBurst
        position={[backgroundX * 0.72, 0, -9.1]}
        moonPosition={moonPosition}
        color="#d8d4c6"
        innerColor="#d8f0ff"
        pattern="willow"
        delay={10.6}
        interval={10}
        radius={1.68}
      />
      <FireworkBurst
        position={[-backgroundX * 0.32, 0, -8.3]}
        moonPosition={moonPosition}
        color="#ffd447"
        innerColor="#a45bff"
        pattern="chrysanthemum"
        delay={12.4}
        interval={9.4}
        radius={1.26}
      />
      <FireworkBurst
        position={[backgroundX * 0.05, 0, -9.2]}
        moonPosition={moonPosition}
        color="#5d9fff"
        innerColor="#b8ff62"
        pattern="multicolor"
        delay={14}
        interval={10.5}
        radius={1.54}
      />
    </>
  );
}

export default BackgroundFireworks;
