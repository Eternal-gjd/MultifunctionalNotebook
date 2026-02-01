# UI Component Upgrade Learnings

## Patterns
- **Glassmorphism**: Used `backdrop-blur-md` and semi-transparent backgrounds (`bg-gray-900/60`, `dark:bg-gray-800/50`) to create depth and modern feel.
- **Gradients**: Applied `bg-gradient-to-r` for primary buttons to make them pop.
- **Rings**: Used `ring-1` and `ring-inset` for borders to ensure they don't affect layout and look crisp on high-DPI screens.
- **Transitions**: Standardized `transition-all duration-300` for smooth interactive states.

## Component Specifics
- **Modal**: Upgrading to `rounded-2xl` makes a significant visual difference compared to `rounded-lg` for large surfaces.
- **Inputs**: Adding a subtle colored background on hover or focus helps interactivity.
- **Dark Mode**: Borders (`border-white/10`) are crucial for defining edges when backgrounds are dark/transparent.
