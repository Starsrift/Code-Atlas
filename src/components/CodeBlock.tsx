import { useMemo } from 'react'

interface CodeBlockProps {
  code: string
  langId: string
  tone?: 'normal' | 'desugar'
}

const KEYWORDS = new Set([
  // Java
  'public', 'private', 'protected', 'final', 'class', 'interface', 'sealed',
  'permits', 'record', 'implements', 'extends', 'return', 'new', 'if', 'else',
  'switch', 'case', 'default', 'break', 'when', 'var', 'try', 'catch', 'throw',
  'for', 'while', 'void', 'int', 'double', 'boolean', 'null', 'instanceof', 'static',
  // Python
  'def', 'async', 'await', 'match', 'with', 'as', 'from', 'import', 'type',
  'in', 'not', 'and', 'or', 'None', 'True', 'False',
  // C / C++
  'auto', 'const', 'struct', 'typedef', 'sizeof', 'static_assert', 'nullptr',
  'bool', 'char', 'size_t', 'uint8_t', 'double', 'namespace', 'using',
])

type Token = { type: 'comment' | 'string' | 'keyword' | 'number' | 'plain'; value: string }

function tokenizeLine(line: string, langId: string): Token[] {
  const tokens: Token[] = []
  const isPython = langId === 'python'

  // Detect full-line or trailing comments cleanly
  let codePart = line
  let commentPart = ''

  if (isPython) {
    const hashIdx = findCommentStart(line, '#')
    if (hashIdx >= 0) {
      codePart = line.slice(0, hashIdx)
      commentPart = line.slice(hashIdx)
    }
  } else {
    const slashIdx = findCommentStart(line, '//')
    const blockIdx = findCommentStart(line, '/*')
    const idx =
      slashIdx >= 0 && blockIdx >= 0
        ? Math.min(slashIdx, blockIdx)
        : Math.max(slashIdx, blockIdx)
    if (idx >= 0) {
      codePart = line.slice(0, idx)
      commentPart = line.slice(idx)
    }
  }

  const regex = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:[._]\d+)*\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(codePart)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'plain', value: codePart.slice(lastIndex, match.index) })
    }
    const word = match[0]
    if (word.startsWith('"') || word.startsWith("'")) {
      tokens.push({ type: 'string', value: word })
    } else if (/^\d/.test(word)) {
      tokens.push({ type: 'number', value: word })
    } else if (KEYWORDS.has(word)) {
      tokens.push({ type: 'keyword', value: word })
    } else {
      tokens.push({ type: 'plain', value: word })
    }
    lastIndex = regex.lastIndex
  }

  if (lastIndex < codePart.length) {
    tokens.push({ type: 'plain', value: codePart.slice(lastIndex) })
  }

  if (commentPart) {
    tokens.push({ type: 'comment', value: commentPart })
  }

  return tokens
}

function findCommentStart(line: string, marker: string): number {
  let inSingle = false
  let inDouble = false
  for (let i = 0; i <= line.length - marker.length; i++) {
    const ch = line[i]
    const prev = i > 0 ? line[i - 1] : ''
    if (ch === "'" && !inDouble && prev !== '\\') inSingle = !inSingle
    else if (ch === '"' && !inSingle && prev !== '\\') inDouble = !inDouble
    if (!inSingle && !inDouble && line.startsWith(marker, i)) {
      return i
    }
  }
  return -1
}

const TOKEN_COLOR: Record<Token['type'], string> = {
  comment: 'text-slate-500 italic',
  string: 'text-emerald-300/90',
  keyword: 'text-indigo-300 font-medium',
  number: 'text-amber-300/90',
  plain: 'text-slate-200/95',
}

export function CodeBlock({ code, langId, tone = 'normal' }: CodeBlockProps) {
  const lines = useMemo(
    () => code.split('\n').map((line) => tokenizeLine(line, langId)),
    [code, langId],
  )

  return (
    <div
      className={`overflow-x-auto rounded-xl border px-3.5 py-3.5 font-mono text-[13px] leading-[1.7] ${
        tone === 'desugar'
          ? 'border-indigo-400/20 bg-indigo-950/20'
          : 'border-white/[0.07] bg-black/40'
      }`}
    >
      <table className="w-full border-collapse">
        <tbody>
          {lines.map((tokens, i) => (
            <tr key={i} className="align-top">
              <td className="w-7 select-none pr-3 text-right text-[11px] leading-[1.9] text-slate-600">
                {i + 1}
              </td>
              <td className="whitespace-pre">
                {tokens.length === 0 ? ' ' : null}
                {tokens.map((tok, j) => (
                  <span key={j} className={TOKEN_COLOR[tok.type]}>
                    {tok.value}
                  </span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
