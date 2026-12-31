/*
 * Small, safe Markdown-to-HTML converter for imported documents.
 * Raw HTML is escaped; generated links and images use the shared URL sanitizer.
 */
(function (CLC) {
  "use strict";

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function inline(markdown) {
    const tokens = [];
    let text = String(markdown);
    let tokenMarker = "\u0000CLC_MARKDOWN_TOKEN_";

    while (text.includes(tokenMarker)) {
      tokenMarker += "_";
    }

    const protect = (html) => {
      const token = `${tokenMarker}${tokens.length}\u0000`;

      tokens.push(html);
      return token;
    };

    text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (all, alt, source) => {
      const src = CLC.utils.sanitizeHref(source);

      return src
        ? protect(`<img src="${CLC.utils.escapeAttr(src)}" alt="${escapeHtml(alt)}">`)
        : alt;
    });
    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, label, href) => {
      const safeHref = CLC.utils.sanitizeHref(href);

      return safeHref
        ? protect(`<a href="${CLC.utils.escapeAttr(safeHref)}">${inline(label)}</a>`)
        : label;
    });
    text = text.replace(/`([^`\n]+)`/g, (all, code) => protect(`<code>${escapeHtml(code)}</code>`));

    let html = escapeHtml(text)
      .replace(/\*\*(.+?)\*\*|__(.+?)__/g, (all, stars, underscores) => `<strong>${stars || underscores}</strong>`)
      .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<em>$1</em>")
      .replace(/(?<!\w)_([^_\n]+)_(?!\w)/g, "<em>$1</em>");

    const tokenPattern = new RegExp(`${tokenMarker}(\\d+)\\u0000`, "g");

    html = html.replace(tokenPattern, (all, index) => tokens[Number(index)]);
    return html;
  }

  function cells(line) {
    return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
  }

  function isTableDivider(line) {
    const parts = cells(line);

    return parts.length > 1 && parts.every((part) => /^:?-{3,}:?$/.test(part));
  }

  function toHtml(markdown) {
    const lines = String(markdown || "").replace(/\r\n?/g, "\n").split("\n");
    const output = [];
    let paragraph = [];
    let index = 0;

    const flushParagraph = () => {
      if (paragraph.length) {
        output.push(`<p>${inline(paragraph.join(" "))}</p>`);
        paragraph = [];
      }
    };

    while (index < lines.length) {
      const line = lines[index];
      const trimmed = line.trim();

      if (!trimmed) {
        flushParagraph();
        index += 1;
        continue;
      }

      const heading = trimmed.match(/^(#{1,6})\s+(.+?)\s*#*$/);

      if (heading) {
        flushParagraph();
        const level = heading[1].length;

        output.push(`<h${level}>${inline(heading[2])}</h${level}>`);
        index += 1;
        continue;
      }

      if (/^```/.test(trimmed) || /^~~~/.test(trimmed)) {
        flushParagraph();
        const marker = trimmed.slice(0, 3);
        const code = [];

        index += 1;
        while (index < lines.length && !lines[index].trim().startsWith(marker)) {
          code.push(lines[index]);
          index += 1;
        }
        if (index < lines.length) index += 1;
        output.push(`<p><code>${escapeHtml(code.join("\n"))}</code></p>`);
        continue;
      }

      if (/^>\s?/.test(trimmed)) {
        flushParagraph();
        const quote = [];

        while (index < lines.length && /^>\s?/.test(lines[index].trim())) {
          quote.push(lines[index].trim().replace(/^>\s?/, ""));
          index += 1;
        }
        output.push(`<blockquote><p>${inline(quote.join(" "))}</p></blockquote>`);
        continue;
      }

      const listItem = trimmed.match(/^([-*+]|\d+[.)])\s+(.+)$/);

      if (listItem) {
        flushParagraph();
        const ordered = /^\d/.test(listItem[1]);
        const tag = ordered ? "ol" : "ul";
        const items = [];

        while (index < lines.length) {
          const item = lines[index].trim().match(/^([-*+]|\d+[.)])\s+(.+)$/);

          if (!item || /^\d/.test(item[1]) !== ordered) break;
          items.push(`<li>${inline(item[2])}</li>`);
          index += 1;
        }
        output.push(`<${tag}>${items.join("")}</${tag}>`);
        continue;
      }

      if (line.includes("|") && index + 1 < lines.length && isTableDivider(lines[index + 1])) {
        flushParagraph();
        const headers = cells(line);
        const rows = [];

        index += 2;
        while (index < lines.length && lines[index].includes("|") && lines[index].trim()) {
          rows.push(cells(lines[index]));
          index += 1;
        }

        output.push(
          `<table><thead><tr>${headers.map((cell) => `<th>${inline(cell)}</th>`).join("")}</tr></thead>` +
          `<tbody>${rows.map((row) => `<tr>${headers.map((_, cell) => `<td>${inline(row[cell] || "")}</td>`).join("")}</tr>`).join("")}</tbody></table>`,
        );
        continue;
      }

      if (/^(---+|\*\*\*+|___+)$/.test(trimmed)) {
        flushParagraph();
        output.push("<hr>");
        index += 1;
        continue;
      }

      paragraph.push(trimmed);
      index += 1;
    }

    flushParagraph();
    return output.join("");
  }

  CLC.markdownImport = { toHtml };
})((window.CLC = window.CLC || {}));
