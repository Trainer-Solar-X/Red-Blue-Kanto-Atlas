// Next adds basePath to its own links and scripts, but not to plain image
// and audio paths, so root-relative public paths go through this helper.
export function withBasePath(path: string) {
  return path.startsWith('/') && !path.startsWith('//') ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${path}` : path;
}
