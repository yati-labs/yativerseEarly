/**
 * Prepares Spark's answer while it's still being written, so the chat never shows raw
 * Markdown (the app does the same: yati-app2 lib/core/markdown_text.dart):
 *  - a table the text ends in (rows still coming) waits behind "Building a table…" until
 *    the answer moves past it;
 *  - an unfinished **bold**, `code` or code block on the last line is closed for now.
 * The finished answer is shown as written.
 */
export function streamableMarkdown(partial) {
  let lines = (partial || '').replace(/\r\n/g, '\n').split('\n')

  let start = lines.length
  while (start > 0 && lines[start - 1].trim().startsWith('|')) start--
  if (start < lines.length) lines = [...lines.slice(0, start), '_Building a table…_']

  let text = lines.join('\n')
  if ((text.match(/```/g) || []).length % 2 === 1) return `${text}\n\`\`\``
  const last = text.slice(text.lastIndexOf('\n') + 1).replace(/```/g, '')
  if ((last.match(/\*\*/g) || []).length % 2 === 1) text += '**'
  if ((last.replace(/\*\*/g, '').match(/`/g) || []).length % 2 === 1) text += '`'
  return text
}
