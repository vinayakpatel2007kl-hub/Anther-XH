/**
 * Text and Markdown Sanitization Library for AntherXH.
 * Neutralizes XSS attack vectors, script injection, and malicious URL protocols
 * across AI-generated text, markdown articles, and curatorial inputs.
 */

// Regex patterns for dangerous HTML and script tags
const DANGEROUS_TAGS = /<\s*(script|style|iframe|object|embed|applet|meta|link|base|form|svg|math)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>|<\s*(script|style|iframe|object|embed|applet|meta|link|base|form|svg|math)[^>]*\/?>/gi;
const INLINE_EVENT_HANDLERS = /\son\w+\s*=\s*(['"]).*?\1/gi;
const UNQUOTED_EVENT_HANDLERS = /\son\w+\s*=\s*[^\s>]+/gi;
const JAVASCRIPT_URLS = /javascript\s*:\s*[^\s"'>)]+/gi;
const VBSCRIPT_URLS = /vbscript\s*:\s*[^\s"'>)]+/gi;
const DATA_HTML_URLS = /data\s*:\s*text\/html[^\s"'>)]+/gi;

/**
 * Strips all HTML tags and unescapes dangerous elements from plain text.
 */
export function sanitizePlainText(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(DANGEROUS_TAGS, '')
    .replace(INLINE_EVENT_HANDLERS, '')
    .replace(UNQUOTED_EVENT_HANDLERS, '')
    .replace(JAVASCRIPT_URLS, '#')
    .replace(VBSCRIPT_URLS, '#')
    .replace(DATA_HTML_URLS, '#')
    .trim();
}

/**
 * Sanitizes markdown content while preserving safe markdown formatting
 * (headings, lists, bold, italics, code blocks, blockquotes, tables).
 * Strips script tags, iframe elements, event handlers, and javascript: links.
 */
export function sanitizeMarkdown(markdown: unknown): string {
  if (typeof markdown !== 'string') return '';

  let sanitized = markdown
    // Remove raw script, iframe, object, embed, etc.
    .replace(DANGEROUS_TAGS, '')
    // Remove inline on* event handlers
    .replace(INLINE_EVENT_HANDLERS, '')
    .replace(UNQUOTED_EVENT_HANDLERS, '');

  // Sanitize markdown links: [label](javascript:...) -> [label](#)
  sanitized = sanitized.replace(
    /\[([^\]]+)\]\((javascript|vbscript|data):[^)]*\)/gi,
    '[$1](#)'
  );

  return sanitized;
}

/**
 * Sanitizes AI-generated output strings before persistence or rendering.
 */
export function sanitizeAiText(aiText: unknown): string {
  if (typeof aiText !== 'string') return '';
  return sanitizeMarkdown(aiText);
}
