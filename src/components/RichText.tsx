import React from 'react';
import katex from 'katex';

interface RichTextProps {
  text?: string;
  className?: string;
}

/**
 * Renders plain text with inline LaTeX ($...$) and line breaks cleanly.
 */
export const RichText: React.FC<RichTextProps> = ({ text, className = '' }) => {
  if (!text) return null;

  const lines = text.split('\n');

  const renderSegment = (line: string, lineIdx: number) => {
    const parts = line.split(/(\$[^$]+\$)/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, idx) => {
          if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
            const expr = part.slice(1, -1);
            try {
              const html = katex.renderToString(expr, {
                throwOnError: false,
                displayMode: false,
              });
              return (
                <span
                  key={idx}
                  className="inline-block align-baseline mx-0.5"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              );
            } catch {
              return <span key={idx}>{part}</span>;
            }
          }
          return <span key={idx}>{part}</span>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  };

  return <span className={className}>{lines.map(renderSegment)}</span>;
};
