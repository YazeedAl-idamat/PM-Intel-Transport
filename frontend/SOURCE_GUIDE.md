# Frontend source guide

- index.html is the browser entry document.
- src/main.jsx starts React.
- src/pages/LiveApp.jsx contains the live application screens.
- src/components/ contains reusable map and management controls.
- src/services/api.js handles requests and session refresh.
- src/styles/app.css contains the interface styles and responsive rules.
- src/pages/App.jsx and the demo components are the earlier offline prototype.

React uses JSX for the HTML-like interface markup. Edit the live screens in LiveApp.jsx and their components, then run npm run dev to preview changes.

Run npm run build and npm test after editing.
