# Biochemistry Things - Roadmap

## Rules
- Core code stays untouched when features are added: each feature is its own folder plus one line in `registry.js`.
- One main data source per topic; join records by ID, not by name.
- Every result shows its source.
- Fast first reply; extra data only on button press.
- Proteins default to human, reviewed entries.
- Content in English. Free hosting. No secrets in files.

## Structure
```
src/
  core/         run features, shared data shape
  features/     protein/ (later: gene/, pathway/, suggest/, quiz/)
  sources/      uniprot, ...
  interfaces/   telegram (later: web)
  platforms/    cloudflare
  registry.js
```

## Build order
1. Protein and enzyme (UniProt)
2. Gene (NCBI Gene): button on protein cards (done)
3. Structure image from PDB (done), pathway (Reactome) done
4. Mini App: first version at /app (search, cards, rotatable structures, grouped list)

## Later ideas
- Molecules (PubChem)
- Name suggestions for misspelled input
- Chained buttons, inline mode, saved items, quiz
- Cache
- Channel: daily item and PDB-101 Molecule of the Month

## Design and polish
- [x] Icons, grouped fields, collapsible function text, no PubMed clutter
- [ ] Bot picture, description, about text and command menu (BotFather)
- [ ] Structure images on cards
- [ ] Mini App design: search, tabs, rotatable 3D structure, light and dark themes

## Details to keep
- Protein card: mass, cofactors, subcellular location, disease links, sequence (done)
- Change-organism button (default stays human)
- Educational tool, not medical diagnosis
- Show partial results if one source fails
- Same core usable by Telegram, web and phone app
- Structure groups: alone vs with other molecules (done)
- Light, user-friendly web design: first pass done (sticky search, compact fields, examples); adjust from feedback
- Design direction: Italian designer style (ivory, deep red and green, Lora and Jost, thin rules)
- Inline mode (done; enable with /setinline in BotFather)
- Typo suggestions: swapped or extra letters (done); missing or wrong letters still to add
- Protein partners network (STRING, done)
- Disease to genes (Open Targets, done)
- Later: drugs (ChEMBL), tissue expression (Human Protein Atlas), compare two proteins, random or daily protein
- Layout and structure to be discussed
- Breadcrumb path in the Mini App (done). A feature may set `crumb` on a reply to name its step.
- Drugs per protein (ChEMBL, done)
- Protein card links as tiles under the title (done); buttons marked `nav` are shown that way
- `scripts/check.mjs` calls the real sources on every push
- A plain search finds diseases too; drug names link to ChEMBL (done)
- Molecules (PubChem): card, 2D and 3D, Reactome pathways (done)
- Pathway lists: Reactome metabolism first, disease last (done). Molecule pictures are relayed through /file
- Channel @BiochemThings: enzyme of the day and Molecule of the Month (`.github/workflows/post.yml`). A feature may define `posts`
- Recent replies are cached (`src/cache.js`, and in the Mini App); typos use NCBI ESpell and PubChem autocomplete (done)
