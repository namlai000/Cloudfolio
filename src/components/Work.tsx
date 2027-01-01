/** @jsxRuntime automatic */
import Simulation from "./Simulation.tsx";
import type { Profile } from "../schema";
export default function Work({ projects }: Pick<Profile, "projects">) {
  return (
    <section id="work">
      <h2>Selected projects</h2>
      <Simulation />
      {projects.map(
        ({
          id,
          name,
          dates,
          role,
          summary,
          detail,
          flow,
          decision,
          comparison,
          simulation,
        }) => (
          <article id={id} data-simulation={simulation} key={id}>
            <span className="date">{dates}</span>
            <div>
              <h3>{name}</h3>
              <small>{role}</small>
              <p>{summary}</p>
              {comparison && (
                <div className="comparison">
                  <div>
                    <span>One at a time</span>
                    <b />
                    <b />
                    <b />
                    <b />
                  </div>
                  <div>
                    <span>In parallel</span>
                    <b />
                    <b />
                    <b />
                    <b />
                  </div>
                  <button type="button" className="replay">
                    Replay comparison
                  </button>
                  <small>{comparison}</small>
                </div>
              )}
              <details>
                <summary>
                  Technical details<span className="sr-only"> for {name}</span>
                </summary>
                {flow && (
                  <div>
                    <ol className="flow" aria-label="System flow">
                      {flow.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                    <button type="button" className="replay">
                      Replay flow
                    </button>
                  </div>
                )}
                {decision && (
                  <p>
                    <strong>Design considerations. </strong>
                    {decision}
                  </p>
                )}
                <p>{detail}</p>
              </details>
            </div>
          </article>
        ),
      )}
    </section>
  );
}
