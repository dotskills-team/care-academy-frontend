import Link from "next/link";

// A page of this site that stands on its own: at the start or after a space or bracket, so
// the path inside an outside address is left as plain text
const SITE_PATH =
  /(^|[\s(])(\/(?:about|contact|destinations|privacy|programs|resources|services|terms|universities)(?:\/[a-z0-9-]+)*)(?![a-z0-9\/-])/gi;

const BULLET = /^\s*[-*•]\s+(.*)$/;
const NUMBERED = /^\s*(\d{1,2})[.)]\s+(.*)$/;
const HEADING = /^\s*#{1,6}\s+(.*)$/;

type Block =
  | { type: "text"; lines: string[] }
  | { type: "bullets"; items: string[] }
  | { type: "numbers"; start: number; items: string[] };

// Groups the lines into paragraphs and lists. A blank line ends the current block.
const toBlocks = (text: string) => {
  const blocks: Block[] = [];
  let current: Block | null = null;

  const open = <T extends Block>(block: T) => {
    blocks.push(block);
    current = block;
  };

  for (const line of text.split("\n")) {
    if (!line.trim()) {
      current = null;
      continue;
    }
    const last = current as Block | null;
    const bullet = line.match(BULLET);
    const numbered = line.match(NUMBERED);

    if (bullet) {
      if (last?.type === "bullets") last.items.push(bullet[1]);
      else open({ type: "bullets", items: [bullet[1]] });
    } else if (numbered) {
      if (last?.type === "numbers") last.items.push(numbered[2]);
      // The written number is kept, so a list split by other lines does not restart at 1
      else open({ type: "numbers", start: Number(numbered[1]), items: [numbered[2]] });
    } else {
      // The model is told not to use headings; one that slips through is shown in bold
      const heading = line.match(HEADING);
      const value = heading ? `**${heading[1].replace(/\*\*/g, "")}**` : line;
      if (last?.type === "text") last.lines.push(value);
      else open({ type: "text", lines: [value] });
    }
  }

  return blocks;
};

// The reply is model output, so it is only ever rendered as text. The exceptions are bold,
// lists and links to this site's own pages. It is never turned into HTML.
export default function ChatReply({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const links = (value: string) =>
    // With two groups, split() gives: text, prefix, path, text, prefix, path, ..., text
    value.split(SITE_PATH).map((part, i) =>
      i % 3 === 2 ? (
        <Link key={i} href={part} onClick={onNavigate} className="font-semibold text-brand-700 underline">
          {part}
        </Link>
      ) : (
        part
      ),
    );

  // With one group, split() puts the bold parts at the odd positions
  const inline = (value: string) =>
    value.split(/\*\*(.+?)\*\*/g).map((part, i) =>
      i % 2 === 1 ? (
        <strong key={i} className="font-semibold text-slate-900">
          {links(part)}
        </strong>
      ) : (
        <span key={i}>{links(part)}</span>
      ),
    );

  const items = (values: string[]) =>
    values.map((value, i) => (
      <li key={i} className="pl-0.5">
        {inline(value)}
      </li>
    ));

  return (
    <div className="space-y-2 leading-relaxed">
      {toBlocks(text).map((block, i) => {
        if (block.type === "bullets") {
          return (
            <ul key={i} className="list-disc space-y-1 pl-4 marker:text-accent-500">
              {items(block.items)}
            </ul>
          );
        }
        if (block.type === "numbers") {
          return (
            <ol
              key={i}
              start={block.start}
              className="list-decimal space-y-1 pl-5 marker:font-semibold marker:text-brand-600"
            >
              {items(block.items)}
            </ol>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {inline(block.lines.join("\n"))}
          </p>
        );
      })}
    </div>
  );
}
