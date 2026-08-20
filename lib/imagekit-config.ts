/**
 * ImageKit delivery endpoint, shared by every component that builds an image URL.
 *
 * `@imagekit/next` throws "Provided address was not an absolute URL" on an empty
 * value, which fails the production build, so an unreachable https placeholder
 * stands in until the real endpoint is configured. Images simply fail to load
 * in that state rather than taking the whole render down.
 */
export const IMAGEKIT_URL_ENDPOINT =
  process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT ||
  "https://ik.imagekit.io/placeholder";
