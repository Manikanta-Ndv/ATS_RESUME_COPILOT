import ReactMarkdown from "react-markdown";

export default function MarkdownView({ content }: { content: string }) {
  return (
    <div className="prose-invert max-w-none text-sm leading-relaxed text-ice space-y-3 [&_h1]:font-display [&_h2]:font-display [&_h3]:font-display [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-bold [&_h1]:text-lg [&_h2]:text-base [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:text-mint [&_a]:text-signal">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
