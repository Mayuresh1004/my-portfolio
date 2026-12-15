import { about } from "@/data/about";

export function AboutSection({ mascot }: { mascot?: React.ReactNode }) {
  return (
    <section aria-labelledby="about" className="about">
      {mascot}
      <h2 id="about">About Me</h2>
      {about.map(({ before, emphasis, after }) => (
        <p key={emphasis}>{before}<strong>{emphasis}</strong>{after}</p>
      ))}
    </section>
  );
}
