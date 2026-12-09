const VIDEO_ID = /^[\w-]+$/;

const SOURCES = {
  youtube: {
    label: "YouTube",
    embed: (id) => `https://www.youtube-nocookie.com/embed/${id}`,
    watch: (id) => `https://www.youtube.com/watch?v=${id}`,
  },
  dailymotion: {
    label: "Dailymotion",
    embed: (id) => `https://www.dailymotion.com/embed/video/${id}`,
    watch: (id) => `https://www.dailymotion.com/video/${id}`,
  },
};

// site and id come from an external API: only known sites and safe ids pass.
export function getTrailerSource(site, id) {
  const key = typeof site === "string" ? site.toLowerCase() : "";
  if (!Object.hasOwn(SOURCES, key)) return null;
  if (typeof id !== "string" || !VIDEO_ID.test(id)) return null;

  const source = SOURCES[key];
  return {
    label: source.label,
    embedUrl: source.embed(id),
    watchUrl: source.watch(id),
  };
}
