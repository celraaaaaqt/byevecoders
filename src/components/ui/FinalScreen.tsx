type FinalScreenProps = {
  onTryAgain: () => void;
};

function FinalScreen({ onTryAgain }: FinalScreenProps) {
  return (
    <div className="final-title-overlay">
      <h2 className="final-title">Sayonara, VIBE CODER </h2>
      <p className="scene-subtitle">Fundamentals! FUNDAMENTALS! </p>
      <button
        className="scene-action-button try-again-button"
        type="button"
        onClick={onTryAgain}
      >
        Try again
      </button>
    </div>
  );
}

export default FinalScreen;
