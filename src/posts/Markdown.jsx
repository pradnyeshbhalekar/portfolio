import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./Markdown.css";

/* A blog's text. Raw HTML in it is shown as text, never run. */
const withoutNode = (props) => ({ ...props, node: undefined });
const COMPONENTS = {
  a: (props) => <a target="_blank" rel="noopener noreferrer" {...withoutNode(props)} />,
  img: (props) => <img loading="lazy" {...withoutNode(props)} />,
  h1: (props) => <h2 {...withoutNode(props)} />, // the page's one h1 is the blog's title
};

export default function Markdown({ children }) {
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>{children}</ReactMarkdown>
    </div>
  );
}
