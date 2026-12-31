function fromSha(value?: string) {
  const sha = value?.trim();
  return sha && /^[0-9a-f]{7,40}$/i.test(sha) ? `ver_ap_${sha.slice(0, 12).toLowerCase()}` : undefined;
}

/** Keep Vite's shell and every prerendered route on the same revision. */
export function resolveBuildVersion(env: Record<string, string | undefined>) {
  const explicit = env.SHIPSITE_VERSION_ID?.trim();
  return fromSha(env.GITHUB_SHA) ??
    (explicit && /^ver_[a-zA-Z0-9_.-]{1,76}$/.test(explicit) ? explicit : fromSha(env.CF_PAGES_COMMIT_SHA));
}
