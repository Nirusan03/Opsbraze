/**
 * A single panel in the middle of the page, with its edges drawn out to the
 * sides of the screen. Used for login, signup and the not-found page.
 */
export function CenteredPlate({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh grid-cols-[minmax(1rem,1fr)_minmax(0,27.5rem)_minmax(1rem,1fr)] grid-rows-[minmax(1rem,1fr)_auto_minmax(1rem,1fr)] overflow-hidden">
      <span aria-hidden className="col-start-2 row-span-3 row-start-1 border-x" />
      <span aria-hidden className="col-span-3 col-start-1 row-start-2 border-y" />
      <div className="relative z-10 col-start-2 row-start-2 border border-input bg-card p-6 shadow-surface sm:p-10">
        {children}
      </div>
    </main>
  );
}
