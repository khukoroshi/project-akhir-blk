import AnimeStatsCard from "./AnimeStatsCard";
import ComingSoonListCard from "./ComingSoonListCard";
import ScoreDistribution from "./ScoreDistribution";

function ProfileStats({ stats, isSelf }) {
  return (
    <div className="space-y-8">
      <section aria-labelledby="profile-statistics-heading">
        <h2 id="profile-statistics-heading" className="text-xl font-semibold">
          Statistics
        </h2>

        <div className="mt-3 grid gap-4 xl:grid-cols-2 xl:items-start">
          <AnimeStatsCard stats={stats} isSelf={isSelf} />
          <ComingSoonListCard
            headingId="last-updates-heading"
            title="Last anime updates"
          />
        </div>
      </section>

      <ScoreDistribution
        distribution={stats.scoreDistribution}
        meanScore={stats.meanScore}
      />
    </div>
  );
}

export default ProfileStats;
