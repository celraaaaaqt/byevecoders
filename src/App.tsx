import { Canvas } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { useEffect, useState } from "react";
import Explosion from "./components/effects/Explosion";
import ThrowSequence from "./components/character/ThrowSequence";
import Environment from "./components/scene/Environment";
import SceneAtmosphere from "./components/scene/SceneAtmosphere";
import AudioToggle from "./components/ui/AudioToggle";
import FinalScreen from "./components/ui/FinalScreen";
import LoadingScreen, {
  type LoadingPhase,
} from "./components/ui/LoadingScreen";
import SceneControls from "./components/ui/SceneControls";
import SceneTitle from "./components/ui/SceneTitle";
import {
  playExplosionSound,
  playSparkleSounds,
  prepareSoundEffects,
  setSoundEffectsMuted,
  startFuseSound,
} from "./audio/soundEffects";
import usePrefersReducedMotion from "./hooks/usePrefersReducedMotion";

const EXPLOSION_DURATION = 1900;
const ENDING_PAUSE_DURATION = 350;
const INTRO_DURATION = 900;
const LOADING_MIN_DURATION = 1200;
const LOADING_FADE_DURATION = 650;
const REDUCED_LOADING_DURATION = 250;
const SELF_EXPLOSION_DELAY = 5000;
const THOUGHT_MESSAGES = [
  "Hey claude, make no mistakes.",
  "Ha ha ha ha! I'm a real programmer😈.",
  "I'm the best programmer in the world!😈",
  "I don't need to learn fundamentals.🔥",
];

type ScenePosition = [number, number, number];

function App() {
  const reducedMotion = usePrefersReducedMotion();
  const { active: assetsLoading, progress: assetProgress } = useProgress();
  const [canvasReady, setCanvasReady] = useState(false);
  const [startingProgress] = useState(
    () => 20 + Math.floor(Math.random() * 31),
  );
  const [loadingProgress, setLoadingProgress] = useState(startingProgress);
  const [loadingPhase, setLoadingPhase] = useState<LoadingPhase>("loading");
  const [introComplete, setIntroComplete] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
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
  const reportedLoadingProgress = assetsLoading
    ? Math.min(99, Math.max(startingProgress, Math.round(assetProgress * 0.9)))
    : canvasReady
      ? 100
      : Math.min(90, Math.max(startingProgress, Math.round(assetProgress * 0.9)));

  useEffect(() => {
    setLoadingProgress((current) =>
      Math.max(current, reportedLoadingProgress),
    );
  }, [reportedLoadingProgress]);

  useEffect(() => {
    if (!canvasReady) return;
    if (reducedMotion) {
      const reducedMotionTimer = window.setTimeout(
        () => setLoadingPhase("done"),
        REDUCED_LOADING_DURATION,
      );
      return () => window.clearTimeout(reducedMotionTimer);
    }

    const minDisplayTimer = window.setTimeout(
      () => setLoadingPhase("exiting"),
      LOADING_MIN_DURATION,
    );
    return () => window.clearTimeout(minDisplayTimer);
  }, [canvasReady, reducedMotion]);

  useEffect(() => {
    if (loadingPhase !== "exiting") return;

    const fadeTimer = window.setTimeout(
      () => setLoadingPhase("done"),
      LOADING_FADE_DURATION,
    );
    return () => window.clearTimeout(fadeTimer);
  }, [loadingPhase]);

  useEffect(() => {
    if (reducedMotion) {
      setIntroComplete(true);
      return;
    }

    const introTimer = window.setTimeout(
      () => setIntroComplete(true),
      INTRO_DURATION,
    );
    return () => window.clearTimeout(introTimer);
  }, [reducedMotion]);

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
    }, EXPLOSION_DURATION + ENDING_PAUSE_DURATION);

    return () => window.clearTimeout(messageTimer);
  }, [explosionVisible]);

  return (
    <main
      aria-busy={loadingPhase !== "done"}
      className={`scene${introComplete ? " scene--ready" : " scene--opening"}${messageVisible ? " scene--ending" : ""}`}
    >
      <div className="scene-canvas">
        <Canvas
          camera={{ position: [0, 2.3, 10], fov: 42 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true }}
          shadows="soft"
          onCreated={() => setCanvasReady(true)}
        >
          <Environment />
          <SceneAtmosphere
            explosionActive={explosionVisible}
            explosionPosition={explosionPosition}
            reducedMotion={reducedMotion}
          />
          <ThrowSequence
            key={sceneRun}
            reducedMotion={reducedMotion}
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
          {explosionVisible && (
            <Explosion
              position={explosionPosition}
              reducedMotion={reducedMotion}
            />
          )}
        </Canvas>
      </div>

      <AudioToggle
        muted={soundMuted}
        disabled={loadingPhase !== "done"}
        onToggle={() => {
          const nextMuted = !soundMuted;
          setSoundMuted(nextMuted);
          setSoundEffectsMuted(nextMuted);
        }}
      />
      <SceneTitle hidden={messageVisible} />
      {loadingPhase === "done" && introComplete && !piccoloGone && (
        <SceneControls
          ignitionStarted={ignitionStarted}
          fuseLit={fuseLit}
          selfExplosion={selfExplosion}
          fuseCountdown={fuseCountdown}
          onLightFuse={() => {
            prepareSoundEffects();
            setLighterLit(true);
            setIgnitionStarted(true);
          }}
          onCycleThought={() =>
            setThoughtMessageIndex((current) =>
              current === null ? 0 : (current + 1) % THOUGHT_MESSAGES.length,
            )
          }
        />
      )}
      {messageVisible && (
        <FinalScreen onTryAgain={restartScene} />
      )}
      <LoadingScreen phase={loadingPhase} progress={loadingProgress} />
    </main>
  );
}

export default App;
