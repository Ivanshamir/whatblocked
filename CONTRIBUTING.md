# Contributing

Thank you for helping. The most useful contributions are real samples of block pages, and rules for new vendors.

This project explains blocks. We do not accept code or instructions for solving, avoiding or bypassing protection.

## Set up

You need Node.js 22.18 or newer, because Node runs the TypeScript tests directly.

```sh
npm ci
npm test
```

Run all the checks before you open a pull request:

```sh
npm run lint
npm run typecheck
npm test
npm run check:package
```

`npm run format` fixes most lint problems. `npm run check:package` needs an internet connection.

## Where rules may come from

Every rule needs a `source` and a `checkedOn` date. The source is one of these:

- a page of the vendor's own documentation
- `observed`, when you saw the signal in a real response. If it comes from a public report and not from your own request, say so in a comment

Do not copy, convert or reword rules from another tool, even if its licence looks compatible. This includes Wappalyzer and its forks, `simple-wappalyzer`, the technology templates of `nuclei-templates`, and `scrapfly/Antibot-Detector`.

## Add a sample

1. Send one normal request to the site. Do not log in, retry or try to get past the protection.
2. Save the response as `captures/<name>.json`, with the fields `url`, `status`, `headers` and `body`. Git ignores this folder. Never commit a raw response.
3. Clean it:

   ```sh
   node scripts/clean-sample.ts captures/<name>.json > samples/<name>.json
   ```

4. Read the whole result. The script cannot recognise names, page titles, page paths or tokens made only of letters, so remove those yourself. Keep only the parts of the page that matter.
5. Fill in `description` and `expected`.

If you cannot get a real page, write a small one yourself and set `origin` to `synthetic`.

## Add a rule

1. For a new vendor, add its name to `Vendor` in `src/types.ts`, create `src/rules/<vendor>.ts` and add it to `src/rules/index.ts`. The other files in that folder are good examples.
2. If the rule reads a new header, add the header to `HEADER_CLEANERS` in `scripts/clean-sample.ts`. The script drops every header it does not know.
3. Add at least one sample for each rule. The tests fail without it.

For a CAPTCHA product, add the rule to `src/rules/captcha-products.ts` and its documented script tag to `test/captcha-products.test.ts` instead. For a system that sites are built with, use `src/rules/site-systems.ts` and `test/site-systems.test.ts`.

A good rule follows these points:

- **It matches structure, not normal text.** Use element IDs, script addresses or documented headers. An article that quotes a block message is not a block.
- **It never uses `Content-Security-Policy` as evidence.** That header lists allowed hosts, not what blocked the request.
- **It keeps private data out of the evidence.** Report the name of a signal, not its value, unless the value is fixed.
- **It uses plain text before regular expressions.** If you need a regular expression, give every repeated part an upper limit. The tests check each one with `recheck`.

## Pull requests

Keep each pull request to one topic. For a larger change, please open an issue first, so we can agree on the approach.

A pull request that changes `src/` also builds the package. You can download it from the run of the Release workflow and try it out.

## Releases

Only the maintainer publishes. A change in `src/` that reaches `main` starts the release workflow. For other changes, the maintainer starts it by hand.

[GitVersion](https://gitversion.net) works out the version number. Every commit on `main` raises the patch number, so some numbers are never published. To raise the minor or major number, add `+minor` or `+major` to the squash commit message.
