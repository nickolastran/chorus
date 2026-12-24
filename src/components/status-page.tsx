/** One layout for "not here" and "that broke": what happened, then a way on. */
export function StatusPage({
  title,
  detail,
  children,
}: {
  title: string;
  detail: string;
  children: React.ReactNode;
}) {
  return (
    <div className="py-6 lg:py-12">
      <h1 className="max-w-4xl type-page">{title}</h1>
      <p className="mt-4 max-w-prose text-lg">{detail}</p>
      <div className="mt-7 flex flex-wrap gap-3">{children}</div>
    </div>
  );
}
