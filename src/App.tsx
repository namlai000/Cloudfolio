/** @jsxRuntime automatic */
import type { Profile } from "./schema";
import Infrastructure from "./components/Infrastructure.tsx";
import Work from "./components/Work.tsx";
import Globe from "./components/Globe.tsx";

export default function App({ profile: p }: { profile: Profile }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <canvas
        className="world"
        aria-hidden="true"
        data-route={JSON.stringify(
          p.route?.map((point) => [point.longitude, point.latitude]),
        )}
      />
      <header>
        <a className="mark" href="#home" aria-label={p.name + ", home"}>
          {p.mark}
        </a>
        <nav aria-label="Main navigation">
          <a href="#work">Projects</a>
          <a href="#expertise">Career</a>
          <a href="#skills">Skills</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <section className="hero" id="home">
          <div>
            <p className="label">{p.role}</p>
            <h1>{p.name}</h1>
            <p className="intro">{p.intro}</p>
            <p className="availability">{p.availability}</p>
            <div className="actions">
              {p.resume && (
                <a className="primary" href={p.resume} download>
                  Download CV
                </a>
              )}
              <a className={p.resume ? undefined : "primary"} href="#work">
                Projects ↓
              </a>
              <a href={"mailto:" + p.email}>Email me</a>
            </div>
          </div>
          <Infrastructure />
        </section>
        <Work projects={p.projects} />
        <section id="expertise">
          <h2>Career milestones</h2>
          <ol className="timeline">
            {p.career.map((event, i) => (
              <li key={i}>
                <strong>{event.dates}</strong>
                {event.description}{" "}
                {event.anchor && <a href={"#" + event.anchor}>{event.label}</a>}
              </li>
            ))}
          </ol>
        </section>
        <section id="skills">
          <h2>Technical skills</h2>
          {p.skills.map(({ title, skills }) => (
            <div className="row" key={title}>
              <strong>{title}</strong>
              <span>{skills.join(", ")}</span>
            </div>
          ))}
        </section>
        <section id="about">
          <div className="background">
            <div>
              <h2>About me</h2>
              <p>{p.about}</p>
            </div>
            {p.route && <Globe route={p.route} />}
          </div>
          <div className="about-side">
            {p.education && (
              <div>
                <h3>Education</h3>
                <strong>{p.education.degree}</strong>
                <div className="detail-sub">{p.education.school}</div>
              </div>
            )}
            {p.certificates?.length ? (
              <div>
                <h3>Certifications earned</h3>
                <ul className="cert-list">
                  {p.certificates.map((c) => (
                    <li key={c.title}>
                      {c.title} <small>{c.detail}</small>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {p.languages?.length ? (
              <div>
                <h3>Languages</h3>
                {p.languages.map((l) => (
                  <div className="lang-row" key={l.name}>
                    <strong>{l.name}</strong>
                    <span>{l.level}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </section>
        <section id="contact">
          <div className="signature" aria-hidden="true">
            <i />
            <i />
            <i />
            <strong>{p.mark}</strong>
          </div>
          <h2>Contact</h2>
          <p>{p.contact}</p>
          <div className="actions">
            <a href={"mailto:" + p.email}>{p.email}</a>
            {p.links.map((link) => (
              <a key={link.url} href={link.url}>
                {link.label}
              </a>
            ))}
          </div>
        </section>
      </main>
      <footer>
        © {new Date().getUTCFullYear()} {p.name}{" "}
        <a href="#home">Back to top ↑</a>
      </footer>
    </>
  );
}
