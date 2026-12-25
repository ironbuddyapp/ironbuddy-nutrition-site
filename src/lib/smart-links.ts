import { siteConfig } from "@/lib/site";

/*
 * Smart store links for social bios (Marketing brief, 2026-10-23): one address per source that sends each visitor
 * to the right store and tags the visit. The same links exist on workout.ironbuddy.fit for the workout app.
 *
 * Since 2026-12-25 (J-20261225-1) the app is on the App Store:
 *   iPhone and iPad → the App Store listing.
 *   Android         → the tagged Google Play URL for the source below, once siteConfig.playListingLive is true.
 *                     Until then Android sees the page below, with Google Play marked "coming soon".
 *   Everyone else   → a short page with both badges, App Store first; Google Play links only once its listing is public.
 *
 * The pages are plain HTML, outside the site layout: noindex, not in the sitemap, linked from nowhere on the site.
 * scripts/check-seo.mjs skips them by their `ironbuddy-page: forward` meta tag. Never state a price or a date.
 */

/**
 * GoatCounter counting of the events below. OFF on purpose: the privacy policy (section 16) says this website uses
 * no analytics. Turn it on only after the owner approves and that section names GoatCounter for these links.
 */
const countVisits = false as boolean;
const goatcounterUrl = "https://ironbuddy.goatcounter.com/count";

type SmartLink = {
  /** Play Console reads these from the URL-encoded `referrer` (Statistics → "Tracked channels (UTM)"). */
  utm: string;
  /** GoatCounter event name (kept apart from the workout site's bio-play events). */
  event: string;
  /** The event's title in GoatCounter. */
  title: string;
  /** GoatCounter event for the App Store side of the same source. */
  iosEvent: string;
  /** The App Store event's title in GoatCounter. */
  iosTitle: string;
};

export const smartLinks = {
  get: { utm: "utm_source=instagram&utm_medium=bio&utm_campaign=bio", event: "nutrition-bio-play", title: "Instagram bio to Google Play (Nutrition)", iosEvent: "nutrition-bio-app-store", iosTitle: "Instagram bio to the App Store (Nutrition)" },
  "get-fb": { utm: "utm_source=facebook&utm_medium=bio&utm_campaign=bio", event: "nutrition-bio-play-fb", title: "Facebook bio to Google Play (Nutrition)", iosEvent: "nutrition-bio-app-store-fb", iosTitle: "Facebook bio to the App Store (Nutrition)" },
  "get-ig": { utm: "utm_source=instagram&utm_medium=personal&utm_campaign=bio", event: "nutrition-bio-play-personal", title: "Instagram personal to Google Play (Nutrition)", iosEvent: "nutrition-bio-app-store-personal", iosTitle: "Instagram personal to the App Store (Nutrition)" },
} satisfies Record<string, SmartLink>;

export type SmartLinkName = keyof typeof smartLinks;

const soonEvent = "soon-iphone-nutrition";
const playUrl = (utm: string) => `${siteConfig.playStoreUrl}&referrer=${encodeURIComponent(utm)}`;
const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** A JSON value that is safe inside an inline <script>. */
const js = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

/** Apple's official badge, the same height as Google's, and Apple's trademark line (Apple's badge rules). */
const appStoreBadge = `<a class="badge ios" href="${escapeHtml(siteConfig.appStoreUrl)}"><img src="/badges/app-store-badge.svg" alt="Download on the App Store" width="159" height="53"></a>`;
const appleTrademark = `<p class="tm">Apple, the Apple logo, iPhone and App Store are trademarks of Apple Inc., registered in the U.S. and other countries.</p>`;
/** Leaves for `target` after the count (the same timings as the workout site's /play), or at once with counting off. */
const leaveScript = (target: string) => `    var done = false;
    var go = function () { if (!done) { done = true; location.replace(${target}); } };
    if (!gc || (window.goatcounter && window.goatcounter.count)) setTimeout(go, gc ? 250 : 0);
    else gc.addEventListener("load", function () { setTimeout(go, 250); });
    setTimeout(go, 1500);`;

const style = `@font-face{font-family:"Inter";font-weight:400 600;font-display:swap;src:url(/fonts/inter/latin.woff2) format("woff2")}
body{margin:0;background:#14110d;color:#a89f92;font:16px "Inter",system-ui,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center}
main{max-width:22rem;padding:2rem 1rem}h1{color:#f0ebe3;font-size:1.35rem;font-weight:600;margin:1rem 0 .75rem}p{line-height:1.5;margin:.75rem 0}a{color:#f2b33d}
.badge{display:inline-block;margin:.5rem 0}.badge img{display:block}.badges{display:flex;flex-wrap:wrap;gap:.75rem;justify-content:center;align-items:flex-start}.soon{display:inline-flex;flex-direction:column;align-items:center;margin:.5rem 0}.soon span{font-size:.75rem}.tm{font-size:.75rem;color:#7a7166}
.opening{display:none}.android .opening,.iphone .opening{display:block}.android .store,.iphone .store{display:none}`;

