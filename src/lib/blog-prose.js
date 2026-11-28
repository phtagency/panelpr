/**
 * The single source of truth for article typography.
 *
 * It is applied in three places so authors see exactly what readers get:
 *   1. the admin editor surface (`RichTextEditor` contentEditable)
 *   2. the admin preview (`ArticleBody` inside `PostEditor`)
 *   3. the public article page (`ArticleBody` on `/blog/[slug]`)
 *
 * Every tag the editor can produce — and every tag `sanitizeBlogHtml` keeps —
 * must be styled here: h2/h3/h4, p, strong/b, em/i, u, s, a, ul/ol/li,
 * blockquote, hr, figure/img/figcaption.
 */
export const articleProseClass = [
  // body rhythm
  "text-base leading-8 text-ink-secondary",
  "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
  // headings
  "[&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:leading-snug [&_h2]:text-ink",
  "[&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_h3]:leading-snug [&_h3]:text-ink",
  "[&_h4]:mt-6 [&_h4]:mb-2 [&_h4]:font-display [&_h4]:text-lg [&_h4]:font-bold [&_h4]:text-ink",
  // paragraphs
  "[&_p]:my-5",
  // inline formatting (bold / italic / underline / strikethrough)
  "[&_strong]:font-semibold [&_strong]:text-ink",
  "[&_b]:font-semibold [&_b]:text-ink",
  "[&_em]:italic",
  "[&_i]:italic",
  "[&_u]:underline [&_u]:underline-offset-2",
  "[&_s]:line-through",
  // links
  "[&_a]:font-medium [&_a]:text-brand [&_a]:underline [&_a]:decoration-brand/40 [&_a]:underline-offset-2",
  // lists
  "[&_ul]:my-5 [&_ul]:list-disc [&_ul]:pl-6",
  "[&_ol]:my-5 [&_ol]:list-decimal [&_ol]:pl-6",
  "[&_li]:my-2 [&_li]:pl-1 [&_li]:marker:text-brand",
  "[&_li_ul]:my-2 [&_li_ol]:my-2",
  // quote
  "[&_blockquote]:my-7 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-brand/40 [&_blockquote]:bg-brand-bg/60 [&_blockquote]:py-1 [&_blockquote]:pl-5 [&_blockquote]:font-medium [&_blockquote]:text-ink",
  "[&_blockquote_p]:my-2",
  // divider
  "[&_hr]:my-10 [&_hr]:border-line",
  // media
  "[&_figure]:my-8",
  "[&_img]:my-2 [&_img]:h-auto [&_img]:w-full [&_img]:rounded-xl [&_img]:border [&_img]:border-line",
  "[&_figcaption]:mt-2 [&_figcaption]:text-center [&_figcaption]:text-xs [&_figcaption]:text-muted",
].join(" ");
