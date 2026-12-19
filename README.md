# இலக்கியம் · Tamil Literature Atlas

[Explore the atlas](https://yesoreyeram.github.io/tamil/) · [Browse the library](https://yesoreyeram.github.io/tamil/#library) · [Milestones](https://github.com/yesoreyeram/tamil/milestones)

A static, Tamil-first catalogue of literature from [Project Madurai](https://www.projectmadurai.org/pmworks.html). Search in Tamil or Roman letters, filter by genre or format, save works on this device, and open the listed Unicode and PDF editions. Try திருக்குறள், thirukural, Kalki or #169.

## Development

Use Node 24 with npm. No database, credentials or live catalogue request is needed to build the site.

```sh
npm ci
npm run dev
# http://localhost:3000/tamil/
npm run check
npm run build
npx playwright install --with-deps --only-shell chromium
npm run e2e
node scripts/serve.mjs
# http://127.0.0.1:4173/tamil/
```

Next.js exports HTML and local assets to `out/`. Fragment links keep navigation, filters and book references portable on GitHub Pages. The client builds a MiniSearch index on first search. Bookmarks and display preferences stay on this device. The first release has one static entry point, without separate search-engine previews per title.

## Data and scope

- [Source and coverage](public/data/v1/source.json) and [catalogue](public/data/v1/works.json). One record represents one source row. A work may span several rows, and multiple works may share an edition number.
- Tamil titles, genre and credit strings follow the source. Some credits name editors or translators. A blank credit remains unknown. Format filters reflect listed links, not live availability.
- Timeline ranges and genre groupings are provisional discovery aids. Only selected works have period tags. They are unsuitable as evidence of composition dates. No rights, medical, archaeological or manuscript claims may be inferred.
- The inline reader includes Aathichudi (109), Kondrai Vendhan (91), Moodhurai (30) and Nalvazhi (40). Use [the short works filter](https://sriramajeyam.com/tamil/#library?format=inline) or share [a specific passage](https://sriramajeyam.com/tamil/#read/aathichudi?v=71). Progress and reading preferences are local. Original editorial notes cover all 109 Aathichudi maxims and selected passages elsewhere. They have not undergone independent scholarly review.
- [Project Madurai 2](https://www.projectmadurai.org/pm_etexts/utf8/pmuni0002.html) is preserved byte-for-byte with its header as plain text. The client extracts passages without rendering source markup. The source labels consecutive Nalvazhi poems 11 twice. Positions 10 and 11 retain this label in sourceNumber. Verify the digest, order, annotations and all references before replacing this witness.

## Contributing

Run `npm run import` to fetch the current index or `npm run import -- path/to/pmworks.html` for a local snapshot. Inspect the diff, coverage and omitted links. Source numbers plus normalized titles and credits determine the ID. Treat a source correction as a potential identity change, reviewing bookmarks, aliases, recommendations, recordings and tests before merging. Never replace withdrawn links with guessed addresses.

Open a pull request with a citation and a description of changes. Include desktop and mobile screenshots for UI changes. Run `npm run format` and all checks. Keep original texts, editorial explanations and translated editions distinct. Cite primary records for nationalization and archival evidence.

## Delivery

The verification workflow tests the production export on desktop and mobile before publishing main. Security runs CodeQL for TypeScript and Actions, plus dependency review on pull requests. Dependabot checks weekly. The Pages artifact is limited to 100 MiB. To roll back, revert the relevant commit through a reviewed pull request and let the pipeline republish.

Code is licensed under [Apache-2.0](LICENSE). See [NOTICE](NOTICE) for sources and artwork.

## Nationalized author index

[Browse authors](https://sriramajeyam.com/tamil/#nationalized) by the year shown in the [Tamil Digital Library index](https://tamildigitallibrary.in/nationalisedbooks/years-list). The year and profile identify a directory listing. They do not establish an order date, rights in a specific edition or the accuracy of a name match. Project Madurai remains the primary work catalogue. Search suggestions use credit strings and can include namesakes.

Run `node --import tsx scripts/nationalised.ts` to regenerate the separate snapshot. It verifies the number of profiles against the count on each year card and rejects duplicate profile IDs. Inspect changes manually before publication.
