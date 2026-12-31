import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import Explosion from "./Explosion";
import SceneAtmosphere from "./SceneAtmosphere";
import {
  playExplosionSound,
  playSparkleSounds,
  prepareSoundEffects,
  startFuseSound,
} from "./soundEffects";
import ThrowSequence from "./ThrowSequence";

const EXPLOSION_DURATION = 1900;
const SELF_EXPLOSION_DELAY = 5000;
const THOUGHT_MESSAGES = [
  "Hey claude, make no mistakes.",
  "Ha ha ha ha! I'm a real programmer😈.",
  "I'm the best programmer in the world!😈",
  "I don't need to learn fundamentals.🔥",
];

type ScenePosition = [number, number, number];

function Environment() {
  return (
    <>
      <color attach="background" args={["#101114"]} />
      <fog attach="fog" args={["#101114", 7, 30]} />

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

function App() {
  const [ignitionStarted, setIgnitionStarted] = useState(false);
  const [thoughtMessageIndex, setThoughtMessageIndex] = useState<number | null>(
    null,
  );
  const [piccoloGone, setPiccoloGone] = useState(false);
  const [lighterLit, setLighterLit] = useState(false);
  const [fuseLit, setFuseLit] = useState(false);
  const [selfExplosion, setSelfExplosion] = useState(false);
  const [fuseCountdown, setFuseCountdown] = useState(
    SELF_EXPLOSION_DELAY / 1000,
  );
  const [explosionVisible, setExplosionVisible] = useState(false);
  const [explosionPosition, setExplosionPosition] = useState<ScenePosition>([
    0,
    0.1875,
    0,
  ]);
  const [messageVisible, setMessageVisible] = useState(false);
  const [sceneRun, setSceneRun] = useState(0);

  function restartScene() {
    setIgnitionStarted(false);
    setThoughtMessageIndex(null);
    setPiccoloGone(false);
    setLighterLit(false);
    setFuseLit(false);
    setSelfExplosion(false);
    setFuseCountdown(SELF_EXPLOSION_DELAY / 1000);
    setExplosionVisible(false);
    setExplosionPosition([0, 0.1875, 0]);
    setMessageVisible(false);
    setSceneRun((run) => run + 1);
  }

  useEffect(() => {
    if (!fuseLit || piccoloGone) return;

    const deadline = Date.now() + SELF_EXPLOSION_DELAY;
    const countdownTimer = window.setInterval(() => {
      setFuseCountdown(
        Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
      );
    }, 250);
    const selfExplosionTimer = window.setTimeout(
      () => setSelfExplosion(true),
      SELF_EXPLOSION_DELAY,
    );

    return () => {
      window.clearInterval(countdownTimer);
      window.clearTimeout(selfExplosionTimer);
    };
  }, [fuseLit, piccoloGone]);

  useEffect(() => {
    if (!explosionVisible) return;

    const messageTimer = window.setTimeout(() => {
      setExplosionVisible(false);
      setMessageVisible(true);
    }, EXPLOSION_DURATION);

    return () => window.clearTimeout(messageTimer);
  }, [explosionVisible]);

  return (
    <main className="scene">
      <div className="scene-canvas">
        <Canvas
          camera={{ position: [0, 2.3, 10], fov: 42 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true }}
          shadows="soft"
        >
          <Environment />
          <SceneAtmosphere />
          <ThrowSequence
            key={sceneRun}
            ignitionStarted={ignitionStarted}
            selfExplosion={selfExplosion}
            piccoloGone={piccoloGone}
            fuseLit={fuseLit}
            fuseBurnDuration={SELF_EXPLOSION_DELAY / 1000}
            lighterLit={lighterLit}
            thoughtMessage={
              thoughtMessageIndex === null
                ? null
                : THOUGHT_MESSAGES[thoughtMessageIndex]
            }
            onIgnite={() => {
              setFuseLit(true);
              startFuseSound();
              setLighterLit(false);
              setFuseCountdown(SELF_EXPLOSION_DELAY / 1000);
            }}
            onImpact={(position) => {
              playExplosionSound();
              playSparkleSounds();
              setPiccoloGone(true);
              setExplosionPosition(position);
              setExplosionVisible(true);
            }}
          />
          {explosionVisible && <Explosion position={explosionPosition} />}
        </Canvas>
      </div>

      <section
        className={`scene-title${messageVisible ? " scene-title--hidden" : ""}`}
        aria-hidden={messageVisible}
      >
        <p>DON'T SKIP FUNDAMENTALS</p>
       
      </section>
      {!piccoloGone && (
        <div className="scene-controls">
          {!ignitionStarted && (
            <button
              className="scene-action-button"
              type="button"
              onClick={() => {
                prepareSoundEffects();
                setLighterLit(true);
                setIgnitionStarted(true);
              }}
            >
              Light fuse
            </button>
          )}
          {ignitionStarted && !fuseLit && (
            <p className="scene-status" role="status">
              Lighting fuse…
            </p>
          )}
          {fuseLit && !selfExplosion && (
            <button
              className="scene-action-button"
              type="button"
              onClick={() =>
                setThoughtMessageIndex((current) =>
                  current === null
                    ? 0
                    : (current + 1) % THOUGHT_MESSAGES.length,
                )
              }
            >
              Throw  ({fuseCountdown}s)
            </button>
          )}
        </div>
      )}
      {messageVisible && (
        <div className="final-title-overlay">
          <h2 className="final-title">Sayonara, VIBE CODER </h2>
          <p className="scene-subtitle">Fundamentals! FUNDAMENTALS! </p>
          <button
            className="scene-action-button try-again-button"
            type="button"
            onClick={restartScene}
          >
            Try again
          </button>
        </div>
      )}
    </main>
  );
}

export default App;
