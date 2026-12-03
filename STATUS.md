# Development status

AIQuest is a buildless local web application. Open `index.html` in a modern browser. No service credentials or network calls are required.

- Complete. All eight laboratories, the integrated final mission, nine bonus experiments, 44-term glossary, local progress, original illustrations and Windows launcher are included.
- Verified in Chromium from the standalone HTML file. The workflow suite completed all nine missions, checked 900 XP after reload, exercised all bonus experiments, and found no browser script errors or HTTP requests.
- Verified real gradient calculations, held-out classifier testing, local document import and citation restoration, agent wiring and dragging, permission recovery, team handoffs, and capstone abstention.
- Layout checked across all nine labs at 320, 768 and 1280 pixels. The dashboard and representative workbenches were also visually inspected.
- Development entry points and test instructions are in `README.md`. Run `tests/workflows.cjs` with Playwright and Chromium after future changes.
