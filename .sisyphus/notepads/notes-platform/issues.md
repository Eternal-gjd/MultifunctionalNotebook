## Testing Gotchas
- TypeScript LSP: `lsp_diagnostics` requires `typescript-language-server` available on PATH; local `node_modules/.bin` is not sufficient.
- LSP caching: after large TS edits, the language server can return stale diagnostics; killing `typescript-language-server`/`tsserver` processes forces refresh.

## UI/UX Review Findings (Feb 1 2026)
- **Finance Page Mobile Usability**: Critical buttons (Category/Account managers) were hidden on mobile. Fixed by showing icons only.
- **Dashboard Consistency**: "Recent Activity" section was actually just finance transactions, potentially confusing for non-finance users. Renamed to "Recent Transactions".
- **Login Flow**: "Forgot Password" link was commented out. Restored it (though functionality may be missing).
- **Theme Toggle**: Moved inside the card for better layout coherence.
