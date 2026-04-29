"use client";

const splitLines = (value) =>
  (value || "")
    .split(/\n|•/)
    .map((line) => line.trim())
    .filter(Boolean);

const splitBullets = (value) =>
  (value || "")
    .split(/\n|•/)
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);

function Section({ title, children }) {
  return (
    <section className="mb-3">
      <div className="border-b border-neutral-400 pb-1">
        <h2 className="text-[15px] font-bold uppercase tracking-wide text-neutral-900">
          {title}
        </h2>
      </div>
      <div className="pt-1.5">{children}</div>
    </section>
  );
}

function InlineDotList({ items }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] text-neutral-800">
      {items.map((item, index) => (
        <span key={`${item}-${index}`} className="flex items-center gap-3">
          <span>{item}</span>
          {index < items.length - 1 ? <span className="text-neutral-500">|</span> : null}
        </span>
      ))}
    </div>
  );
}

function ResumeEntry({ title, meta, subMeta, bullets }) {
  return (
    <div className="mb-2 last:mb-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[14px] font-semibold leading-tight text-neutral-900">{title}</p>
          {subMeta ? (
            <p className="text-[13px] italic text-neutral-800">{subMeta}</p>
          ) : null}
        </div>
        {meta ? <p className="text-[13px] italic text-neutral-800 whitespace-nowrap">{meta}</p> : null}
      </div>
      {bullets?.length ? (
        <ul className="mt-1 space-y-0.5 pl-4 text-[13px] leading-5 text-neutral-900">
          {bullets.map((bullet, index) => (
            <li key={`${bullet}-${index}`} className="list-disc">
              {bullet}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default function ResumeTemplate({ resume }) {
  const contactItems = [
    resume?.phone,
    resume?.location,
    resume?.email,
    resume?.linkedin,
    resume?.github,
  ].filter(Boolean);

  const skillLines = splitLines(resume?.skills);
  const objective = (resume?.summary || "").trim();

  return (
    <div
      className="mx-auto w-full max-w-[794px] bg-white px-6 py-6 text-[13px] leading-5 text-neutral-900 shadow-sm"
      style={{ fontFamily: '"Times New Roman", Times, serif' }}
    >
      <header className="border-b border-neutral-400 pb-2 text-center">
        <h1 className="text-[30px] font-semibold leading-tight text-neutral-900">
          {resume?.fullName || "Your Name"}
        </h1>
        <div className="mt-1">
          <InlineDotList items={contactItems} />
        </div>
      </header>

      {objective ? (
        <Section title="Objective">
          <p className="text-[13px] leading-5 text-neutral-900">{objective}</p>
        </Section>
      ) : null}

      {resume?.education?.length ? (
        <Section title="Education">
          {resume.education.map((entry, index) => {
            const dateRange = entry.current
              ? `${entry.startDate} - Present`
              : `${entry.startDate} - ${entry.endDate}`;

            return (
              <div key={`${entry.title}-${index}`} className="mb-2 last:mb-0">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[14px] font-semibold text-neutral-900">{entry.title}</p>
                  <p className="whitespace-nowrap text-[13px] italic text-neutral-800">{dateRange}</p>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[13px] text-neutral-900">{entry.organization}</p>
                  <p className="text-[13px] text-neutral-800">{entry.description}</p>
                </div>
              </div>
            );
          })}
        </Section>
      ) : null}

      {skillLines.length ? (
        <Section title="Technical Skills">
          <ul className="space-y-0.5">
            {skillLines.map((line, index) => {
              const [label, ...rest] = line.split(":");
              const value = rest.join(":").trim();
              return (
                <li key={`${line}-${index}`} className="text-[13px] leading-5 text-neutral-900">
                  <span className="font-semibold">{label.trim()}:</span>{" "}
                  <span>{value || label.trim()}</span>
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null}

      {resume?.projects?.length ? (
        <Section title="Projects">
          {resume.projects.map((entry, index) => {
            const bullets = splitBullets(entry.description);
            return (
              <ResumeEntry
                key={`${entry.title}-${index}`}
                title={entry.title}
                meta={entry.organization}
                subMeta={null}
                bullets={bullets}
              />
            );
          })}
        </Section>
      ) : null}

      {resume?.experience?.length ? (
        <Section title="Experience">
          {resume.experience.map((entry, index) => {
            const dateRange = entry.current
              ? `${entry.startDate} - Present`
              : `${entry.startDate} - ${entry.endDate}`;
            const bullets = splitBullets(entry.description);

            return (
              <ResumeEntry
                key={`${entry.title}-${index}`}
                title={entry.title}
                meta={dateRange}
                subMeta={entry.organization}
                bullets={bullets}
              />
            );
          })}
        </Section>
      ) : null}
    </div>
  );
}