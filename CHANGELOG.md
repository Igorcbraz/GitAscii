# Changelog

## [2.7.0](https://github.com/Igorcbraz/GitAscii/compare/v2.6.0...v2.7.0) (2026-12-29)


### Features

* **cro:** sync country currency, add autocheckout, full ga4 funnel, and pro upsell touchpoints ([04aa3e8](https://github.com/Igorcbraz/GitAscii/commit/04aa3e8153bebbd97b28e950587ce62490f8199b))
* **email:** wire stripe and lifecycle emails with db deduplication and cron runner ([5527569](https://github.com/Igorcbraz/GitAscii/commit/5527569ec185db6ae419cb953ffbb4efa2233fdf))
* **landing:** sync real metrics, schedule twice-weekly refresh, and fix coupon pro sync ([af6a3fe](https://github.com/Igorcbraz/GitAscii/commit/af6a3fe4a9ab602347751516748f1df006b94fcd))


### Bug Fixes

* **billing:** enforce checkout currency, sync pro session, and fix badges ([e11563d](https://github.com/Igorcbraz/GitAscii/commit/e11563df60acada22ec4efe8db8b227aeac3b239))
* **build:** remove next/server import from repoStars to fix client bundling ([99d9fb7](https://github.com/Igorcbraz/GitAscii/commit/99d9fb762b4cd76f5e74d1e04f21371a1cc87603))
* **ci:** add email template stories and replace comment regex in svgSanitizer ([a234aac](https://github.com/Igorcbraz/GitAscii/commit/a234aacf85187ded92049a5eda21be98e9927561))
* **db:** use default import for @next/env in migrate-db script ([a691948](https://github.com/Igorcbraz/GitAscii/commit/a691948aeaee741db851906cc95924646ce92e15))
* **hardening:** add resend bounce webhook, pro reports gate, timeouts, and action ci check ([1569f49](https://github.com/Igorcbraz/GitAscii/commit/1569f492b9524404e7eead53f1ab3da5e2c537ef))
* **integrations:** harden github action, svg cache, redis, postgres, and pro stores ([52e9aba](https://github.com/Igorcbraz/GitAscii/commit/52e9aba65a8ffadc91874d901e697ac5cebe445d))
* **security:** patch xss sanitizer, ssrf rebinding, stripe sync, pro rbac, and auth hijack ([ed534c0](https://github.com/Igorcbraz/GitAscii/commit/ed534c007b080a8aa69a716258c786ba1ebef05e))
* **stripe:** harden payment metadata, noreply emails, async payments, and refunds ([dfd4104](https://github.com/Igorcbraz/GitAscii/commit/dfd410430fed1bd9f4095d2ba9ac0f65368f415d))

## [2.6.0](https://github.com/Igorcbraz/GitAscii/compare/v2.5.1...v2.6.0) (2026-12-23)


### Features

* revamp galleries, pro email dispatch, analytics, editor toolbar, and SEO ([bf8e2a2](https://github.com/Igorcbraz/GitAscii/commit/bf8e2a25cc3dd5c3c47c4b39205230c44b41dd1d))
* **widgets:** add themed widget packs, customization controls, and 8-locale i18n ([6e72aa2](https://github.com/Igorcbraz/GitAscii/commit/6e72aa2c7b1693515e4f14cc55c9457f1894a6e7))


### Bug Fixes

* complete Spanish telemetry translations ([8659633](https://github.com/Igorcbraz/GitAscii/commit/8659633ac7a713356431d174426c7e1118a17411))
* complete Spanish telemetry translations ([2165176](https://github.com/Igorcbraz/GitAscii/commit/21651763c822aed6ea54737545671f8094f6bac6))
* **deps:** align Storybook v11 addons and @chromatic-com/storybook ([620cb90](https://github.com/Igorcbraz/GitAscii/commit/620cb90917d4841b6369c8d60c21023bbfea3558))
* **deps:** upgrade Next.js to 16.5.3 and apply Dependabot updates ([b7972b5](https://github.com/Igorcbraz/GitAscii/commit/b7972b5e5db6c791648ae6d8e43517ab5a138c7f))
* **i18n:** translate the remaining French strings ([5376fe4](https://github.com/Igorcbraz/GitAscii/commit/5376fe40258a00451d2e0e62a0461976a53fd71c))
* **i18n:** translate the remaining Spanish strings ([c10d6fd](https://github.com/Igorcbraz/GitAscii/commit/c10d6fd5a7492a09790812a32247663f71d29b2c))

## [2.5.1](https://github.com/Igorcbraz/GitAscii/compare/v2.5.0...v2.5.1) (2026-12-17)


### Performance Improvements

* **cache:** optimize edge caching and reduce Cloudflare Worker CPU usage ([1585433](https://github.com/Igorcbraz/GitAscii/commit/1585433395f643fa163609b347d95d4208976232))

## [2.5.0](https://github.com/Igorcbraz/GitAscii/compare/v2.4.2...v2.5.0) (2026-12-16)


### Features

* **i18n:** add Italian language support ([81401be](https://github.com/Igorcbraz/GitAscii/commit/81401be8052d164d155fa533dbe0bf5ad525ecc4))

## [2.4.2](https://github.com/Igorcbraz/GitAscii/compare/v2.4.1...v2.4.2) (2026-12-10)


### Bug Fixes

* **i18n:** add missing es, zh, ja, de and fr translations ([e1c6889](https://github.com/Igorcbraz/GitAscii/commit/e1c6889e09c57dae41b62cf6634f107903a0cd98))
* **i18n:** add remaining untranslated keys, bidirectional parity test, and en fallback ([4a09f60](https://github.com/Igorcbraz/GitAscii/commit/4a09f600ecb1f5b9899a25213fba5c4d59b38266)), closes [#249](https://github.com/Igorcbraz/GitAscii/issues/249)

## [2.4.1](https://github.com/Igorcbraz/GitAscii/compare/v2.4.0...v2.4.1) (2026-10-30)


### Bug Fixes

* **pricing:** lower international lifetime offer to USD 3 ([5577895](https://github.com/Igorcbraz/GitAscii/commit/5577895e68e73787b6e8f6f4903adf57b4c84ff8))

## [2.4.0](https://github.com/Igorcbraz/GitAscii/compare/v2.3.0...v2.4.0) (2026-10-30)


### Features

* **mcp:** add OAuth connections and shared editor tools ([6a5140d](https://github.com/Igorcbraz/GitAscii/commit/6a5140d241b88b7261f01a1e4d0f9ac37a439d38))
* **strobi:** add contextual guidance and motion for editor and pro ([fb7aebb](https://github.com/Igorcbraz/GitAscii/commit/fb7aebb79f7a12b8927b8d8680d7c262203a18c9))


### Bug Fixes

* address Sentry crashes and PR validation failures ([cab5c09](https://github.com/Igorcbraz/GitAscii/commit/cab5c09eff866c1741b7a3a4d1f0305b9c1d5503))
* **api:** require credentials for scheduled email tasks ([f431245](https://github.com/Igorcbraz/GitAscii/commit/f4312457deb6392d6f05ddb29884076ef6338bd4))
* **auth:** handle GitHub OAuth timeouts and login navigation ([f599b6d](https://github.com/Igorcbraz/GitAscii/commit/f599b6dfd90265d6bf0ab0cccc2372660f4d9a96))
* **deps:** patch fflate advisory without downgrading vinext ([46b49f1](https://github.com/Igorcbraz/GitAscii/commit/46b49f160eebef04333611848cf759f0762f8db3))
* **deps:** patch Python tooling msgpack and urllib3 advisories ([3962022](https://github.com/Igorcbraz/GitAscii/commit/396202239cadd3744143c05c7b3be536be0740f9))
* **neon:** batch badge telemetry through durable Redis queue ([5d83586](https://github.com/Igorcbraz/GitAscii/commit/5d835860f322f3314f549b358cebe2fe1ba3d5a2))
* **neon:** bound public counter queries and stop idle polling ([1e15c6a](https://github.com/Igorcbraz/GitAscii/commit/1e15c6a5c7c9a374cfc1b2ee7f8a47685aa20958))
* recover stale chunks and patch vulnerable runtime dependencies ([5c32809](https://github.com/Igorcbraz/GitAscii/commit/5c328092e594c0abf4ba10c4a7867bbbfa275aed))

## [2.3.0](https://github.com/Igorcbraz/GitAscii/compare/v2.2.0...v2.3.0) (2026-10-04)


### Features

* **analytics:** always grant Google Analytics and prompt only for Clarity ([efad50a](https://github.com/Igorcbraz/GitAscii/commit/efad50a553ad644746c7fb2175fa698281b3550c))


### Bug Fixes

* **analytics:** guard vinext browser process check ([1390186](https://github.com/Igorcbraz/GitAscii/commit/1390186eabe7080ad52310f0ff41cb7ab2bebb29))

## [2.2.0](https://github.com/Igorcbraz/GitAscii/compare/v2.1.0...v2.2.0) (2026-09-30)


### Features

* **analytics:** track Stripe funnel and add checkout feedback Storybook stories ([bce435e](https://github.com/Igorcbraz/GitAscii/commit/bce435e7280163d2025d0226cea123730e1a5a53))
* **storybook:** expand component coverage and improve story quality ([4eb9208](https://github.com/Igorcbraz/GitAscii/commit/4eb92085e9d848782ec7438cf9780544c5af7312))


### Bug Fixes

* **action:** refresh bundled output after Storybook updates ([3e01b3f](https://github.com/Igorcbraz/GitAscii/commit/3e01b3f0438ef2517309800d88cc5d11684f51db))
* **ci:** align GitHub Action bundle verification with build output ([acd2526](https://github.com/Igorcbraz/GitAscii/commit/acd2526a32db2b86b061df876f9eacd6625fcee4))


### Performance Improvements

* **landing:** optimize loading, preserve visuals, and improve video SEO ([9d5c1f9](https://github.com/Igorcbraz/GitAscii/commit/9d5c1f94915e5a970d334822f733ad700d7f5fb7))
* **landing:** otimiza hero e vídeo, corrige widgets e melhora SEO ([80d2241](https://github.com/Igorcbraz/GitAscii/commit/80d2241f52bf2a2c01bb41b5012b87f4413248d2))
* **neon:** reduce Postgres queries and redundant Redis writes ([e307743](https://github.com/Igorcbraz/GitAscii/commit/e30774332fc38b7a5cab4c3314989348694ee80b))

## [2.1.0](https://github.com/Igorcbraz/GitAscii/compare/v2.0.2...v2.1.0) (2026-09-27)


### Features

* **pro-analytics:** add customizable README badge, activation flow, and layout polish ([64aaba3](https://github.com/Igorcbraz/GitAscii/commit/64aaba3766b599e0bfe7cf576ce8859ae13d4521))
* **templates:** add Windows XP template by andreicsantana ([df0223f](https://github.com/Igorcbraz/GitAscii/commit/df0223f4b5ee68c9b03ff9ceb89c1f0e3e9879f5))


### Bug Fixes

* address PR 233 CI and CodeQL findings ([5209d3e](https://github.com/Igorcbraz/GitAscii/commit/5209d3ebe3f69de76ab8a61be9b45ea34cda9f3d))
* change Inter_Tight to Inter and rebuild action ([1b5773c](https://github.com/Igorcbraz/GitAscii/commit/1b5773cf5e135c81cb21235b84837c84312ca252))
* **ci:** address PR security and browser checks ([86c1200](https://github.com/Igorcbraz/GitAscii/commit/86c1200e785519b298d34a215533ae88ec73a466))
* **ci:** resolve PR checks ([1754636](https://github.com/Igorcbraz/GitAscii/commit/1754636b2efd122d0ed9696cde956f7dddb8f1d8))
* **core:** unify Pro and editor logic, harden publishing, and expand regression coverage ([f859465](https://github.com/Igorcbraz/GitAscii/commit/f859465faf865cbeff6c6c9be23d63d8409b8c67))
* **editor:** don't open 2 dialogs at the same time ([0480b68](https://github.com/Igorcbraz/GitAscii/commit/0480b68db8bd3dd9458ef04326b457e79790f12f))
* **editor:** load pokemon card widget ([15400d4](https://github.com/Igorcbraz/GitAscii/commit/15400d4d510bf2c89f471a5bb1cb29c4622eb5ac))
* **editor:** resolve duplicate template IDs and tooltip preview sizing ([81fee02](https://github.com/Igorcbraz/GitAscii/commit/81fee02f137498f5ec8940182d48d1cde2908f91))
* remove next/font/google to bypass Turbopack build failure ([ce06208](https://github.com/Igorcbraz/GitAscii/commit/ce062086d913a5f05e490ed31489fa133935a7e9))
* run eslint fix on layout.tsx to sort imports ([7579bf0](https://github.com/Igorcbraz/GitAscii/commit/7579bf0b2929ffa9510bc316490b4f7a4cf91dce))
* **seo:** better seo perfomance ([8f8af5c](https://github.com/Igorcbraz/GitAscii/commit/8f8af5c629b84fd905492bf12310036357b1a520))
* **widgets:** remove activity graph widget ([4d9ed64](https://github.com/Igorcbraz/GitAscii/commit/4d9ed644f6eea6c01cbb11b09f32d76c1a1f8416))
* **widgets:** resolve image loading issues in GitFut cards ([8c0e03e](https://github.com/Igorcbraz/GitAscii/commit/8c0e03e472d22c20a689fcdc08eea7b7786fd0c9))


### Performance Improvements

* **widget:** memoize ASCII portrait and heatmap renderers to improve drag fluidity ([ec83cdd](https://github.com/Igorcbraz/GitAscii/commit/ec83cddfc11b65136dd4810d77877f0f2d1b440c))

## [2.0.2](https://github.com/Igorcbraz/GitAscii/compare/v2.0.1...v2.0.2) (2026-09-18)


### Bug Fixes

* **client:** add crossorigin=anonymous to svg images to prevent cors bug ([08242c2](https://github.com/Igorcbraz/GitAscii/commit/08242c2d4ac0592c8241e0bf52c695a5bd47c644))
* **client:** replace node:crypto with custom hash to prevent client-side crash ([ef90675](https://github.com/Igorcbraz/GitAscii/commit/ef9067516e3aad21ce806eda236f23d588e8fa54))

## [2.0.1](https://github.com/Igorcbraz/GitAscii/compare/v2.0.0...v2.0.1) (2026-09-17)


### Bug Fixes

* **badge:** prevent collision with dynamic username/profileSlug api routes ([5169cbf](https://github.com/Igorcbraz/GitAscii/commit/5169cbf92af740787d9603275f9d69c01b32c523))
* **badge:** resolve route collision in catch-all SVG route for badge endpoint ([de3456a](https://github.com/Igorcbraz/GitAscii/commit/de3456a0355b1406ab8fd33e241cabf301101b94))

## [2.0.0](https://github.com/Igorcbraz/GitAscii/compare/v1.24.0...v2.0.0) (2026-09-17)


### ⚠ BREAKING CHANGES

* **v2:** Transition profile rendering to GitHub-Native publishing architecture (V2).

### Features

* add profile telemetry and multi-profile publishing ([e75dccc](https://github.com/Igorcbraz/GitAscii/commit/e75dccc34d3e26438f81ca93a9b235fb1f3ad8ef))
* **billing:** prevent duplicate pro subscriptions and double charging ([0e397f9](https://github.com/Igorcbraz/GitAscii/commit/0e397f99d4d21bf4a57cb1080e6c1e7330545cc1))
* **editor:** add 3-step V2 Migration Tour onboarding flow ([70b80b1](https://github.com/Igorcbraz/GitAscii/commit/70b80b1c9456b4daef185c0231cf9812173d4b03))
* improve profile publishing and pro dashboards ([8647e0b](https://github.com/Igorcbraz/GitAscii/commit/8647e0b29b320c43e33646974827935083b170f8))
* **pro-analytics:** make Postgres the source of truth ([3f7d39f](https://github.com/Igorcbraz/GitAscii/commit/3f7d39f174d346d2250ef64af300bf72ce2d1ca6))
* **pro:** update pricing tiers, localization, and harden test cleanup ([cd062e5](https://github.com/Igorcbraz/GitAscii/commit/cd062e570046f5710bbde1178cdfe94bf0aeccf1))
* **v2:** implement github-native publishing and migrations ([36091d3](https://github.com/Igorcbraz/GitAscii/commit/36091d3c3e108becbfe001961b3d18f5a745c305))
* **widgets:** add Minecraft and Pokemon Trainer widgets, remove 8-bit GitHub theme ([e4c3c49](https://github.com/Igorcbraz/GitAscii/commit/e4c3c4974c351c0e2137f0fda686063062128768))


### Bug Fixes

* **editor:** show preview nudge only once ([26847a1](https://github.com/Igorcbraz/GitAscii/commit/26847a17f7ba11d8827f1a0aa000e5249dbcab60))
* **engine:** correct parameter count for Minecraft renderers in WidgetRegistry ([7a8a982](https://github.com/Igorcbraz/GitAscii/commit/7a8a9827f83d4349f029498b3564cc1e3a191aa4))
* **lint:** eliminate all unused variable and argument warnings ([2c95bf3](https://github.com/Igorcbraz/GitAscii/commit/2c95bf30f05a18225cf2528c87435cdaceb742be))
* **mascot:** restore continuous landing scroll journey and anchor positioning ([4cdd2bd](https://github.com/Igorcbraz/GitAscii/commit/4cdd2bdd662575b6e4e442c581e7e37d9671dc86))
* **security:** resolve CodeQL alerts and scope scanning with config file ([c7a1e01](https://github.com/Igorcbraz/GitAscii/commit/c7a1e019f5e1273f632b9e9c0c9ab3f222cff3ad))
* **stripe:** use constructEventAsync for subtle crypto compatibility ([7187ea4](https://github.com/Igorcbraz/GitAscii/commit/7187ea4b5e287040aea7a6cdc81260dcf3bf3c50))

## [1.24.0](https://github.com/Igorcbraz/GitAscii/compare/v1.23.0...v1.24.0) (2026-09-13)


### Features

* migrate deployment to cloudflare workers ([9ccfeef](https://github.com/Igorcbraz/GitAscii/commit/9ccfeef46ac9b383ee457f58eb8345da29565d6f))


### Bug Fixes

* allow production installs without husky ([0244281](https://github.com/Igorcbraz/GitAscii/commit/0244281d9390f2171013b094de5bb93998673c82))
* avoid camo timeout while caching SVG ([01efd13](https://github.com/Igorcbraz/GitAscii/commit/01efd1312d4f7beac856ed8c5cd5c8e548aa3481))
* expose stripe public key during cloudflare build ([14df8dd](https://github.com/Igorcbraz/GitAscii/commit/14df8dd98af4caed8f34da3691c3ccd9d8643684))
* install cloudflare build tools in production ([eb313ee](https://github.com/Igorcbraz/GitAscii/commit/eb313ee7549190def6893353fac396b829515c7b))
* keep landing page available when github app is unavailable ([d4579a2](https://github.com/Igorcbraz/GitAscii/commit/d4579a20f9df0d87844e63a9d8a05202762890c2))
* make avatar SSR compatible with Cloudflare Workers ([599fee4](https://github.com/Igorcbraz/GitAscii/commit/599fee4814fa0407afca543a19872f8319a5f941))
* make profile SVG rendering resilient ([11ad29f](https://github.com/Igorcbraz/GitAscii/commit/11ad29f0f12638dc0dd3957d126102f197a25cce))
* sync cloudflare dependencies lockfile ([25a8415](https://github.com/Igorcbraz/GitAscii/commit/25a84152aebae0e05a1bc8c211d4e975dfe78ef6))
* use valid custom domain routes ([8c4e0b2](https://github.com/Igorcbraz/GitAscii/commit/8c4e0b25ef63905b52c15a859dc75d61a55d887d))


### Performance Improvements

* optimize Cloudflare Worker runtime ([00c519f](https://github.com/Igorcbraz/GitAscii/commit/00c519f597505fe627cb2417309069fc7a0ea301))

## [1.23.0](https://github.com/Igorcbraz/GitAscii/compare/v1.22.0...v1.23.0) (2026-09-10)


### Features

* **template:** improve community template workflow ([fb53f07](https://github.com/Igorcbraz/GitAscii/commit/fb53f078819ef4f85f287942fcc55330266a8b36))
* **templates:** add dossier, mission-control, and mainframe community templates ([2f6a5e8](https://github.com/Igorcbraz/GitAscii/commit/2f6a5e865f8574affc7a78a05cc8ac831ada571e))


### Bug Fixes

* **template:** support automatic registry generation ([37b1265](https://github.com/Igorcbraz/GitAscii/commit/37b126535df1fba94c661616cde535ebc82d14fc))

## [1.22.0](https://github.com/Igorcbraz/GitAscii/compare/v1.21.1...v1.22.0) (2026-09-10)


### Features

* **mascot:** integrate strobi interactive mascot and dynamic avatars ([4550ae7](https://github.com/Igorcbraz/GitAscii/commit/4550ae72a79666e1e184f2bb5265aa91819d1660))


### Bug Fixes

* **email:** append timestamp to Resend idempotency keys to prevent 409 errors ([7a51703](https://github.com/Igorcbraz/GitAscii/commit/7a517032b0e9b6fb774ffd6093b5a8eb7496848f))
* **explore:** optimize getAppInstallations and getStoredProfiles concurrency to fix build timeout ([964288a](https://github.com/Igorcbraz/GitAscii/commit/964288aef87a439ac049ad10bccfbfd73a0968a0))
* **profile:** refresh public configurations from GitHub ([84d45db](https://github.com/Igorcbraz/GitAscii/commit/84d45db9a5b48e64eea0df68e18a82ddb3e0f065))
* static import for GitAsciiAvatarStatic and persist Strobi node to fix hydration ([da12d78](https://github.com/Igorcbraz/GitAscii/commit/da12d7880ce015719bd5edd3702cb9833080ade7))
* update vulnerable dependencies ([5b47fab](https://github.com/Igorcbraz/GitAscii/commit/5b47fabde6655e7b51be04f4d99fa4c523bbb8e9))

## [1.21.1](https://github.com/Igorcbraz/GitAscii/compare/v1.21.0...v1.21.1) (2026-09-09)


### Bug Fixes

* **stripe:** always create customer on checkout session ([622c3fb](https://github.com/Igorcbraz/GitAscii/commit/622c3fb611ac06e5d1669b5a85ef228ddb1fadec))

## [1.21.0](https://github.com/Igorcbraz/GitAscii/compare/v1.20.0...v1.21.0) (2026-09-09)


### Features

* integrate Neon Postgres and sync Stripe entitlements ([1104073](https://github.com/Igorcbraz/GitAscii/commit/1104073b920ab80eb18bd5fc999668c60f621d92))


### Bug Fixes

* downgrade lucide-react to ^0.475.0 to restore missing icons ([30d43ac](https://github.com/Igorcbraz/GitAscii/commit/30d43acef822bcd289fa79bc756287f01d0b07dc))


### Performance Improvements

* **core:** optimize SVG generation to reduce CPU and CDN data transfer ([55b3c34](https://github.com/Igorcbraz/GitAscii/commit/55b3c345ca9818e6d8249e50220837e9fe11d751))

## [1.20.0](https://github.com/Igorcbraz/GitAscii/compare/v1.19.0...v1.20.0) (2026-09-08)


### Features

* **editor:** enhance color picker manual input and add recent colors history ([e47fd0f](https://github.com/Igorcbraz/GitAscii/commit/e47fd0fad129155fee84905d580fb0061566f6de))
* **emails:** more emails templates ([7eb63c5](https://github.com/Igorcbraz/GitAscii/commit/7eb63c5ba34444abc884125f42887b095fc422fb))
* **explore:** show all community developers with progressive infinite scroll and modularize seeds ([ffc3a48](https://github.com/Igorcbraz/GitAscii/commit/ffc3a4859f287f78218b632bbf12db9d6e0627fe))
* **pro:** implement social proof metrics and optimize redis caching ([64e6809](https://github.com/Igorcbraz/GitAscii/commit/64e6809acfde1317b95ea00b5ce3bcd084bf72fe))
* **pro:** make pro workspace responsive for mobile and smaller viewports ([0cc3c6c](https://github.com/Igorcbraz/GitAscii/commit/0cc3c6cf768ecc8b5dcc0ec033ffa1a21561391f))
* **widgets:** wire live commit activity into windows xp minesweeper grid and timer ([c5f20b4](https://github.com/Igorcbraz/GitAscii/commit/c5f20b49250af3f94bb027197ffe2097cf0bfb12))


### Bug Fixes

* **editor:** sanitize template filename on template contribution export ([e1959c5](https://github.com/Igorcbraz/GitAscii/commit/e1959c59bbfa309f9eb558206515ba489d01305c))
* **github:** preserve bot logo in pair commits by omitting explicit committer override ([966f493](https://github.com/Igorcbraz/GitAscii/commit/966f4933de66521d28f7098c89b33cd0a993ba35))
* **lint:** format code ([0cbe150](https://github.com/Igorcbraz/GitAscii/commit/0cbe15066c225bdcc0f00a2247c3274a4eecfb61))


### Performance Improvements

* **pro:** optimize Redis queries with pipeline batching and in-memory caching ([32640ca](https://github.com/Igorcbraz/GitAscii/commit/32640cac1e3896356eee12ba016f279dc6527f48))
* **redis:** resolve N+1 queries by adopting pipelines and variadic commands ([51562df](https://github.com/Igorcbraz/GitAscii/commit/51562df46b8675efde0148dc26d0ba23c00a3464))

## [1.19.0](https://github.com/Igorcbraz/GitAscii/compare/v1.18.0...v1.19.0) (2026-08-31)

### Features

- **editor:** add drag-and-drop widget placement from sidebar to canvas ([c5afce6](https://github.com/Igorcbraz/GitAscii/commit/c5afce6ddf92ad16029e610001e5054b6975dd1c))
- **editor:** add profile switcher, git commit metadata, dirty tracking, and export modal updates ([0f904cb](https://github.com/Igorcbraz/GitAscii/commit/0f904cb8d770a501f1aca77234020f1ea18784e4))
- **widgets:** implement native SVG developer quote renderer ([0958458](https://github.com/Igorcbraz/GitAscii/commit/0958458d21d380f34188711bbd97159cf62e61cf))

## [1.18.0](https://github.com/Igorcbraz/GitAscii/compare/v1.17.0...v1.18.0) (2026-08-31)

### Features

- **billing:** enable promotion codes and vouchers in stripe checkout ([a7d7030](https://github.com/Igorcbraz/GitAscii/commit/a7d703096f0cb32ca443e82763a53b6fca2939bf))

### Bug Fixes

- **pro:** avoid next/headers context error in subscribe route and fix stripe mock ([3656c3e](https://github.com/Igorcbraz/GitAscii/commit/3656c3eba1c3df99c0b610b132a4d41eef48e9a5))

## [1.17.0](https://github.com/Igorcbraz/GitAscii/compare/v1.16.0...v1.17.0) (2026-08-31)

### Features

- **billing:** integrate stripe checkout, webhooks and legal compliance pages ([799f33e](https://github.com/Igorcbraz/GitAscii/commit/799f33e511a935fbee8c351f917c30b13bb242a1))
- **i18n:** add comprehensive locale translations for Pro features ([894a221](https://github.com/Igorcbraz/GitAscii/commit/894a2217784c54d682fa94732c5795001aff428e))
- **pro:** implement GitAscii Pro tier, paywall, checkout integration, docs, and i18n ([c7a7658](https://github.com/Igorcbraz/GitAscii/commit/c7a765859f1c1ec796e1f0bc19302a2d10f461e7))
- **pro:** implement health monitoring, dynamic rules, versions and profile storage ([300a751](https://github.com/Igorcbraz/GitAscii/commit/300a7518ef2203d66d454f078c70fde50878b1c8))
- **pro:** modularize dashboards, add health monitoring UI, dynamic rule simulator and subcomponents ([aad4b5a](https://github.com/Igorcbraz/GitAscii/commit/aad4b5ac8e5e34731401f15977cec4e2b055066d))
- **pro:** polish Pro paywall, subscription plans, analytics, and i18n translations ([baf7124](https://github.com/Igorcbraz/GitAscii/commit/baf71246063ef813e964541ded1597483348c96c))

### Bug Fixes

- **ci:** restore compatible lucide-react & eslint versions and trigger codeql on dev ([b241189](https://github.com/Igorcbraz/GitAscii/commit/b241189c124e61ff9e72e35e3c2cfc0e6d41cdab))
- **i18n:** complete internationalization for ProPaywall, ComparisonTable and pricing constants ([08b46e7](https://github.com/Igorcbraz/GitAscii/commit/08b46e7c63c85a49cc3ee5daa65904a461114700))
- **security:** eliminate ReDoS by replacing regex trimming with string slices in duplicateProfile ([d03e850](https://github.com/Igorcbraz/GitAscii/commit/d03e8506164a38120a65fa2cee55a937dc6f20fe))
- **security:** prevent SSRF in commit route by sanitizing profileSlug and path ([29fb122](https://github.com/Igorcbraz/GitAscii/commit/29fb122a4317da2ab1fcc4449cba71b7abe69d33))
- **security:** resolve CodeQL alerts for ReDoS, URL sanitization, log injection and regex anchors ([19bd26c](https://github.com/Igorcbraz/GitAscii/commit/19bd26c001285321398b06aa9a359b634ddcffbc))

## [1.16.0](https://github.com/Igorcbraz/GitAscii/compare/v1.15.0...v1.16.0) (2026-08-27)

### Features

- **editor:** add template preview tooltip and improve landing & i18n components ([9b0fc3e](https://github.com/Igorcbraz/GitAscii/commit/9b0fc3effe8217bbe29c953140c1def8d4c97de1))
- **editor:** improve toolbar header layout for professional look ([cd90016](https://github.com/Igorcbraz/GitAscii/commit/cd90016db487c8b667de4a83c1efe58067b5b99d))
- **email:** implement lifecycle and transactional email system with Resend and React Email ([1a20145](https://github.com/Igorcbraz/GitAscii/commit/1a20145b62af840d69d77f2c7298b333f396d837))
- landing page redesign, i18n support and code standards cleanup ([e7f97af](https://github.com/Igorcbraz/GitAscii/commit/e7f97af593e15a3f86f3b9689612cc690e4af028))
- **landing:** enhance hero & interactive editor demo, add presentation video and update templates ([aa918fd](https://github.com/Igorcbraz/GitAscii/commit/aa918fd9056e7745cbe7e095c91f636e0875d825))
- **pokemon:** add holo effect toggle and fallback card dataset provider ([3ca6c81](https://github.com/Igorcbraz/GitAscii/commit/3ca6c81ab5af8404b88e421d40ac7b0d176f5351))
- **winxp:** add Windows XP retro widgets suite, controls, and template ([c77762e](https://github.com/Igorcbraz/GitAscii/commit/c77762e5a54f0322b5a4d8163bf9727ad8a4f9bf))

### Bug Fixes

- **ci:** fix import sorting in editorStore and update security workflow inputs ([3507465](https://github.com/Igorcbraz/GitAscii/commit/35074652764b867b63407d529afca42b4e21e398))
- **ci:** restore semgrep config in security workflow ([4004a70](https://github.com/Igorcbraz/GitAscii/commit/4004a70d56125f67c2ece82bd86963c179d3bbdc))
- **security:** resolve CodeQL alerts for log injection, ReDoS, URL substring and reflected XSS ([d7bacff](https://github.com/Igorcbraz/GitAscii/commit/d7bacff41cc36af19c115fcd40a98af048bd14c3))
- **security:** resolve final quadratic regex CodeQL alerts ([12f584b](https://github.com/Igorcbraz/GitAscii/commit/12f584bf60a2542cc91692595abc8ab6c268f76f))
- **security:** resolve log injection by redacting safeLog output ([3af2e05](https://github.com/Igorcbraz/GitAscii/commit/3af2e05beb181e27e4d497ade2fa3c8dbd3d3136))
- **security:** resolve remaining CodeQL alerts ([9824e5e](https://github.com/Igorcbraz/GitAscii/commit/9824e5e739f7efa96fbad393f61200a2871c9e9f))

## [1.15.0](https://github.com/Igorcbraz/GitAscii/compare/v1.14.1...v1.15.0) (2026-08-24)

### Features

- **editor:** enhance ASCII premium widgets and complete i18n configurations ([d58a0ed](https://github.com/Igorcbraz/GitAscii/commit/d58a0edd19a8d4b542ec22fa86b34bdc5122006c))
- **editor:** enhance ASCII premium widgets and complete i18n configurations ([1788813](https://github.com/Igorcbraz/GitAscii/commit/17888136aec2876587455d079ba833db77fb7f1c))
- **widgets:** add ASCII Premium Kit widgets and analytics engine ([da1a4d1](https://github.com/Igorcbraz/GitAscii/commit/da1a4d18c53b61d3a72076e070f715fd1471bdcc))

### Bug Fixes

- **security:** resolve CodeQL incomplete sanitization alert in ascii renderers ([8d2530f](https://github.com/Igorcbraz/GitAscii/commit/8d2530f44e95b6474cbc558956706c9e6d135203))

## [1.14.1](https://github.com/Igorcbraz/GitAscii/compare/v1.14.0...v1.14.1) (2026-08-21)

### Bug Fixes

- **analytics:** enable essential product telemetry by default while preserving privacy consent ([63c8d78](https://github.com/Igorcbraz/GitAscii/commit/63c8d783fc24f47af6772ea6bafd8b3f589af967))

## [1.14.0](https://github.com/Igorcbraz/GitAscii/compare/v1.13.2...v1.14.0) (2026-08-21)

### Features

- **editor:** add contribution guide modals for featured and community widgets ([b8f6f00](https://github.com/Igorcbraz/GitAscii/commit/b8f6f001c35107db97c2a10a56c9d193e6002a16))
- **editor:** add GitHub adaptive profile themes and presets to ColorPicker ([58e15f0](https://github.com/Igorcbraz/GitAscii/commit/58e15f0fd8e23f5421bd70963eff730177aaa620))
- **editor:** add GitHub profile preview mode with toggle and nudge banner ([9d71494](https://github.com/Igorcbraz/GitAscii/commit/9d71494809491d28baa9151a9f7064ba48b811da))
- **i18n:** add support for ja, de, and fr languages ([2918995](https://github.com/Igorcbraz/GitAscii/commit/29189956e79ed73af77d51f5ed7292802e125d06))
- **templates:** add widget category support in export and categorize template presets ([1f65bad](https://github.com/Igorcbraz/GitAscii/commit/1f65bad957fde718973642cf7d65380cdd719edc))
- **widgets:** add GitFut card widget and modularize sidebar cards ([0952c3f](https://github.com/Igorcbraz/GitAscii/commit/0952c3f1ae7217e0096eb3cac71b884acaf419ab))

### Bug Fixes

- **editor:** fix github placeholder url typing in TerminalInfoControls ([e902e74](https://github.com/Igorcbraz/GitAscii/commit/e902e747a163c4bec6b1730b2e44930d29a08bac))
- **editor:** fix pokemon card widget sidebar hover preview ([c59280d](https://github.com/Igorcbraz/GitAscii/commit/c59280db19c7af3d98a9929f2793b592bd18f5e2))
- **editor:** smart guides on resize, multi scale and widget fixes ([f4641b2](https://github.com/Igorcbraz/GitAscii/commit/f4641b25a8e36c47312394920584e961e44ab6f1))

## [1.13.2](https://github.com/Igorcbraz/GitAscii/compare/v1.13.1...v1.13.2) (2026-08-21)

### Performance Improvements

- **explore:** optimize gallery rendering, SVG response caching, and profile fetching ([f18470a](https://github.com/Igorcbraz/GitAscii/commit/f18470a85f1c7297374def8aa7e977654a6b6e19))

## [1.13.1](https://github.com/Igorcbraz/GitAscii/compare/v1.13.0...v1.13.1) (2026-08-21)

### Bug Fixes

- **svg:** restore animations and fix svg data URIs ([2794907](https://github.com/Igorcbraz/GitAscii/commit/2794907e6dbcb023dfd25e7c098148e62c7e806c))

## [1.13.0](https://github.com/Igorcbraz/GitAscii/compare/v1.12.1...v1.13.0) (2026-08-21)

### Features

- **editor:** add simultaneous multi-widget editing with category-aware controls ([7d6cf44](https://github.com/Igorcbraz/GitAscii/commit/7d6cf443cd298c726728222118007953034b6784))
- **widgets:** add surveillance widgets suite and centralize constants ([6b7cfa7](https://github.com/Igorcbraz/GitAscii/commit/6b7cfa7fb7e8315457ee4a8fff6b81e6c9d99907))

### Bug Fixes

- **editor:** fix re-render loops and filter extension/DOM noise ([cef75ea](https://github.com/Igorcbraz/GitAscii/commit/cef75eaf4169bae899f92cec836450ef6e28e89d))
- **security:** resolve all 16 GHAS CodeQL code-scanning alerts ([127738a](https://github.com/Igorcbraz/GitAscii/commit/127738acea761b3a9ee135ad0c187aaf7a11aed0))

## [1.12.1](https://github.com/Igorcbraz/GitAscii/compare/v1.12.0...v1.12.1) (2026-08-20)

### Bug Fixes

- **widgets:** embed pokemon cards as lightweight data uri and improve svg image fallback ([ec4c765](https://github.com/Igorcbraz/GitAscii/commit/ec4c765f59b626a16ad503ad0c7538e58037aaf1))

## [1.12.0](https://github.com/Igorcbraz/GitAscii/compare/v1.11.1...v1.12.0) (2026-08-19)

### Features

- AEO/GEO Discovery, 404 Redesign, WebP Optimizations & Core Web Vitals ([#95](https://github.com/Igorcbraz/GitAscii/issues/95)) ([13132a0](https://github.com/Igorcbraz/GitAscii/commit/13132a06f93f33ff1314235b6e5a2f8cee1db1c0))

## [1.11.1](https://github.com/Igorcbraz/GitAscii/compare/v1.11.0...v1.11.1) (2026-08-19)

### Bug Fixes

- **svg-canvas:** support full transparency for footer widget rendering ([#93](https://github.com/Igorcbraz/GitAscii/issues/93)) ([674fa6e](https://github.com/Igorcbraz/GitAscii/commit/674fa6e8d509f9b5a0dc3235d0c2c7331e2436e6))

## [1.11.0](https://github.com/Igorcbraz/GitAscii/compare/v1.10.0...v1.11.0) (2026-08-19)

### Features

- **docs:** comprehensive documentation portal, Mintlify architecture, and navigation hierarchy ([#87](https://github.com/Igorcbraz/GitAscii/issues/87))

### Bug Fixes

- **cache:** adjust cache-control headers and error TTL on external widget errors ([#86](https://github.com/Igorcbraz/GitAscii/issues/86))
- **editor:** add ProfileErrorScreen fallback, prevent render loops and enrich error i18n ([#90](https://github.com/Igorcbraz/GitAscii/issues/90))

### Performance & SEO

- **seo:** optimize metadata, canonicals, SSR i18n, soft 404s and asset performance ([#85](https://github.com/Igorcbraz/GitAscii/issues/85))

### Code Refactoring & Styles

- **storage:** streamline profile config fetching and enforce coding standards ([#88](https://github.com/Igorcbraz/GitAscii/issues/88))
- **navbar:** simplify active/hover styles and align page top padding ([#89](https://github.com/Igorcbraz/GitAscii/issues/89))

## [1.10.0](https://github.com/Igorcbraz/GitAscii/compare/v1.9.0...v1.10.0) (2026-08-17)

### Features

- **ui:** redesign editor tour and cookie consent banner with full i18n support ([d235092](https://github.com/Igorcbraz/GitAscii/commit/d235092e1504a2ded2bb6145f0b9931a0db91291)), closes [#77](https://github.com/Igorcbraz/GitAscii/issues/77)
- **footer:** synchronize display version with package.json version ([5a13096](https://github.com/Igorcbraz/GitAscii/commit/5a13096b6aecd817de27cc0d8ab874bcd7c369b1)), closes [#81](https://github.com/Igorcbraz/GitAscii/issues/81)

### Bug Fixes

- **engine:** harden profile SVG rendering and widget error boundaries ([c363242](https://github.com/Igorcbraz/GitAscii/commit/c363242c007bce5d46e272db7e4a9b271503aa82)), closes [#75](https://github.com/Igorcbraz/GitAscii/issues/75)
- **engine:** fix SSRF dispatcher DNS lookup and ignore benign stream errors in Sentry ([9a8441a](https://github.com/Igorcbraz/GitAscii/commit/9a8441a7ea14074474650c91642509c64924170b)), closes [#76](https://github.com/Igorcbraz/GitAscii/issues/76)
- **security:** resolve CodeQL regex ReDoS and format string alerts ([662f729](https://github.com/Igorcbraz/GitAscii/commit/662f729e9cd083a33a5b5f9ae9d519cb85bd9738))

### Performance Improvements

- **landing:** optimize hero rendering and idle canvas animation loops ([b21028a](https://github.com/Igorcbraz/GitAscii/commit/b21028a3f2f2fa69013cb77266dcda3753be03bc)), closes [#79](https://github.com/Igorcbraz/GitAscii/issues/79)

### Code Refactoring

- **editor:** extract widget category helpers and standardize catalog filtering ([cffb46c](https://github.com/Igorcbraz/GitAscii/commit/cffb46c828793317cee7d6c405604eabc3e4ee13)), closes [#78](https://github.com/Igorcbraz/GitAscii/issues/78)

### Documentation

- **design:** document standard modal, dialog, and banner patterns in design.md ([160b2ea](https://github.com/Igorcbraz/GitAscii/commit/160b2ead8276925b6c40ba64951e850b386d5711)), closes [#80](https://github.com/Igorcbraz/GitAscii/issues/80)

## [1.9.0](https://github.com/Igorcbraz/GitAscii/compare/v1.8.0...v1.9.0) (2026-08-17)

### Features

- **i18n:** internationalize routes, legal pages, templates, widgets and VS matrix ([d8ce5b8](https://github.com/Igorcbraz/GitAscii/commit/d8ce5b8429a766911f051542914acc4e2fb0451d))

## [1.8.0](https://github.com/Igorcbraz/GitAscii/compare/v1.7.1...v1.8.0) (2026-08-16)

### Features

- **editor:** add guest automation prompt and repository star hooks ([772171f](https://github.com/Igorcbraz/GitAscii/commit/772171f73ecd1420d86ed0a8a4a56b63a7ae9c7f))
- **editor:** implement smart guides, spacing snapping and drag performance optimization ([dfdcee4](https://github.com/Igorcbraz/GitAscii/commit/dfdcee4fe02a9f39e19e1471bdef563bc8578e9c))
- **editor:** improve auto-detection for social media and tech stack widgets ([2fd1363](https://github.com/Igorcbraz/GitAscii/commit/2fd1363114199612fa5bcede7f6b0dfcf34573a7))
- **editor:** improve manual export guide modal and cache bust rule ([96b51b0](https://github.com/Igorcbraz/GitAscii/commit/96b51b0908652fa646532b311113d6f02204885b))
- **editor:** improve responsiveness with adaptive fit-to-screen zoom and mobile UX ([27c772c](https://github.com/Igorcbraz/GitAscii/commit/27c772c0d9a3c17933dd7d5b8ac1f0c853fdd312))

### Bug Fixes

- **api:** handle reserved route collisions and safely parse profile responses ([838def0](https://github.com/Igorcbraz/GitAscii/commit/838def032fa3eaf99b10e2d2c4892e8adddfa9df))
- **cache:** resolve profile configuration caching and sync on commit ([21d1b56](https://github.com/Igorcbraz/GitAscii/commit/21d1b567d0b9e98f6c8ce34f801ba9b48ed8a4cb))
- **resilience:** harden error handling, storage access, clipboard and API timeouts ([69eda3a](https://github.com/Igorcbraz/GitAscii/commit/69eda3a4857ac000b3a48dbf30bbbe49c7f3a027))
- **security:** eliminate dynamic method dispatch in widget rendering ([8a0c173](https://github.com/Igorcbraz/GitAscii/commit/8a0c173f427dd20f845391f23c185abe2251b36f))
- **security:** resolve GHAS code scanning alerts for dynamic method calls and URL sanitization ([d8e509a](https://github.com/Igorcbraz/GitAscii/commit/d8e509a004b1acbbb5ae904059d14b1aa5d1ebe7))
- **security:** resolve SSRF, SVG/XSS, supply chain and auth vulnerabilities ([3222023](https://github.com/Igorcbraz/GitAscii/commit/3222023d5991bce646d1b1e73a6bbd1cefd7d782))
- **server:** increase EventEmitter defaultMaxListeners and fix image aspect ratio ([369a850](https://github.com/Igorcbraz/GitAscii/commit/369a850410897c401cd3a94bd0c538b3a4a3b6ff))

## [1.7.1](https://github.com/Igorcbraz/GitAscii/compare/v1.7.0...v1.7.1) (2026-08-15)

### Bug Fixes

- remove username check from profile config loading ([36cef44](https://github.com/Igorcbraz/GitAscii/commit/36cef444f04a06de7b443561f5af338432bc1f92))

## [1.7.0](https://github.com/Igorcbraz/GitAscii/compare/v1.6.0...v1.7.0) (2026-08-14)

### Features

- **editor:** add clean glossy pokeball with dynamic throw animation ([71930f8](https://github.com/Igorcbraz/GitAscii/commit/71930f81e5444a6703afbbb3f1c33f33159351f0))
- **editor:** enhance pokemon card widget styling and document featured widgets design standard ([0442ceb](https://github.com/Igorcbraz/GitAscii/commit/0442ceb8e42ab750e63a61477b430f2a2b37befb))
- **editor:** transform gitfest button into interactive tear-off voucher ([d902030](https://github.com/Igorcbraz/GitAscii/commit/d902030f0c9cfe98fcae33cde8e3a6b3f6e26fac))
- **sidebar:** add show more/less expansion for widget library categories ([31b252c](https://github.com/Igorcbraz/GitAscii/commit/31b252c0593f87ed55cc19e819654cae5774d095))
- **ui:** improve hovers and remove static badges ([d51382d](https://github.com/Igorcbraz/GitAscii/commit/d51382d05328be7dc939f673d0d37aeb7f52785b))
- **widgets:** add Codeweb Aura widgets suite, tech catalog, and agent docs ([7bcc9b7](https://github.com/Igorcbraz/GitAscii/commit/7bcc9b785dfab9c2d22e5faf1316d154779fe391))

### Bug Fixes

- **editor:** ensure featured widgets only appear in featured section ([8174e62](https://github.com/Igorcbraz/GitAscii/commit/8174e62bd25095bba30b6ff418c6e35f430d593a))

## [1.6.0](https://github.com/Igorcbraz/GitAscii/compare/v1.5.0...v1.6.0) (2026-08-12)

### Features

- add godprofile widgets and integration controls ([7752ba1](https://github.com/Igorcbraz/GitAscii/commit/7752ba18a220c36c3ea7f2269e7a013a99a5bec0))
- **editor:** add ASCII Profile widgets (Portrait, Info Card, and Heatmap) ([3a46229](https://github.com/Igorcbraz/GitAscii/commit/3a46229dc84c8f3221cb0b1ffaccae2de66f7e9f))
- **templates:** add 5 new diverse widget templates ([40717fc](https://github.com/Igorcbraz/GitAscii/commit/40717fcb45864082c10f0aec1073c1f2a7f3a270))

### Bug Fixes

- handle undefined profileSlug in widget export and embed links ([e6a32d7](https://github.com/Igorcbraz/GitAscii/commit/e6a32d70eecb1168654932b337be8afad0c63c35))
- resolve double rendering on external image widgets and update default sizes ([ea1555f](https://github.com/Igorcbraz/GitAscii/commit/ea1555fc3bebe763fc48c17779e531c4ad6975fc))

## [1.5.0](https://github.com/Igorcbraz/GitAscii/compare/v1.4.2...v1.5.0) (2026-08-12)

### Features

- add animation support in widget renderer and auto-scroll on SVGCanvas ([280aba0](https://github.com/Igorcbraz/GitAscii/commit/280aba0b564e87b4380c6b785d409b06e5c75b10))
- add AvatarControls and integrate into properties panel ([db48850](https://github.com/Igorcbraz/GitAscii/commit/db488507af302763eb38528b19aaacd5e2f5e8f4))
- adiciona suporte a charset braille e melhora kerning de texto svg ([7a3220b](https://github.com/Igorcbraz/GitAscii/commit/7a3220b2627a002b52c07aec885672c5578e3d3e))
- **api:** optimize github api commit check and dynamically add snake workflow ([5724b64](https://github.com/Igorcbraz/GitAscii/commit/5724b6402e608f0aa9af0d7775812a8370b5f48e))
- **ascii:** improve mapping precision and expand detail levels ([1855d2c](https://github.com/Igorcbraz/GitAscii/commit/1855d2ca141ff03e1cd082e11f3ea246bd53f7a7))
- **editor:** add inline editing for ascii-text and bio widgets ([e0ea979](https://github.com/Igorcbraz/GitAscii/commit/e0ea979b4e3cfff8cdf8f29afc6dcfaa62196d4c))
- **seo:** dynamic localized opengraph image for pt-br ([9ea20e5](https://github.com/Igorcbraz/GitAscii/commit/9ea20e586f3b31a9b6c5ea47c6ab95b209df145f))

### Bug Fixes

- anchor marquee selection to canvas coordinates to allow scrolling while selecting ([b11f8b0](https://github.com/Igorcbraz/GitAscii/commit/b11f8b03c02fb27606966f41089279cab4a82a42))

## [1.4.2](https://github.com/Igorcbraz/GitAscii/compare/v1.4.1...v1.4.2) (2026-08-11)

### Bug Fixes

- migrate old domain to gitascii.com and modularize APP_URL ([4e9d56f](https://github.com/Igorcbraz/GitAscii/commit/4e9d56f18f62ed9a369b91ca4a46f69018a5f6c9))

## [1.4.1](https://github.com/Igorcbraz/GitAscii/compare/v1.4.0...v1.4.1) (2026-08-10)

### Bug Fixes

- **analytics:** explicit clarity consent signal ([db04be6](https://github.com/Igorcbraz/GitAscii/commit/db04be6daed18b2203f006873a2a2791503c26bb))

## [1.4.0](https://github.com/Igorcbraz/GitAscii/compare/v1.3.0...v1.4.0) (2026-08-10)

### Features

- **analytics:** add microsoft clarity integration ([73fe748](https://github.com/Igorcbraz/GitAscii/commit/73fe74867d13cd69f45de79c35a2850ad8890d8d))
- **editor:** add Command Palette and extract CanvasStatusBar ([b4e8f7e](https://github.com/Igorcbraz/GitAscii/commit/b4e8f7e5ee93190409d8e7eb4daa534807f8ddb1))
- google analytics integration with consent management ([ac0ce98](https://github.com/Igorcbraz/GitAscii/commit/ac0ce985ee96c61dd11200e4ac7c8cac3fa78035))
- **seo:** add static OG image and align dynamic edge component with brand style ([13cc7a2](https://github.com/Igorcbraz/GitAscii/commit/13cc7a222d545869fa27a63d557aa3b2e404f984))

## [1.3.0](https://github.com/Igorcbraz/GitAscii/compare/v1.2.0...v1.3.0) (2026-08-07)

### Features

- export widget embed code using 100% width HTML tags ([e1e52d7](https://github.com/Igorcbraz/GitAscii/commit/e1e52d7d4405d64ce1fd6a932c3b871aec1a4ae8))

### Bug Fixes

- convert string tags to array in blog frontmatter ([3dec848](https://github.com/Igorcbraz/GitAscii/commit/3dec848c26203ff48c3ce89e7b7805a6f4dd01ba))
- resolve github repository creation and bio widget text wrapping ([39662b5](https://github.com/Igorcbraz/GitAscii/commit/39662b5b3096ee8749af1907fa40435f9a576e13)), closes [#37](https://github.com/Igorcbraz/GitAscii/issues/37) [#30](https://github.com/Igorcbraz/GitAscii/issues/30)

## [1.2.0](https://github.com/Igorcbraz/GitAscii/compare/v1.1.0...v1.2.0) (2026-08-05)

### Features

- add DevPublisher GitHub Actions workflow ([f6df35d](https://github.com/Igorcbraz/GitAscii/commit/f6df35dd8684b0529b3126c073b62542aebdea09))
- **editor:** add all GIF suggestions to CustomImageControls from TheDudeThatCode repo ([09508d7](https://github.com/Igorcbraz/GitAscii/commit/09508d72d3506029f25864142db36419daa252b6))
- **editor:** add global styles controls to properties panel ([b9025ac](https://github.com/Igorcbraz/GitAscii/commit/b9025acc8c39d2eb1a45fb43f9e7d31290deccb2))
- **editor:** implement animations, update properties panel and fix stories ([295a502](https://github.com/Igorcbraz/GitAscii/commit/295a5021846dd1dc2a362a4d001533d8a7176e79))
- **editor:** improve ghstats integrations controls and support all embed types ([1f17a19](https://github.com/Igorcbraz/GitAscii/commit/1f17a196839cd0f0afe797a3b78a79b069d1656a))
- **editor:** optimize responsive layout for mobile screens ([c5ec825](https://github.com/Igorcbraz/GitAscii/commit/c5ec825ae7d5cd4fba24c23087d08e72296e761d))
- **engine:** add import engine for markdown to widget conversion ([aef722b](https://github.com/Igorcbraz/GitAscii/commit/aef722b2dc0e042137c25d47d36eab746a915473))
- **github:** fetch profile README content ([9a573a3](https://github.com/Igorcbraz/GitAscii/commit/9a573a39b3fed783ddb70783c8d954ab139ddb5a))
- **import:** refactor readme importer and add custom image properties ([c741d53](https://github.com/Igorcbraz/GitAscii/commit/c741d5361894c1270a61d99fd43560c0a9049f5e))
- integrate GitHub App for committing README and layouts ([6e7e791](https://github.com/Igorcbraz/GitAscii/commit/6e7e7914b1991b2d6b737ff1f5a858d84e5bc38f))

### Bug Fixes

- **canvas:** prevent full SVG re-render and animation resets on widget drag ([6f63d0a](https://github.com/Igorcbraz/GitAscii/commit/6f63d0add9a33b37e4c8090fc8cd80808f676c8d))
- **explore:** load community profiles from cloud storage in production ([2844a0b](https://github.com/Igorcbraz/GitAscii/commit/2844a0ba4e190a0162c704ea3ec40ac9e663b7ab))
- remove CodeQL vulnerable regex entirely using skipImage param ([8a13342](https://github.com/Igorcbraz/GitAscii/commit/8a133424531c35e29644ad4891529103f6fabab3))
- resolve CodeQL regex ReDoS and Vercel build conflicts ([db9f187](https://github.com/Igorcbraz/GitAscii/commit/db9f187d9f4f6103ddaa7e15c3b46ad79695f51b))
- resolve remaining github-advanced-security vulnerabilities ([77d6381](https://github.com/Igorcbraz/GitAscii/commit/77d63818aff42710cc494184d83f1a43389c66f4))
- resolve SSRF vulnerabilities in githubApp.ts ([a7f1add](https://github.com/Igorcbraz/GitAscii/commit/a7f1add0d53a60a807e65516e426b87a1b035aa0))
- smooth editor dragging and snapping ([bb818b4](https://github.com/Igorcbraz/GitAscii/commit/bb818b4942db5bcf25e03c5f7bcfe00a1d283339))

## [1.1.0](https://github.com/Igorcbraz/GitAscii/compare/v1.0.1...v1.1.0) (2026-07-31)

### Features

- **editor:** add marquee selection and shortcuts ([45eee18](https://github.com/Igorcbraz/GitAscii/commit/45eee186c2df250c917ae1c0237045a5e966ceea))
- enhance SEO and add new community/template sections ([4da4a60](https://github.com/Igorcbraz/GitAscii/commit/4da4a60225b2288107a1e7635633ae4dc9ef07b8))
- **landing:** replace templates showcase with interactive showcase and update copy ([ec9b73f](https://github.com/Igorcbraz/GitAscii/commit/ec9b73f7baba0e37548c7ca31bb9443369e9e12c))

### Bug Fixes

- show correct favicon ([d56017d](https://github.com/Igorcbraz/GitAscii/commit/d56017d4ec46e1da5c27325967e59fc254e89faf))

## [1.0.1](https://github.com/Igorcbraz/GitAscii/compare/v1.0.0...v1.0.1) (2026-07-31)

### Bug Fixes

- **security:** resolve all CodeQL alerts ([77767bf](https://github.com/Igorcbraz/GitAscii/commit/77767bf637c21f07dc35ef4f8f6fec925ec530d0))

## 1.0.0 (2026-07-31)

### Features

- @vercel/blob ([ffb2724](https://github.com/Igorcbraz/GitAscii/commit/ffb27241f8500783a4d4472c6acc31a724271485))
- add auth session in Navbar and fetch config from GitHub repository ([5f73eeb](https://github.com/Igorcbraz/GitAscii/commit/5f73eebda835ddb2fb160380d1604192927eb8f3))
- add smooth hover transitions, register gitfest-lineup widget, and sanitize profile paths ([1b089ec](https://github.com/Igorcbraz/GitAscii/commit/1b089ecd8caf60a88358c2a073efd4cf8985509a))
- advanced analytics ([bdea902](https://github.com/Igorcbraz/GitAscii/commit/bdea902e0a59c315e276e7667745277f6fe5c3c8))
- better edit working ([32ee617](https://github.com/Igorcbraz/GitAscii/commit/32ee6171cb6ffeac4337ab02db1b03cd2e2ecfa5))
- better export and option to contribute ([ddce214](https://github.com/Igorcbraz/GitAscii/commit/ddce21412fdfb75fc48634633f9bdffcd89d758e))
- better landing ([9ef578a](https://github.com/Igorcbraz/GitAscii/commit/9ef578ae6b649e25c932b8fd71d9a91441b556cc))
- FEATURED WIDGETS ([4c9ed02](https://github.com/Igorcbraz/GitAscii/commit/4c9ed02281d72498671826952846005bec979c21))
- google analytics basics ([7eaa6b1](https://github.com/Igorcbraz/GitAscii/commit/7eaa6b1b29a248a00c29e5fe53fe406d1bbbec92))
- improve cache, snap alignment, validations & translate readme ([96bc5d2](https://github.com/Igorcbraz/GitAscii/commit/96bc5d28db7442bd31673858d094ac044b839f67))
- more templates ([43a6288](https://github.com/Igorcbraz/GitAscii/commit/43a628872fdbf1e50c08b9fbc777a3e863022d82))
- multilanguage ([a9a86d7](https://github.com/Igorcbraz/GitAscii/commit/a9a86d76e3eebcbdd06d77bb358818aa81421136))
- optimize profile cache, compress Vercel blobs, and add new tech icons ([b0db25d](https://github.com/Igorcbraz/GitAscii/commit/b0db25d0684845ba1a21df7a91a1ecd0e37c0ab8))
- save, import and export ([25116c4](https://github.com/Igorcbraz/GitAscii/commit/25116c4f453a83ca7e9cc43480fd4c39519a68c3))
- widget to text ascii ([0999758](https://github.com/Igorcbraz/GitAscii/commit/09997581b4ca1f34bfce8ed60f5face2e1a6ec3d))

### Bug Fixes

- access image with .svg ([cfb8c3f](https://github.com/Igorcbraz/GitAscii/commit/cfb8c3fa9175b4bc8d51c4bfbf46c08955c991f8))
- build ([0000c6d](https://github.com/Igorcbraz/GitAscii/commit/0000c6d0e292e90dc42e1caf7daae0a67243c462))
- exclude info fallback ([0017b53](https://github.com/Igorcbraz/GitAscii/commit/0017b531f051ea9108ca8eafc00fffea1bd8a1cf))
- gitfest preview ([ab911d8](https://github.com/Igorcbraz/GitAscii/commit/ab911d81ad5e5fde6da92a7cf7d0ecddaccc76c2))
- hoist nested svg styles to root to fix readme animations ([c67c89b](https://github.com/Igorcbraz/GitAscii/commit/c67c89b3034d64db2a98439c8cae937828a8441b))
- improve GitHub API stability and limits ([10714f0](https://github.com/Igorcbraz/GitAscii/commit/10714f0e853e62d6dd2605ec4f29f29e5ca24659))
- overwrite existing file ([70903eb](https://github.com/Igorcbraz/GitAscii/commit/70903eb1c391e851c415125ba49b031f1292c728))
- test load image ascii ([912ae00](https://github.com/Igorcbraz/GitAscii/commit/912ae0089cb582ac6767d0c58d81e2e20dcadd95))
