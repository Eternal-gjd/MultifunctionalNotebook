## CSS Variables Refactor
- **Decision**: Refactored `tailwind.config.ts` to use CSS variables (`hsl(var(--...))`) instead of static hex colors to support dynamic theming.
- **Impact**: Enables Shadcn UI style theming and dark mode compatibility. Updated `Button` and `Card` components to consume these tokens.
