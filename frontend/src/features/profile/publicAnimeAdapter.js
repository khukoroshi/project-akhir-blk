// PublicAnime (camelCase) -> the anim_* shape that sortAnime, Progress, etc. already understand.
// MyList itself is not touched. Notes are never public, so they are always null.
export function toListItem(item) {
  return {
    anim_id: item.externalId, // unique per profile; used for keys and sort tie-break
    external_id: item.externalId,
    anim_title: item.title, // already romaji from the server
    anim_img_url: item.imgUrl,
    anim_type: item.type,
    anim_status: item.status,
    anim_current_episode: item.episodesWatched,
    anim_total_episode: item.totalEpisodes,
    anim_score: item.score,
    anim_tier: item.tier,
    anim_rewatches: item.rewatches,
    anim_personal_notes: null,
    anim_created_at: item.addedAt,
    anim_updated_at: item.updatedAt,
  };
}
