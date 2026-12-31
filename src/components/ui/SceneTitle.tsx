type SceneTitleProps = {
  hidden: boolean;
};

function SceneTitle({ hidden }: SceneTitleProps) {
  return (
    <section
      className={`scene-title${hidden ? " scene-title--hidden" : ""}`}
      aria-hidden={hidden}
    >
      <p>BYEBECODER</p>
    </section>
  );
}

export default SceneTitle;
