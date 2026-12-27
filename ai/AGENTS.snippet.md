## UI: HakiUI

Build UI with @hakistudio/hakiui. Read https://hakiui.akhsanhakiki.com/llms-full.txt and https://hakiui.akhsanhakiki.com/ai/DESIGN.md first. These references also ship inside the installed package.

- Use HakiUI components (Button, Input, Table, Modal, ...) instead of raw elements; only documented props exist.
- Colors, radius, font and motion come from CSS variables (var(--surface), bg-(--ui-primary), var(--ui-radius), var(--haki-duration-base)). No raw hex, no Tailwind palette colors.
- Load hakiui.css for React or Svelte, or use styles.css after Tailwind CSS v4 in React. For plain HTML, use the assets at https://hakiui.akhsanhakiki.com/install#html.
- Dark mode is theme mode "dark", not dark: classes. Motion is theme motion "full|reduced|none".
- Visual styles (glassmorphism, liquid glass, claymorphism, neo-brutalism, noir) and colour palettes are theme fields: `style`, `palette`, `accent`. Read ai/THEMES.md and ai/styles/<style>/SKILL.md; never hand-roll blur, clay shadows or brutal borders.
- Never restyle component internals through className; do not add focus rings around components.
- If the HakiUI MCP server is available, call get_component before using a component and validate_usage on the result.
