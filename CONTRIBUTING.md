# Contributing

1. Fork the repository and create a narrowly scoped branch.
2. Reproduce a bug or agree on a feature in an issue.
3. Add tests using synthetic fixtures and reserved example domains.
4. Run `python3 -m unittest discover -s tests -v` for the CLI, and
   `cd web && npm run lint && npm run typecheck && npm test && npm run build`
   for the browser workspace. Run `cd web && npm run test:parity` if you touch a
   check in either implementation.
5. Open a pull request describing the change, why it matters, and any limitations.

Keep the default tool dependency-free and offline. Do not include secrets, customer data, copied proprietary code, copyrighted assets, or links containing credentials. If proposing third-party dependencies or samples, identify their license and rationale.

By contributing, you confirm that you have the right to license your contribution under the repository's MIT license. Be respectful, focused and constructive in reviews. No spam or guaranteed SEO ranking claims.
