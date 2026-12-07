import Card from "../../components/common/Card";

// Placeholder only; real data comes in a later task.
function ComingSoonListCard({ headingId, title, count = 3 }) {
  return (
    <Card as="section" aria-labelledby={headingId} className="p-4 sm:p-5">
      <div className="flex items-baseline gap-2">
        <h3 id={headingId} className="text-base font-semibold">
          {title}
        </h3>
        <span className="text-xs text-muted">Coming soon</span>
      </div>

      <ul aria-hidden="true" className="mt-3 space-y-2">
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            className="flex h-16 overflow-hidden rounded-md border border-border bg-canvas"
          >
            <div className="w-11 shrink-0 bg-border/60" />
            <div className="flex min-w-0 flex-1 flex-col justify-between p-2 text-xs">
              <p className="truncate text-sm text-fg">-</p>
              <p className="text-muted">-</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default ComingSoonListCard;
