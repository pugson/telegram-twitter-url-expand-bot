export const INSTAGRAM_DOMAINS = [
  "adobe.lol",
  "ig.adobe.lol",
  "ins.so",
  "zzinstagram.com",
  "vxinstagram.com",
  "eeinstagram.com",
];
export const TIKTOK_DOMAINS = ["tnktok.com", "tfxktok.com", "kktiktok.com", "tiktxk.com", "tiktokez.com"];
export const TWITTER_DOMAINS = ["fxtwitter.com", "vxtwitter.com", "fixupx.com", "fixvx.com", "twitterez.com"];
export const FACEBOOK_DOMAINS = ["facebed.com"];

/**
 * A domain list ordered for matching by substring.
 *
 * One service can be a subdomain of another (ig.adobe.lol and adobe.lol), and
 * the shorter name is then also found inside the longer one. Checking the
 * longest names first makes each link match the service it actually uses.
 */
export const longestFirst = (domains: string[]) => [...domains].sort((a, b) => b.length - a.length);

/**
 * Rewrites instagram.com links to an embed service domain.
 *
 * Host prefixes are dropped deliberately. A plain string swap would turn
 * www.instagram.com into www.adobe.lol and mobile.instagram.com into
 * mobile.adobe.lol; adobe.lol is apex-only, so both are dead hosts. Instagram's
 * share sheet hands out www URLs and LINK_REGEX accepts mobile ones, so these
 * are the common case rather than an edge case. Dropping the prefix is harmless
 * for the other embed hosts and yields one canonical hostname.
 */
export const INSTAGRAM_HOST_PATTERN = /(?:www\.)?(?:mobile\.|m\.)?instagram\.com/;

export const rewriteInstagramDomain = (link: string, domain: string = INSTAGRAM_DOMAINS[0]) =>
  link.replace(new RegExp(INSTAGRAM_HOST_PATTERN.source, "g"), domain);

const checkLink = (link: string, platform: string) => {
  const isMatch = link.includes(platform);
  return isMatch;
};

const checkDomains = (link: string, domains: string[]) => {
  return domains.some((domain) => link.includes(domain));
};

export const isTweet = (link: string) =>
  checkLink(link, "twitter.com") ||
  checkLink(link, "x.com") ||
  checkLink(link, "fxtwitter.com") ||
  checkDomains(link, TWITTER_DOMAINS);
export const isInstagram = (link: string) =>
  (checkLink(link, "instagram.com") || checkLink(link, "eeinstagram.com") || checkDomains(link, INSTAGRAM_DOMAINS)) &&
  !link.includes("/share/");
export const isInstagramShare = (link: string) => link.includes("instagram.com/share/");
export const isTikTok = (link: string) =>
  checkLink(link, "tiktok.com") || checkLink(link, "tiktokez.com") || checkDomains(link, TIKTOK_DOMAINS);
export const isHackerNews = (link: string) => checkLink(link, "news.ycombinator.com");
export const isDribbble = (link: string) => checkLink(link, "dribbble.com") || checkLink(link, "dribbbletv.com");
export const isBluesky = (link: string) => checkLink(link, "bsky.app") || checkLink(link, "fxbsky.app");
export const isReddit = (link: string) => checkLink(link, "reddit.com") || checkLink(link, "rxddit.com");
export const isThreads = (link: string) =>
  checkLink(link, "threads.com") || checkLink(link, "threads.net") || checkLink(link, "threadsez.com");
export const isYouTubeShort = (link: string) =>
  checkLink(link, "youtube.com/shorts/") || checkLink(link, "koutube.com/shorts/");

// Facebook Regex strictly matching the allowed patterns (synced with link-regex.ts)
const FACEBOOK_REGEX =
  /facebook\.com\/(?:[^\/]+\/(?:posts|videos)\/|groups\/[^\/]+\/(?:posts\/|permalink\/|\?.*multi_permalinks)|share\/(?:r|p|v)\/|reel\/|photo\/?\?|watch|story\.php|permalink\.php)/im;

export const isFacebook = (link: string) => FACEBOOK_REGEX.test(link) || checkDomains(link, FACEBOOK_DOMAINS);

const ALL_PLATFORMS = [
  "Twitter",
  "Instagram",
  "TikTok",
  "Reddit",
  "Hacker News",
  "Dribbble",
  "Bluesky",
  "Threads",
  "YouTube Shorts",
  "Facebook",
];

export const listOfAllPlatforms = ALL_PLATFORMS.join(", ");

export type PlatformKey =
  | "twitter"
  | "instagram"
  | "instagram-share"
  | "tiktok"
  | "hackernews"
  | "dribbble"
  | "bluesky"
  | "reddit"
  | "threads"
  | "youtube"
  | "facebook";

// Platforms that admins can enable/disable per chat with /platforms.
// instagram-share is folded into instagram.
export type TogglePlatformKey = Exclude<PlatformKey, "instagram-share">;

export const TOGGLEABLE_PLATFORMS: { key: TogglePlatformKey; label: string }[] = [
  { key: "twitter", label: "Twitter / X" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "reddit", label: "Reddit" },
  { key: "threads", label: "Threads" },
  { key: "facebook", label: "Facebook" },
  { key: "youtube", label: "YouTube Shorts" },
  { key: "bluesky", label: "Bluesky" },
  { key: "hackernews", label: "Hacker News" },
  { key: "dribbble", label: "Dribbble" },
];

/**
 * Detect which platform a link belongs to.
 * Single source of truth replacing the ternary chains that were
 * duplicated across listeners and actions.
 */
export const getPlatformKey = (link: string): PlatformKey => {
  if (isInstagramShare(link)) return "instagram-share";
  if (isInstagram(link)) return "instagram";
  if (isTikTok(link)) return "tiktok";
  if (isHackerNews(link)) return "hackernews";
  if (isDribbble(link)) return "dribbble";
  if (isBluesky(link)) return "bluesky";
  if (isReddit(link)) return "reddit";
  if (isThreads(link)) return "threads";
  if (isYouTubeShort(link)) return "youtube";
  if (isFacebook(link)) return "facebook";
  return "twitter";
};

/**
 * Map a link to the platform key used by the /platforms toggles.
 */
export const getTogglePlatformKey = (link: string): TogglePlatformKey => {
  const key = getPlatformKey(link);
  return key === "instagram-share" ? "instagram" : key;
};
