export const articleProseClass =
  "text-base leading-8 text-ink-secondary [&_a]:text-brand [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-brand/30 [&_blockquote]:pl-5 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_hr]:border-line [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-5 [&_ul]:list-disc [&_ul]:pl-6";

export default function ArticleBody({ html, className = "" }) {
  return (
    <div
      className={`${articleProseClass} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
