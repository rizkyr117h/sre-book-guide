# SRE book guide

An interactive study guide to *Site Reliability Engineering* (O'Reilly, 2016), edited by Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy. All 34 chapters are stations on a metro map. Each has short concept cards, a lab, a quiz, and notes for tools such as Kubernetes, Terraform and Argo CD.

This is a summary in other words. It does not contain the text of the book.

## Run it

It is a static site with no build step:

    python3 -m http.server 8000

Then open http://localhost:8000. Any static host works, including GitHub Pages.

## Files

- `index.html`, `style.css`: the page and its styles
- `data/`: chapters, quizzes, chapter flows and glossary. In each quiz question the first option is the correct one, and the page shuffles them.
- `js/kit.js`: sliders, charts and the shared game types
- `js/labs-a.js`, `js/labs-b.js`: labs for chapters 1 to 17 and 18 to 34
- `js/app.js`: views, routing and progress (kept in the browser)
- `js/icons.js`: logo shapes from Simple Icons (CC0). The logos are trademarks of their owners.

The simulators are simplified models, made for learning.
