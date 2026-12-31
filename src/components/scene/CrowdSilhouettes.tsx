import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Object3D, type InstancedMesh } from "three";

const CROWD_COUNT = 200;
const PEOPLE_PER_ROW = 50;
const GROUPS_PER_ROW = PEOPLE_PER_ROW / 2;
const FLOOR_HEIGHT = -0.75;

type CrowdPerson = {
  x: number;
  z: number;
  scale: number;
  rotation: number;
  lean: number;
  pairSide: number;
  gestures: boolean;
};

function seededValue(index: number, offset: number) {
  const value = Math.sin((index + 1) * 12.9898 + offset) * 43758.5453;
  return value - Math.floor(value);
}

function createCrowd(aspect: number): CrowdPerson[] {
  const halfFovTangent = Math.tan((42 * Math.PI) / 360);

  return Array.from({ length: CROWD_COUNT }, (_, index) => {
    const row = Math.floor(index / PEOPLE_PER_ROW);
    const column = index % PEOPLE_PER_ROW;
    const pairSide = column % 2 === 0 ? -1 : 1;
    const groupIndex = Math.floor(column / 2);
    const z = -8.2 - row * 1.25 + (seededValue(index, 7) - 0.5) * 0.24;
    const halfWidth = halfFovTangent * (10 - z) * aspect * 0.9;
    const slotWidth = (2 * halfWidth) / GROUPS_PER_ROW;
    const facingAngle = pairSide < 0 ? 0.72 : -0.72;

    return {
      x:
        -halfWidth +
        (groupIndex + 0.5) * slotWidth +
        pairSide * slotWidth * 0.24 +
        (seededValue(index, 19) - 0.5) * slotWidth * 0.12,
      z,
      scale: 0.72 + seededValue(index, 31) * 0.45,
      rotation: facingAngle + (seededValue(index, 43) - 0.5) * 0.3,
      lean: pairSide < 0 ? -0.035 : 0.035,
      pairSide,
      gestures: seededValue(index, 61) > 0.38,
    };
  });
}

function CrowdSilhouettes() {
  const { size } = useThree();
  const aspect = size.width / Math.max(size.height, 1);
  const people = useMemo(() => createCrowd(aspect), [aspect]);
  const bodyRef = useRef<InstancedMesh | null>(null);
  const headRef = useRef<InstancedMesh | null>(null);
  const armRef = useRef<InstancedMesh | null>(null);
  const person = useMemo(() => new Object3D(), []);

  useLayoutEffect(() => {
    const bodies = bodyRef.current;
    const heads = headRef.current;
    const arms = armRef.current;
    if (!bodies || !heads || !arms) return;

    for (let index = 0; index < people.length; index += 1) {
      const crowdMember = people[index];
      const bodyHeight = 0.76 * crowdMember.scale;

      person.position.set(
        crowdMember.x,
        FLOOR_HEIGHT + bodyHeight / 2,
        crowdMember.z,
      );
      person.rotation.set(0, crowdMember.rotation, crowdMember.lean);
      person.scale.set(
        crowdMember.scale * 0.8,
        crowdMember.scale,
        crowdMember.scale * 0.8,
      );
      person.updateMatrix();
      bodies.setMatrixAt(index, person.matrix);

      person.position.set(
        crowdMember.x,
        FLOOR_HEIGHT + bodyHeight + crowdMember.scale * 0.09,
        crowdMember.z,
      );
      person.scale.setScalar(crowdMember.scale);
      person.updateMatrix();
      heads.setMatrixAt(index, person.matrix);

      const innerSide = -crowdMember.pairSide;
      for (let armIndex = 0; armIndex < 2; armIndex += 1) {
        const side = armIndex === 0 ? innerSide : -innerSide;
        const isGesturing = armIndex === 0 && crowdMember.gestures;
        person.position.set(
          crowdMember.x + side * crowdMember.scale * 0.11,
          FLOOR_HEIGHT + bodyHeight * 0.76,
          crowdMember.z + 0.035,
        );
        person.rotation.set(
          0,
          crowdMember.rotation,
          -side * (isGesturing ? 0.95 : 0.28),
        );
        person.scale.setScalar(crowdMember.scale);
        person.updateMatrix();
        arms.setMatrixAt(index * 2 + armIndex, person.matrix);
      }
    }

    bodies.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
    arms.instanceMatrix.needsUpdate = true;
  }, [people, person]);

  return (
    <>
      <instancedMesh
        ref={bodyRef}
        args={[undefined, undefined, CROWD_COUNT]}
        frustumCulled={false}
      >
        <capsuleGeometry args={[0.12, 0.52, 4, 6]} />
        <meshBasicMaterial color="#080a0e" toneMapped={false} />
      </instancedMesh>
      <instancedMesh
        ref={headRef}
        args={[undefined, undefined, CROWD_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.095, 8, 6]} />
        <meshBasicMaterial color="#080a0e" toneMapped={false} />
      </instancedMesh>
      <instancedMesh
        ref={armRef}
        args={[undefined, undefined, CROWD_COUNT * 2]}
        frustumCulled={false}
      >
        <capsuleGeometry args={[0.035, 0.26, 3, 4]} />
        <meshBasicMaterial color="#080a0e" toneMapped={false} />
      </instancedMesh>
    </>
  );
}

export default CrowdSilhouettes;
