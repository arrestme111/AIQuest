# AIQuest: Inside the Machine

A hands-on AI research lab that runs entirely in your browser. Start with a few labeled dots and finish by building a station assistant that retrieves evidence, answers a question, and shows its source.

## Launch on Windows

1. If you received the ZIP, right-click it, choose **Extract All**, and open the extracted folder.
2. Double-click **Launch AIQuest.cmd**. You can also open **index.html** directly in Microsoft Edge, Chrome, or another modern browser.
3. Select **Launch mission**. Choose a label, click the plot to place an example, and select **Train tree**. Then test it on points it has never seen.

Keep the files together in the same folder. The application needs no installation, account, server, API key, or internet connection. It also works when opened as a local HTML file on macOS or Linux.

## Using the workspace

- **Mission control** lists eight laboratories by difficulty. Click the illustrated workstation for a quick classifier experiment. The final mission is in the sidebar.
- **Guided mission** gives each lab three objectives. Click an objective for a concrete hint. **Run** advances automatically, **Pause** stops the clock, and **Step** executes the next operation. Each lab also has direct controls for repeating a particular operation.
- **Sandbox** lets you alter the current experiment without earning objectives. Switching modes keeps your current setup.
- **Result inspector** exposes model scores, intermediate variables, retrieved passages, or execution traces. Click a linked term for a short explanation. The **Field glossary** has 44 searchable terms and experiments to try.
- Each objective awards **20 XP**. Completing a mission awards a **40 XP** achievement and unlocks a bonus experiment. Completing all nine missions earns **900 XP**. Replays preserve earned XP.
- Experiments and progress save in this browser. Use the same browser and file location to resume. A different browser, private browsing, moving the files, or clearing browser data can affect access to saved progress. Browser storage is also separate between the file version and an HTTP preview.
- The circular reset control replays the current experiment. **Mission log → Reset all progress** clears the entire local save after confirmation.

## What you can investigate

| Laboratory | Experiment |
| --- | --- |
| Machine Learning | Label points and fit a real decision tree. Compare training and held-out accuracy across tree depths to see underfitting and overfitting. |
| Neural Networks | Adjust individual weights, biases, activations, and learning rate in a 2–3–1 network. Follow a forward pass, binary cross-entropy loss, and full-batch gradient descent with backpropagation. Unlock an XOR circuit. |
| Tokens & Embeddings | Compare word, character, and illustrative word-piece tokenization. Explore four-dimensional hand-authored vectors on two selectable axes and calculate real cosine similarity. |
| Transformers & LLMs | Inspect a causal toy attention calculation. Separately, a local phrase-count predictor uses suffix backoff, temperature, top-k, top-p, and seeded sampling to generate one token at a time. |
| Hallucinations | Compare scripted answers under missing, misleading, mismatched, and verified evidence. Inspect a trusted record and contrast guessing with abstention. |
| Retrieval & RAG | Select sample documents or import plain text. Configure overlapping chunks, build a TF-IDF index, rank matches by cosine similarity, inspect the assembled context, and trace a quoted response to its source. |
| AI Agents | Wire and move nodes for a greenhouse controller. Inspect simulated sensor readings, memory, decisions, permissions, valve actions, and loop failures. |
| Multi-Agent Systems | Assemble specialists, assign jobs, configure communication, and follow a temperature report through collection, calculation, and review. Recover from a private-notebook handoff failure. |
| Final mission | Assemble a five-stage station assistant. Choose a trained tree or neural intent router, configure retrieval permissions and context limits, inspect toy attention weights, and release a verified quotation. |

**What is simulated.** The samples describe a fictional research station. The word vectors and attention features are hand-designed. The text predictor learns phrase counts from its included corpus. Grounded responses select passages by rules. The final reviewer checks quotation and citation alignment. A learner can then judge whether the quotation answers the question. Agent tools operate on local simulated state.

**Keyboard controls.** Tab to an interactive element and press Enter or Space to activate it. In the machine-learning plot, use arrow keys to move the crosshair and Enter to place a point. Network connections, vector-space points, and attention tokens support keyboard selection. Agent wiring can also be completed with the two connection menus. Escape closes dialogs.

## Source

The runnable files are the source. There is no build step.

| File | Purpose |
| --- | --- |
| `index.html`, `style.css`, `lab-panels.css` | Application entry point, layout and instrument styling |
| `core.js` | Curriculum metadata, icons, controls and chart helpers |
| `models.js` | Classification, neural training, tokenization, attention, sampling and retrieval algorithms |
| `learning-labs.js`, `language-labs.js`, `systems-labs.js` | Nine interactive experiment implementations |
| `app.js` | Navigation, experiment execution, progress, keyboard input and local persistence |
| `data/`, `assets/` | Mission hints, glossary, and locally bundled original illustrations |

For an optional HTTP preview, run `node tools/preview.cjs` and open `http://127.0.0.1:4874/`. The ordinary Windows launcher requires only a browser.

## Development checks

`tests/workflows.cjs` exercises the real interface from a local file in an isolated browser context. It covers all nine missions, numerical gradients, permission failures, citation lookup, imported text, persistence, mobile navigation and offline operation. It leaves the learner’s own browser progress untouched.

To rerun, make Playwright and a compatible Chromium browser available, then run `node tests/workflows.cjs`. For an existing installation, set `AIQUEST_PLAYWRIGHT` to the Playwright package path and `AIQUEST_BROWSER` to its Chromium executable. Setting `AIQUEST_SCREENSHOTS` to a directory also saves desktop and mobile screenshots. These tools are used only for development checks.

