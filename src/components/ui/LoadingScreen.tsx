export type LoadingPhase = "loading" | "exiting" | "done";

type LoadingScreenProps = {
  phase: LoadingPhase;
  progress: number;
};

function LoadingScreen({ phase, progress }: LoadingScreenProps) {
  if (phase === "done") return null;

  return (
    <div
      className={`loading-screen${phase === "exiting" ? " loading-screen--exit" : ""}`}
      role="status"
      aria-label="Loading scene"
    >
      <div className="loading-screen__content">
        <div className="loading-orbit" aria-hidden="true">
          <span className="loading-orbit__moon" />
        </div>
        <p className="loading-screen__title">PREPARING THE NIGHT</p>
        <p className="loading-screen__caption">Setting the scene…</p>
        <p className="loading-screen__percentage">{progress}%</p>
        <div
          className="loading-progress"
          role="progressbar"
          aria-label="Loading scene"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}

export default LoadingScreen;
