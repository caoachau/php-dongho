export default function PageIntro({ title, description, children }) {
  return (
    <section className="store-panel p-5 sm:p-9">
      <h1 className="store-title">{title}</h1>
      {description && (
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          {description}
        </p>
      )}
      {children}
    </section>
  );
}
