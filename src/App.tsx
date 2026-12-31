import { Canvas } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { useEffect, useState } from "react";
import Explosion from "./components/effects/Explosion";
import ThrowSequence from "./components/character/ThrowSequence";
import Environment from "./components/scene/Environment";
import SceneAtmosphere from "./components/scene/SceneAtmosphere";
import AudioToggle from "./components/ui/AudioToggle";
import FinalScreen from "./components/ui/FinalScreen";
import LoadingScreen from "./components/ui/LoadingScreen";
import SceneControls from "./components/ui/SceneControls";
import SceneTitle from "./components/ui/SceneTitle";
import WelcomeScreen from "./components/ui/WelcomeScreen";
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
const SELF_EXPLOSION_DELAY = 5000;
const CHARACTER_CLICK_MESSAGE = "ouch, do u have a crush on me? I understand tho";
const CHARACTER_CLICK_MESSAGE_DURATION = 1500;
const THOUGHT_MESSAGES = [
  "Hey claude, make no mistakes.",
  "Ha ha ha ha! I'm a real programmer😈.",
  "I'm the best programmer in the world!😈",
  "I don't need to learn fundamentals.🔥",
];

type ScenePosition = [number, number, number];
type AppPhase = "loading" | "welcome" | "scene";

function App() {
  const reducedMotion = usePrefersReducedMotion();
  const { active: assetsLoading, progress: assetProgress } = useProgress();
  const [canvasReady, setCanvasReady] = useState(false);
  const [startingProgress] = useState(
    () => 20 + Math.floor(Math.random() * 31),
  );
  const [loadingProgress, setLoadingProgress] = useState(startingProgress);
  const [appPhase, setAppPhase] = useState<AppPhase>("loading");
  const [introComplete, setIntroComplete] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [ignitionStarted, setIgnitionStarted] = useState(false);
  const [thoughtMessageIndex, setThoughtMessageIndex] = useState<number | null>(
    null,
  );
  const [characterClickMessageVersion, setCharacterClickMessageVersion] =
    useState(0);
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
    prepareSoundEffects();
  }, []);

  useEffect(() => {
    setLoadingProgress((current) =>
      Math.max(current, reportedLoadingProgress),
    );
  }, [reportedLoadingProgress]);

  useEffect(() => {
    if (loadingProgress < 100) return;
    setAppPhase((current) => (current === "loading" ? "welcome" : current));
  }, [loadingProgress]);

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
    setCharacterClickMessageVersion(0);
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

  function enterScene() {
    prepareSoundEffects();
    setAppPhase("scene");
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

  useEffect(() => {
    if (characterClickMessageVersion === 0) return;

    const messageTimer = window.setTimeout(
      () => setCharacterClickMessageVersion(0),
      CHARACTER_CLICK_MESSAGE_DURATION,
    );

    return () => window.clearTimeout(messageTimer);
  }, [characterClickMessageVersion]);

  return (
    <main
      aria-busy={appPhase === "loading"}
      className={`scene${introComplete ? " scene--ready" : " scene--opening"}${messageVisible ? " scene--ending" : ""}`}
      onKeyDownCapture={() => prepareSoundEffects()}
      onPointerDownCapture={() => prepareSoundEffects()}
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
              characterClickMessageVersion > 0
                ? CHARACTER_CLICK_MESSAGE
                : thoughtMessageIndex === null
                  ? null
                  : THOUGHT_MESSAGES[thoughtMessageIndex]
            }
            onCharacterClick={() => {
              setThoughtMessageIndex(null);
              setCharacterClickMessageVersion((version) => version + 1);
            }}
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

      {appPhase === "scene" && (
        <>
          <AudioToggle
            muted={soundMuted}
            disabled={false}
            onToggle={() => {
              const nextMuted = !soundMuted;
              prepareSoundEffects();
              setSoundMuted(nextMuted);
              setSoundEffectsMuted(nextMuted);
            }}
          />
          <SceneTitle hidden={messageVisible} />
        </>
      )}
      {appPhase === "scene" && introComplete && !piccoloGone && (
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
      {appPhase === "loading" && <LoadingScreen progress={loadingProgress} />}
      {appPhase === "welcome" && <WelcomeScreen onEnter={enterScene} />}
    </main>
  );
}

export default App;
