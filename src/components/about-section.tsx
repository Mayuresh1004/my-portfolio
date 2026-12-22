import { about } from "@/data/about";

export function AboutSection({ mascot }: { mascot?: React.ReactNode }) {
  return (
    <section aria-labelledby="about" className="about">
      {mascot}
      <h2 id="about"><span className="command" aria-hidden="true"><b>$</b> cat about.md</span>About Me</h2>
      {about.map(({ id, before, emphasis, after }) => (
        <p key={id}>{before}{emphasis && <strong>{emphasis}</strong>}{after}</p>
      ))}
    </section>
  );
}
