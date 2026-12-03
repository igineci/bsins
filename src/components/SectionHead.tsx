export function SectionHead({ title, id }: { title: string; id: string }) {
  return (
    <header className="section-head">
      <h2 id={id}>{title}</h2>
    </header>
  );
}
