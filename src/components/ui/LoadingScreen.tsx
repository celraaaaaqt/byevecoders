type LoadingScreenProps = {
  progress: number;
};

function LoadingScreen({ progress }: LoadingScreenProps) {
  return (
    <div
      className="loading-screen"
      role="status"
      aria-label="Loading scene"
    >
      <div className="loading-screen__content">
        <div className="loading-orbit" aria-hidden="true">
          <span className="loading-orbit__moon" />
        </div>
        <p className="loading-screen__title">PREPARING THE EVENT </p>
        <p className="loading-screen__caption">Setting...</p>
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
