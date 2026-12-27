export interface CodeBlockProps {
  filename: string;
  code: string;
  language?: string;
  added?: number;
  removed?: number;
  className?: string;
}

/** A file pane: name, optional diff counts, and numbered source lines. */
export const CodeBlock = ({ filename, code, language, added, removed, className = "" }: CodeBlockProps) => {
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <figure className={`haki-code-block ${className}`.trim()}>
      <figcaption className="haki-code-block__bar">
        <span className="min-w-0 truncate">{filename}</span>
        <span className="haki-code-block__stats">
          {language && <span>{language}</span>}
          {added != null && <span className="haki-code-block__add">+{added}</span>}
          {removed != null && <span className="haki-code-block__del">−{removed}</span>}
        </span>
      </figcaption>
      <pre tabIndex={0} aria-label={filename}>
        <code>
          {lines.map((line, index) => (
            <span className="haki-code-block__line" key={index}>
              <span className="haki-code-block__no" aria-hidden>{index + 1}</span>
              <span>{line || " "}</span>
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
};
