import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import Developer from "./Developer";
import Fuse from "../props/Fuse";
import Lighter from "../props/Lighter";
import Piccolo from "../props/Piccolo";

const CHARACTER_POSITION: [number, number, number] = [2.75, -0.75, 0];
const ARM_PIVOT = [-0.28, 1.4] as const;
const HAND_OFFSET = [-0.46, -0.25] as const;
const PICCOLO_GRIP_OFFSET = -0.43;
const PICCOLO_CENTER_OFFSET = 0.1875;
const LIGHTER_APPROACH_END = 0.45;
const IGNITION_TIME = 0.48;
const LIGHTER_RETURN_START = 0.55;
const LIGHTER_RETURN_END = 0.95;

type ScenePosition = [number, number, number];

type ImpactReaction = {
  startedAt: number;
  knockbackX: number;
  knockbackZ: number;
  leanAngle: number;
  rotationX: number;
  rotationY: number;
  lighterStart: ScenePosition;
  lighterEnd: ScenePosition;
  lighterRotation: ScenePosition;
};

type ThrowSequenceProps = {
  reducedMotion: boolean;
  ignitionStarted: boolean;
  selfExplosion: boolean;
  piccoloGone: boolean;
  fuseLit: boolean;
  fuseBurnDuration: number;
  lighterLit: boolean;
  thoughtMessage: string | null;
  onCharacterClick: () => void;
  onIgnite: () => void;
  onImpact: (position: ScenePosition) => void;
};

function smoothStep(progress: number) {
  return progress * progress * (3 - 2 * progress);
}

