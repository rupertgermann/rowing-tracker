# Rowing Tracker interface

The workout and its units should be readable before a rower opens a chart or changes a filter. Use the same names for metrics on the dashboard, in Analytics and in session details.

## Theme and typography

[Global styles](../src/app/globals.css) define the Tailwind theme tokens for backgrounds, text, cards, borders, focus rings and charts. Use those tokens for new screens. The [app layout](../src/app/layout.tsx) loads Geist Sans and Geist Mono. The theme button cycles through Light, Dark and System. System follows the operating system. Light mode has its own brightness setting.

## Layout and controls

- Group related values in cards. Put the metric name and unit next to its value, such as average power in W or pace per 500 m.
- Let grids stack on narrow viewports. Session history and filters must remain usable when the main navigation collapses into its menu.
- Reuse the [shared UI components](../src/components/ui) for buttons, dialogs, tables and selection controls. Give icon-only actions accessible names and keep keyboard focus visible.
- Text on page and card backgrounds must meet WCAG AA contrast requirements in both light and dark themes.
- Keep units and series names visible on charts. Make the active range and selected metric clear, and distinguish missing data from a measured zero. The [Analytics guide](user-guide/02-analytics.md) shows the supported chart interactions.
