import { useState } from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  BrainCircuit,
  UserRound,
  Copy,
  Check,
  FileText,
  ChevronDown,
} from "lucide-react";


function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const isUser = message.role === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        message.content
      );

      setCopied(true);
      setCopyError(false);

      setTimeout(() => {
        setCopied(false);
      }, 2000);

    } catch {
      setCopyError(true);
    }
  };

  return (
    <div
      className={`flex gap-3 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >

      {/* Avatar */}

      <div
        className={`flex h-10 w-10 shrink-0
        items-center justify-center rounded-2xl
        ${
          isUser
            ? "bg-slate-200 text-slate-600"
            : "bg-gradient-to-br from-violet-600 to-indigo-600 text-white"
        }`}
      >

        {isUser ? (
          <UserRound size={21} />
        ) : (
          <BrainCircuit size={22} />
        )}

      </div>

      {/* Message content */}

      <div className="min-w-0 max-w-[85%]">

        <p
          className={`mb-2 text-xs font-semibold
          ${
            isUser
              ? "text-right text-slate-500"
              : "text-violet-600"
          }`}
        >
          {isUser ? "You" : "CareerLens AI"}
        </p>

        <div
          className={`rounded-2xl px-5 py-4
          text-sm leading-7 break-words
          ${
            isUser
              ? "rounded-tr-sm bg-violet-600 text-white"
              : "rounded-tl-sm border border-slate-200 bg-white text-slate-700 shadow-sm"
          }`}
        >

          {isUser ? (
            <p className="whitespace-pre-wrap">
              {message.content}
            </p>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="mb-3 mt-4 text-xl font-bold">
                    {children}
                  </h1>
                ),

                h2: ({ children }) => (
                  <h2 className="mb-3 mt-4 text-lg
                    font-bold text-slate-900">
                    {children}
                  </h2>
                ),

                h3: ({ children }) => (
                  <h3 className="mb-2 mt-4
                    font-bold text-violet-700">
                    {children}
                  </h3>
                ),

                p: ({ children }) => (
                  <p className="mb-3 last:mb-0">
                    {children}
                  </p>
                ),

                ul: ({ children }) => (
                  <ul className="mb-4 list-disc
                    space-y-1 pl-5">
                    {children}
                  </ul>
                ),

                ol: ({ children }) => (
                  <ol className="mb-4 list-decimal
                    space-y-1 pl-5">
                    {children}
                  </ol>
                ),

                strong: ({ children }) => (
                  <strong className="font-semibold
                    text-slate-900">
                    {children}
                  </strong>
                ),

                table: ({ children }) => (
                  <div className="my-4 overflow-x-auto">
                    <table className="w-full border-collapse
                      text-left text-sm">
                      {children}
                    </table>
                  </div>
                ),

                th: ({ children }) => (
                  <th className="border border-slate-200
                    bg-violet-50 p-3 text-violet-700">
                    {children}
                  </th>
                ),

                td: ({ children }) => (
                  <td className="border border-slate-200 p-3">
                    {children}
                  </td>
                ),

                hr: () => (
                  <hr className="my-5 border-slate-200" />
                ),

                img: () => null,

                a: ({ children }) => (
                  <span className="text-violet-700">
                    {children}
                  </span>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          )}

        </div>

        {/* AI message actions */}

        {!isUser && (
          <div className="mt-3 flex flex-wrap
            items-center gap-4">

            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5
              text-xs text-slate-500 transition
              hover:text-violet-600"
            >
              {copied ? (
                <Check size={15} />
              ) : (
                <Copy size={15} />
              )}

              {copied ? "Copied" : "Copy"}
            </button>

            {copyError && (
              <span className="text-xs text-red-500">
                Unable to copy
              </span>
            )}

            {message.sources?.length > 0 && (
              <button
                onClick={() =>
                  setShowSources(!showSources)
                }
                className="flex items-center gap-1.5
                text-xs font-medium text-violet-600"
              >
                <FileText size={15} />

                Retrieved Sources ({message.sources.length})

                <ChevronDown
                  size={15}
                  className={showSources ? "rotate-180" : ""}
                />
              </button>
            )}

          </div>
        )}

        {/* Source references */}

        {showSources && message.sources?.length > 0 && (
          <div className="mt-3 space-y-2 rounded-xl
            border border-violet-100 bg-violet-50 p-4">

            {message.sources.map((source) => (
              <div
                key={`${source.source}-${source.chunk_id}`}
                className="flex items-center gap-2
                text-xs text-violet-700"
              >
                <FileText size={15} />

                {source.source} — Chunk {source.chunk_id}
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}

export default ChatMessage;