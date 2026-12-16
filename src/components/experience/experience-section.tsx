import { SectionSprite } from "../section-sprite";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { experiences, type Experience } from "@/data/experience";
import { technologies } from "@/data/technologies";
import "./experience.css";

const month = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function Month({ value }: { value: string }) {
  return <time dateTime={value}>{month.format(new Date(value + "-01T00:00:00Z"))}</time>;
}

function ExperienceItem({ job }: { job: Experience }) {
  const { role, company, companyUrl, location, startDate, endDate } = job;
  return (
    <li className="job" data-current={endDate === null}>
      <div className="job-heading">
        <h3>{role}</h3>
        <p className="job-company">
          {companyUrl ? (
            <a href={companyUrl} target="_blank" rel="noopener noreferrer">
              {company}<ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : <span>{company}</span>}
          <span className="job-location">{location}</span>
        </p>
        <p className="job-dates">
          <Month value={startDate} /> – {endDate === null ? "Present" : <Month value={endDate} />}
        </p>
      </div>
      <ul className="job-tasks" role="list">
        {job.responsibilities.map(task => <li key={task}>{task}</li>)}
      </ul>
      <ul className="job-tools" role="list" aria-label="Technologies used">
        {job.technologies.map(id => {
          const tool = technologies.find(item => item.id === id);
          return tool && (
            <li key={id} style={{ "--brand": tool.brandColor } as CSSProperties}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <use href={"/assets/technologies.svg#" + id} />
              </svg>
              {tool.name}
            </li>
          );
        })}
      </ul>
    </li>
  );
}

export function ExperienceSection() {
  const sorted = [...experiences].sort((a, b) => b.startDate.localeCompare(a.startDate));
  return (
    <section id="experience" aria-labelledby="experience-title">
      <h2 id="experience-title">
        <span className="command" aria-hidden="true"><b>$</b> git log --graph</span>
        Experience<SectionSprite placement="experience" />
      </h2>
      <ol role="list">
        {sorted.map(job => <ExperienceItem key={job.id} job={job} />)}
      </ol>
    </section>
  );
}