function page({ title, head = "", body, script }: { title: string; head?: string; body: string; script?: string }) {
  const counter = script
    ? `${countVisits ? `<script data-goatcounter="${goatcounterUrl}" data-goatcounter-settings='{"no_onload":true}' async src="//gc.zgo.at/count.js"></script>\n` : ""}<script>
(function () {
  var gc = document.querySelector("script[data-goatcounter]");
  function count(vars) {
    if (!gc) return;
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count(vars);
    else gc.addEventListener("load", function () { window.goatcounter.count(vars); });
  }
${script}
})();
</script>
`
    : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta name="ironbuddy-page" content="forward">
<title>${escapeHtml(title)}</title>
<link rel="icon" href="/favicon.ico">
<style>${style}</style>
${head}</head>
<body>
<main>
<img src="/logo-mark.png" alt="" width="64" height="64">
${body}
</main>
${counter}</body>
</html>
`;
}

function html(markup: string) {
  return new Response(markup, { headers: { "content-type": "text/html; charset=utf-8" } });
}

/** /get, /get-fb, /get-ig. */
export function smartLinkPage(name: SmartLinkName) {
  const link = smartLinks[name];
  const target = playUrl(link.utm);
  const playLive = siteConfig.playListingLive;
  // Runs before the page paints: iPhone and iPad swap the badges for "Opening the App Store", Android for
  // "Opening Google Play" once that listing is public. iPadOS reports itself as a Mac with a touch screen.
  const head = `<script>
(function () {
  var ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) document.documentElement.className = "iphone";
  else if (${js(playLive)} && /Android/i.test(ua)) document.documentElement.className = "android";
})();
</script>
`;
  // Before the Play listing is public its badge is a plain image with "Coming soon" under it, never a link.
  const playBadge = playLive
    ? `<a class="badge play" href="${escapeHtml(target)}"><img src="/badges/google-play-badge.svg" alt="Get it on Google Play" width="180" height="53"></a>`
    : `<span class="soon"><img src="/badges/google-play-badge.svg" alt="IronBuddy on Google Play, coming soon" width="180" height="53"><span>Coming soon</span></span>`;
  const body = `<h1>${escapeHtml(siteConfig.fullName)}</h1>
<p class="opening">Opening the store&hellip; <a class="go" href="${escapeHtml(siteConfig.appStoreUrl)}">Tap here if nothing happens</a></p>
<div class="store">
<div class="badges">
${appStoreBadge}
${playBadge}
</div>
<p>${playLive ? "On the App Store for iPhone and on Google Play for Android." : "On the App Store for iPhone. Coming soon to Google Play."}</p>
${appleTrademark}
</div>`;
  // iPhone (and Android once Play is live): count that store's event, then leave. Others: count a click on a badge
  // (count.js sends with sendBeacon, so the click is recorded as the link leaves the page).
  const script = `  var play = { event: true, path: ${js(link.event)}, title: ${js(link.title)} };
  var ios = { event: true, path: ${js(link.iosEvent)}, title: ${js(link.iosTitle)} };
  var device = document.documentElement.className;
  if (device === "android" || device === "iphone") {
    var target = device === "iphone" ? ${js(siteConfig.appStoreUrl)} : ${js(target)};
    document.querySelector(".go").href = target;
    count(device === "iphone" ? ios : play);
${leaveScript("target")}
  } else {
    var playLink = document.querySelector(".play");
    if (playLink) playLink.addEventListener("click", function () { count(play); });
    document.querySelector(".ios").addEventListener("click", function () { count(ios); });
  }`;
  return html(page({ title: siteConfig.fullName, head, body, script }));
}

/**
 * /soon-iphone/: the smart links sent iPhone and iPad visitors here until the iOS app was live. Since 2026-12-25
 * (J-20261225-1) it forwards to the App Store, so any old link that still points here lands on the listing.
 */
export function soonIphonePage() {
  const body = `<h1>${escapeHtml(siteConfig.fullName)}</h1>
<p>Opening the App Store&hellip; <a href="${escapeHtml(siteConfig.appStoreUrl)}">Tap here if nothing happens</a></p>
<div class="badges">${appStoreBadge}</div>
${appleTrademark}`;
  const script = `  var from = new URLSearchParams(location.search).get("from");
  if (!(from && Object.prototype.hasOwnProperty.call(${js(smartLinks)}, from))) from = null;
  count({ event: true, path: ${js(soonEvent)}, title: "Old iPhone link to the App Store (Nutrition)" + (from ? " (/" + from + ")" : "") });
${leaveScript(js(siteConfig.appStoreUrl))}`;
  return html(page({ title: `${siteConfig.fullName} on iPhone`, body, script }));
}