function ThrowSequence({
  reducedMotion,
  ignitionStarted,
  selfExplosion,
  piccoloGone,
  fuseLit,
  fuseBurnDuration,
  lighterLit,
  thoughtMessage,
  onCharacterClick,
  onIgnite,
  onImpact,
}: ThrowSequenceProps) {
  const { size } = useThree();
  const lighterApproachEnd = reducedMotion ? 0.2 : LIGHTER_APPROACH_END;
  const ignitionTime = reducedMotion ? 0.23 : IGNITION_TIME;
  const lighterReturnStart = reducedMotion ? 0.28 : LIGHTER_RETURN_START;
  const lighterReturnEnd = reducedMotion ? 0.42 : LIGHTER_RETURN_END;
  const reactionDuration = reducedMotion ? 0.24 : 0.75;
  const lighterFlightDuration = reducedMotion ? 0.28 : 0.78;
  const aspect = size.width / Math.max(size.height, 1);
  const isNarrowScreen = aspect < 1;
  const characterX = Math.max(0.7, 2.75 * Math.min(1, aspect / (16 / 9)));
  const characterPosition: ScenePosition = [
    characterX,
    CHARACTER_POSITION[1],
    CHARACTER_POSITION[2],
  ];
  const developerRef = useRef<Group>(null);
  const throwingArmRef = useRef<Group>(null);
  const piccoloRef = useRef<Group>(null);
  const lighterRef = useRef<Group>(null);
  const impactReaction = useRef<ImpactReaction | null>(null);
  const fuseBurnProgress = useRef(0);
  const ignitionStartedAt = useRef<number | null>(null);
  const ignitionTriggered = useRef(false);
  const impactTriggered = useRef(false);

  useFrame(({ clock }) => {
    if (!ignitionStarted) {
      ignitionStartedAt.current = null;
    } else if (ignitionStartedAt.current === null) {
      ignitionStartedAt.current = clock.elapsedTime;
    }

    const ignitionElapsed =
      ignitionStartedAt.current === null
        ? 0
        : clock.elapsedTime - ignitionStartedAt.current;
    const naturalBurnProgress = Math.min(
      Math.max((ignitionElapsed - ignitionTime) / fuseBurnDuration, 0),
      1,
    );
    fuseBurnProgress.current = selfExplosion ? 1 : naturalBurnProgress;

    const handX =
      characterPosition[0] +
      ARM_PIVOT[0] +
      HAND_OFFSET[0];
    const handY =
      characterPosition[1] + ARM_PIVOT[1] + HAND_OFFSET[1];
    const heldPosition: ScenePosition = [
      handX + PICCOLO_GRIP_OFFSET,
      handY - PICCOLO_CENTER_OFFSET,
      characterPosition[2],
    ];
    const lighterStart: ScenePosition = [
      characterPosition[0] + 0.43,
      characterPosition[1] + 1.03,
      characterPosition[2] + 0.28,
    ];
    const lighterTarget: ScenePosition = [
      heldPosition[0] + 0.18,
      heldPosition[1] + 1.11,
      heldPosition[2] + 0.28,
    ];

    if (
      selfExplosion &&
      impactReaction.current === null &&
      developerRef.current &&
      lighterRef.current
    ) {
      const lighterPosition = lighterRef.current.position;
      const lighterScatter = isNarrowScreen ? 1.2 : 2.4;
      const depthScatter = isNarrowScreen ? 0.6 : 1.4;
      impactReaction.current = {
        startedAt: clock.elapsedTime,
        knockbackX: isNarrowScreen
          ? 0.12 + Math.random() * 0.28
          : 0.7 + Math.random() * 1.1,
        knockbackZ: (Math.random() - 0.5) * (isNarrowScreen ? 0.35 : 1.4),
        leanAngle: isNarrowScreen
          ? 1.4 + Math.random() * 0.15
          : -(1.4 + Math.random() * 0.15),
        rotationX: (Math.random() - 0.5) * 0.45,
        rotationY: (Math.random() - 0.5) * 0.65,
        lighterStart: [
          lighterPosition.x,
          lighterPosition.y,
          lighterPosition.z,
        ],
        lighterEnd: [
          characterPosition[0] +
            (Math.random() - 0.5) * lighterScatter,
          -0.63,
          characterPosition[2] + (Math.random() - 0.5) * depthScatter,
        ],
        lighterRotation: [
          (Math.random() - 0.5) * Math.PI * 2,
          (Math.random() - 0.5) * Math.PI * 2,
          (Math.random() - 0.5) * Math.PI * 4,
        ],
      };
    }

    const reaction = impactReaction.current;
    let reactionElapsed = 0;
    let hurtProgress = 0;
    if (reaction && developerRef.current) {
      reactionElapsed = Math.max(clock.elapsedTime - reaction.startedAt, 0);
      hurtProgress = smoothStep(
        Math.min(reactionElapsed / reactionDuration, 1),
      );
      const jolt = reducedMotion
        ? 0
        : Math.sin(Math.min(reactionElapsed / 0.22, 1) * Math.PI) * 0.14;
      const bounce = reducedMotion
        ? 0
        : Math.sin(Math.min(reactionElapsed / 0.4, 1) * Math.PI) * 0.2;
      developerRef.current.position.set(
        characterPosition[0] + reaction.knockbackX * hurtProgress + jolt,
        characterPosition[1] + hurtProgress * 0.12 + bounce,
        characterPosition[2] + reaction.knockbackZ * hurtProgress,
      );
      developerRef.current.rotation.set(
        reaction.rotationX * hurtProgress,
        reaction.rotationY * hurtProgress,
        reaction.leanAngle * hurtProgress,
      );
    }

    if (throwingArmRef.current) {
      throwingArmRef.current.rotation.z = reaction
        ? reducedMotion
          ? hurtProgress * 0.65
          : Math.sin(reactionElapsed * 18) * 0.45 * (1 - hurtProgress) +
            hurtProgress * 0.65
        : 0;
    }

    if (lighterRef.current) {
      if (reaction) {
        const flightProgress = Math.min(
          reactionElapsed / lighterFlightDuration,
          1,
        );
        const easedProgress = smoothStep(flightProgress);
        const [startX, startY, startZ] = reaction.lighterStart;
        const [endX, endY, endZ] = reaction.lighterEnd;
        lighterRef.current.position.set(
          startX + (endX - startX) * easedProgress,
          startY +
            (endY - startY) * easedProgress +
            Math.sin(flightProgress * Math.PI) *
              (reducedMotion ? 0 : 0.85),
          startZ + (endZ - startZ) * easedProgress,
        );
        lighterRef.current.rotation.set(
          reaction.lighterRotation[0] *
            easedProgress *
            (reducedMotion ? 0.15 : 1),
          reaction.lighterRotation[1] *
            easedProgress *
            (reducedMotion ? 0.15 : 1),
          reaction.lighterRotation[2] *
            easedProgress *
            (reducedMotion ? 0.15 : 1),
        );
      } else {
        let lighterPosition = lighterStart;

        if (ignitionStarted && ignitionElapsed <= lighterApproachEnd) {
          const progress = smoothStep(ignitionElapsed / lighterApproachEnd);
          lighterPosition = [
            lighterStart[0] + (lighterTarget[0] - lighterStart[0]) * progress,
            lighterStart[1] + (lighterTarget[1] - lighterStart[1]) * progress,
            lighterStart[2] + (lighterTarget[2] - lighterStart[2]) * progress,
          ];
        } else if (
          ignitionStarted &&
          ignitionElapsed < lighterReturnStart
        ) {
          lighterPosition = lighterTarget;
        } else if (
          ignitionStarted &&
          ignitionElapsed < lighterReturnEnd
        ) {
          const progress = smoothStep(
            (ignitionElapsed - lighterReturnStart) /
              (lighterReturnEnd - lighterReturnStart),
          );
          lighterPosition = [
            lighterTarget[0] + (lighterStart[0] - lighterTarget[0]) * progress,
            lighterTarget[1] + (lighterStart[1] - lighterTarget[1]) * progress,
            lighterTarget[2] + (lighterStart[2] - lighterTarget[2]) * progress,
          ];
        }

        lighterRef.current.position.set(...lighterPosition);
        lighterRef.current.rotation.z =
          ignitionStarted &&
          ignitionElapsed >= LIGHTER_APPROACH_END &&
          ignitionElapsed < LIGHTER_RETURN_START
            ? 0.35
            : 0;
      }
    }

    if (
      ignitionStarted &&
      !ignitionTriggered.current &&
      ignitionElapsed >= ignitionTime
    ) {
      ignitionTriggered.current = true;
      onIgnite();
    }

    if (!piccoloRef.current) return;
    piccoloRef.current.position.set(...heldPosition);
    if (selfExplosion && !impactTriggered.current) {
      impactTriggered.current = true;
      onImpact([
        heldPosition[0],
        heldPosition[1] + PICCOLO_CENTER_OFFSET,
        heldPosition[2],
      ]);
    }
  });

  return (
    <>
      <Developer
        position={characterPosition}
        developerRef={developerRef}
        throwingArmRef={throwingArmRef}
        thoughtMessage={piccoloGone ? null : thoughtMessage}
        onCharacterClick={onCharacterClick}
        eyesClosed={selfExplosion}
        reducedMotion={reducedMotion}
      />
      <group ref={lighterRef}>
        <Lighter lit={lighterLit} />
      </group>
      <group ref={piccoloRef} visible={!piccoloGone}>
        <Piccolo />
        <Fuse lit={fuseLit} burnProgressRef={fuseBurnProgress} />
      </group>
    </>
  );
}

export default ThrowSequence;
