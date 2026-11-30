// Renders an article's plain text. Blocks are separated by a blank line: "## " starts a
// heading and a block whose lines all start with "- " is a list. Everything is rendered
// as text, so nothing typed in the admin panel can run as HTML.
export default function ArticleBody({ content }: { content: string }) {
  const blocks = content.replace(/\r\n/g, "\n").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);

  return (
    <div className="space-y-5 break-words text-base leading-relaxed text-slate-700">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={i} className="list-disc space-y-2 pl-6 marker:text-accent-500">
              {lines.map((line, n) => <li key={n}>{line.slice(2)}</li>)}
            </ul>
          );
        }
        if (block.startsWith("## ")) {
          const [heading, ...rest] = lines;
          return (
            <div key={i}>
              <h2 className="pt-3 text-2xl font-bold text-slate-900">{heading.slice(3)}</h2>
              {rest.length > 0 && <p className="mt-3 whitespace-pre-line">{rest.join("\n")}</p>}
            </div>
          );
        }
        return <p key={i} className="whitespace-pre-line">{block}</p>;
      })}
    </div>
  );
}
