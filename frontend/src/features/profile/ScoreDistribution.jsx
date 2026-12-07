import Card from "../../components/common/Card";
import { formatNumber, formatMeanScore } from "../../utils/formatNumber";

// Top to bottom: 10 down to 1.
const SCORES = Array.from({ length: 10 }, (_, index) => String(10 - index));

function toCount(value) {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function ScoreDistribution({ distribution, meanScore }) {
  const rows = SCORES.map((score) => ({
    score,
    count: toCount(distribution?.[score]),
  }));

  const totalScores = rows.reduce((sum, row) => sum + row.count, 0);
  const maxCount = Math.max(...rows.map((row) => row.count));

  return (
    <Card
      as="section"
      aria-labelledby="score-distribution-heading"
      className="p-4 sm:p-6"
    >
      <h2 id="score-distribution-heading" className="text-xl font-semibold">
        Score distribution
      </h2>

      {totalScores === 0 ? (
        <p className="mt-3 text-sm text-muted">No scored anime yet.</p>
      ) : (
        <table className="mt-3 w-full text-sm">
          <caption className="sr-only">Number of anime for each score</caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Score</th>
              <th scope="col" aria-hidden="true">
                Proportion
              </th>
              <th scope="col">Entries</th>
              <th scope="col">Share</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ score, count }) => (
              <tr key={score}>
                <th
                  scope="row"
                  className="w-8 py-1.5 text-left font-medium tabular-nums"
                >
                  {score}
                </th>
                <td aria-hidden="true" className="px-3 py-1.5">
                  <div className="h-3 overflow-hidden rounded-full bg-border/60">
                    <div
                      className="h-full rounded-full bg-profile-accent"
                      style={{
                        width: `${maxCount > 0 ? (count / maxCount) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </td>
                <td className="w-14 py-1.5 text-right tabular-nums">
                  {formatNumber(count)}
                </td>
                <td className="w-12 py-1.5 text-right tabular-nums text-muted">
                  {Math.round((count / totalScores) * 100)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-t border-border pt-4">
        <div>
          <dt className="text-xs text-muted">Mean score</dt>
          <dd className="text-lg font-semibold tabular-nums">
            {formatMeanScore(meanScore)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Total scores</dt>
          <dd className="text-lg font-semibold tabular-nums">
            {formatNumber(totalScores)}
          </dd>
        </div>
      </dl>

      <p className="mt-3 text-xs text-muted">
        Decimal scores count toward their whole number (8.5 counts as 8).
      </p>
    </Card>
  );
}

export default ScoreDistribution;
