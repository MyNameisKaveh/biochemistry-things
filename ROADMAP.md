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

## Setup
- [x] Create bot in BotFather
- [x] Create GitHub repository
- [ ] Cloudflare API token and Account ID
- [ ] GitHub Secrets: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, TELEGRAM_BOT_TOKEN, WEBHOOK_SECRET
- [ ] Add code files
- [ ] Auto deploy with GitHub Actions and connect the webhook
- [ ] Test

## Build order
1. Protein and enzyme (UniProt)
2. Gene (NCBI Gene)
3. Pathway (Reactome), structure image (PDB)
4. Mini App

## Later ideas
- Molecules (PubChem)
- Name suggestions for misspelled input
- Chained buttons, inline mode, saved items, quiz
- Cache
- Channel: daily item and PDB-101 Molecule of the Month
