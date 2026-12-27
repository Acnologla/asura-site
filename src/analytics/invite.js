import Vue from "vue";

const HELP_MS = 2500;

// The link LeaveAppHelp.vue is helping with. Empty while the panel is closed.
export const leaveAppHelp = Vue.observable({ url: "", canRetry: true });

const query = new URLSearchParams(window.location.search);
const utmSource = clean(query.get("utm_source"));

// Where this visit came from. Read once, when the page loads: the router drops the query on the first navigation.
export const visitSource =
  utmSource || clean(query.get("from")) || referrerSource() || "direct";

// The bot's own links name the button in utm_medium: discord_bot.boss_drop, discord_bot.boss_result.
const button = utmSource === "discord_bot" && clean(query.get("utm_medium"));
export const inviteSource = button ? `${utmSource}.${button}` : visitSource;

function clean(value) {
  return (value || "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 60);
}

function referrerSource() {
  if (!document.referrer) return "";
  const { hostname } = new URL(document.referrer);
  if (hostname === window.location.hostname) return "";
  return clean(hostname.replace(/^www\./, ""));
}

// The invite often continues in another browser, where only the link can say where the visit came from.
// utm_source is passed on only when the visit had one, so PostHog keeps crediting that session to the same source.
function inviteUrl() {
  const params = new URLSearchParams(
    utmSource ? { utm_source: utmSource } : { from: visitSource },
  );
  return `${window.location.origin}/invite?${params.toString()}`;
}

const userAgent = window.navigator.userAgent;
const instagram = /Instagram/i.test(userAgent);
const facebook = /FBAN|FBAV|FB_IAB|\bFacebook\b/i.test(userAgent);
const tiktok = /musical_ly|Bytedance|TikTok/i.test(userAgent);
const iPhone = /iPhone|iPad|iPod/i.test(userAgent);
const android = /Android/i.test(userAgent);
export const isPhone = iPhone || android;
export const inAppBrowser = instagram || facebook || tiktok;

const invitePath = `/oauth2/authorize?${new URLSearchParams({
  client_id: "470684281102925844",
  scope: "applications.commands bot",
  permissions: "8",
  response_type: "code",
  redirect_uri:
    process.env.VUE_APP_DISCORD_REDIRECT_URI ||
    "https://asurabot.com.br/thank-you",
  // Discord sends it back to /thank-you, so the add knows its source in any browser.
  state: inviteSource,
}).toString()}`;
export const discordWebUrl = `https://discord.com${invitePath}`;

// The https link stays in the browser, where most people are not logged in to Discord.
// These open its app instead. Discord does not document them.
// On Android the host has to be "action": it is the only one Discord's app accepts for this path.
// For a tap: Android goes to the website when the app is missing.
export const discordAppUrl = android
  ? `intent://action${invitePath}#Intent;scheme=discord;package=com.discord;S.browser_fallback_url=${encodeURIComponent(discordWebUrl)};end`
  : `discord://-${invitePath}`;
// Without a tap: Chrome may refuse it, and must then stay on the page instead of going to the website.
export const discordAutoAppUrl = android
  ? `intent://action${invitePath}#Intent;scheme=discord;end`
  : discordAppUrl;

// The browsers inside these apps have no Discord login, so Discord links have to leave them.
// None of these links is officially supported by the apps. Returns false in any other browser.
function openOutsideApp(url) {
  if (!inAppBrowser) return false;

  if (instagram) {
    // Instagram's own link, on Android too: it ignored intent:// on a real Android phone.
    window.location.href = `instagram://extbrowser/?url=${encodeURIComponent(url)}`;
    return true;
  }
  if (android) {
    // No package: Android opens the default browser, and it works without Chrome installed.
    window.location.href = `intent://${url.replace(/^https?:\/\//, "")}#Intent;scheme=https;end`;
    return true;
  }
  if (iPhone) {
    // Facebook only accepts this one through window.open.
    window.open(url.replace(/^https?/, "x-safari-https"), "_blank");
    return true;
  }
  return false;
}

// Call it straight from the tap: the apps can ignore these links otherwise.
export function leaveApp(url) {
  if (tiktok && iPhone) {
    // No known link leaves TikTok on iPhone, and it ignores new tabs: go straight to the help.
    leaveAppHelp.canRetry = false;
    leaveAppHelp.url = url;
    return true;
  }
  if (!openOutsideApp(url)) return false;

  // The apps do not say when they ignore the link, and may still be asking the user to confirm it.
  // So offer help instead of navigating: the page could be working, just not hidden yet.
  setTimeout(() => {
    if (document.visibilityState === "visible") leaveAppHelp.url = url;
  }, HELP_MS);
  return true;
}

export function openInvite() {
  const url = inviteUrl();
  if (leaveApp(url)) return;
  // Chrome only opens an app from the tap itself, so do it here and not on /invite.
  if (android) window.location.href = discordAppUrl;
  else window.open(url, "_blank");
}

// Covers every support server link on the site. Normal browsers just follow the link.
export function handleSupportLinks() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="https://discord.gg/"]');
    if (link && leaveApp(link.href)) event.preventDefault();
  });
}
