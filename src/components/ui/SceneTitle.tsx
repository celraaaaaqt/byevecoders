type SceneTitleProps = {
  hidden: boolean;
};

function SceneTitle({ hidden }: SceneTitleProps) {
  return (
    <section
      className={`scene-title${hidden ? " scene-title--hidden" : ""}`}
      aria-hidden={hidden}
    >
      <p>DON'T SKIP FUNDAMENTALS</p>
    </section>
  );
}

export default SceneTitle;
