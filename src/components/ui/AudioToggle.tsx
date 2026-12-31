type AudioToggleProps = {
  muted: boolean;
  disabled: boolean;
  onToggle: () => void;
};

function AudioToggle({ muted, disabled, onToggle }: AudioToggleProps) {
  const label = muted ? "Unmute sound effects" : "Mute sound effects";

  return (
    <button
      className="scene-audio-toggle"
      type="button"
      disabled={disabled}
      aria-label={label}
      aria-pressed={!muted}
      onClick={onToggle}
      title={label}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M4 9v6h4l5 4V5L8 9H4Z"
          fill="currentColor"
          stroke="none"
        />
        {muted ? (
          <path d="m16 9 5 6m0-6-5 6" />
        ) : (
          <>
            <path d="M16 9a5 5 0 0 1 0 6" />
            <path d="M18.5 6.5a8.5 8.5 0 0 1 0 11" />
          </>
        )}
      </svg>
    </button>
  );
}

export default AudioToggle;
