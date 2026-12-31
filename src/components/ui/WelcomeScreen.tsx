import { useEffect, useRef } from "react";
import type {
	Fireworks as FireworksInstance,
	FireworksOptions,
} from "fireworks-js";

type WelcomeScreenProps = {
	onEnter: () => void;
};

const FIREWORK_OPTIONS = {
	acceleration: 1.04,
	autoresize: true,
	brightness: { min: 65, max: 95 },
	decay: { min: 0.014, max: 0.026 },
	delay: { min: 42, max: 78 },
	explosion: 5,
	flickering: 55,
	friction: 0.96,
	gravity: 1.2,
	hue: { min: 0, max: 360 },
	intensity: 16,
	lineStyle: "round",
	lineWidth: {
		explosion: { min: 1, max: 3 },
		trace: { min: 1, max: 2 },
	},
	mouse: { click: false, max: 1, move: false },
	opacity: 0.18,
	particles: 44,
	rocketsPoint: { min: 10, max: 90 },
	sound: { enabled: false },
	traceLength: 3,
	traceSpeed: 6.5,
} satisfies FireworksOptions;

function WelcomeScreen({ onEnter }: WelcomeScreenProps) {
	const fireworksContainer = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const container = fireworksContainer.current;
		if (!container) return;

		let disposed = false;
		let fireworks: FireworksInstance | null = null;

		void import("fireworks-js")
			.then(({ Fireworks }) => {
				if (disposed) return;

				fireworks = new Fireworks(container, FIREWORK_OPTIONS);
				fireworks.start();
			})
			.catch((error: unknown) => {
				console.error("Unable to load welcome fireworks:", error);
			});

		return () => {
			disposed = true;
			fireworks?.stop(true);
		};
	}, []);

	return (
		<section
			className="welcome-screen"
			aria-labelledby="welcome-screen__greeting"
		>
			<div
				ref={fireworksContainer}
				className="welcome-screen__fireworks"
				aria-hidden="true"
			/>
			<div className="welcome-screen__content">
				<p className="welcome-screen__eyebrow">A NEW YEAR BEGINS</p>
				<h1 id="welcome-screen__greeting" className="welcome-screen__greeting">
					Happy New Year!!
				</h1>
				<button
					className="welcome-screen__button"
					type="button"
					onClick={onEnter}
				>
					LET'S GOOO!
				</button>
			</div>
		</section>
	);
}

export default WelcomeScreen;
