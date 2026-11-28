import { articleProseClass } from "@/lib/blog-prose";

export { articleProseClass };

export default function ArticleBody({ html, className = "" }) {
  return (
    <div
      className={`${articleProseClass} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
