import { join } from "path";
import { Doc, filterAttributes } from "./doc";
import { joinLines } from "./utility";

export interface Position {
  line: number;
  col: number;
}

export interface Source {
  path: string;
  start: Position;
  end: Position;
}

export function formatSource(repoUrl: string, source: Source) {
  return `\[<a href="${sourceToUrl(
    repoUrl,
    source
  )}" target="_blank">source</a>\]`;
}

export function sourceToUrl(
  repoUrl: string,
  { path, start, end }: Source
): string {
  const url = URL.parse(repoUrl);
  if (url == null) {
    return "";
  }
  url.pathname = join(url.pathname, path);
  return `${url}#L${start.line}-L${end.line}`;
}

export const appendSourceLinks =
  (repoUrl: string | null) =>
  (docs: Doc[]): Doc[] => {
    if (repoUrl == null) {
      return docs;
    }
    docs.forEach((doc) => {
      if (doc.path) {
        const sourceLink = `${formatSource(repoUrl, {
          path: doc.path,
          start: doc.start,
          end: doc.end,
        })}`;

        // Each @function description is appended to the shared text after
        // expansion. Keep its link with it so it remains the last paragraph.
        const functions = filterAttributes(doc, "function");
        if (functions.length === 0) {
          doc.description = joinLines(doc.description, sourceLink);
        } else {
          for (const { args } of functions) {
            args.description = joinLines(args.description, sourceLink);
          }
        }
      }
    });

    return docs;
  };
