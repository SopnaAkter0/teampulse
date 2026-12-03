export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading">
      <div className="h-4 w-40 animate-pulse rounded-lg bg-line" />
      <div className="h-12 w-2/3 animate-pulse rounded-xl bg-line" />
      <div className="h-36 animate-pulse rounded-[22px] bg-line" />
      <div className="h-72 animate-pulse rounded-[22px] bg-line" />
    </div>
  );
}
