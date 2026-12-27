/** A large title on the left, the form on the right. */
export function AuthShell({
  title,
  detail,
  children,
}: {
  title: string;
  detail?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-7 lg:grid-cols-12 lg:pt-10">
      <div className="lg:col-span-6">
        <h1 className="type-title text-[clamp(2.25rem,6vw,5rem)]">{title}</h1>
        {detail && <p className="mt-4 max-w-md text-lg">{detail}</p>}
      </div>
      <div className="max-w-md lg:col-span-5 lg:col-start-8 lg:max-w-none">
        {children}
      </div>
    </div>
  );
}
