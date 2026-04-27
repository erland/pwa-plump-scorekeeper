# Release Readiness Checklist

Use this checklist before publishing Plump Scorekeeper to static hosting.

## Automated checks

```bash
npm install
npm test
npm run build
npm run preview
```

## Manual app checks

1. Create a new game.
2. Complete at least three rounds.
3. Refresh mid-bidding and confirm the game is restored.
4. Refresh mid-result-entry and confirm the game is restored.
5. Complete the full game and review final standings.
6. Start a new game after confirmation.
7. Delete saved data after confirmation.
8. Test Swedish browser language.
9. Test English fallback.
10. Test offline reload after a production build has been served.
11. Test small-screen layout.
12. Test large-screen layout.
13. Navigate the main flow using only the keyboard.
14. Confirm icons and install prompt metadata in browser dev tools.

## Static hosting notes

- Deploy the `dist/` directory created by `npm run build`.
- Use HTTPS so service workers and installability work outside localhost.
- Configure the host to return `index.html` for unknown routes if deep links are introduced later.
- Do not commit `.chatgpt-zips/`, generated zips, `node_modules/`, or `dist/`.
