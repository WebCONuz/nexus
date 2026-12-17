import { Fragment } from "react";

/** A text whose "\n" are line breaks, as headings in the content have them. */
export function Multiline({ children }: { children: string }) {
  return children.split("\n").map((line, index) => (
    <Fragment key={line}>
      {/* The space keeps the words apart in accessible names and in copied text. */}
      {index > 0 && (
        <>
          {" "}
          <br />
        </>
      )}
      {line}
    </Fragment>
  ));
}
