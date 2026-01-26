## Testing Gotchas
- TypeScript LSP: `lsp_diagnostics` requires `typescript-language-server` available on PATH; local `node_modules/.bin` is not sufficient.
- LSP caching: after large TS edits, the language server can return stale diagnostics; killing `typescript-language-server`/`tsserver` processes forces refresh.
