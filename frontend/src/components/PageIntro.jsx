export default function PageIntro({ title, description, children }) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-3xl font-bold tracking-tight text-bronze sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 leading-relaxed">{description}</p>
      {children}
    </section>
  );
}
