type SceneControlsProps = {
  ignitionStarted: boolean;
  fuseLit: boolean;
  selfExplosion: boolean;
  fuseCountdown: number;
  onLightFuse: () => void;
  onCycleThought: () => void;
};

function SceneControls({
  ignitionStarted,
  fuseLit,
  selfExplosion,
  fuseCountdown,
  onLightFuse,
  onCycleThought,
}: SceneControlsProps) {
  return (
    <div className="scene-controls">
      {!ignitionStarted && (
        <button
          className="scene-action-button"
          type="button"
          onClick={onLightFuse}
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
          onClick={onCycleThought}
        >
          Throw  ({fuseCountdown}s)
        </button>
      )}
    </div>
  );
}

export default SceneControls;
