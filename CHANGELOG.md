# Changelog

## [0.8.0](https://github.com/kubeet-labs/ambitwin-frontend/compare/v0.7.0...v0.8.0) (2027-01-02)


### Features

* see and remove the members of a domain ([#70](https://github.com/kubeet-labs/ambitwin-frontend/issues/70)) ([4d76fad](https://github.com/kubeet-labs/ambitwin-frontend/commit/4d76fad1d3f8bb8aafd3029590af5629dcd2a00b)), refs [#64](https://github.com/kubeet-labs/ambitwin-frontend/issues/64)
* show the stored alerts in the bell, one row per breach ([#67](https://github.com/kubeet-labs/ambitwin-frontend/issues/67)) ([81c32a8](https://github.com/kubeet-labs/ambitwin-frontend/commit/81c32a8a582e9500062d741a1029f06188743ae7)), refs [#65](https://github.com/kubeet-labs/ambitwin-frontend/issues/65)

## [0.7.0](https://github.com/kubeet-labs/ambitwin-frontend/compare/v0.6.1...v0.7.0) (2027-01-01)


### Features

* ask for confirmation in the app's own window ([#63](https://github.com/kubeet-labs/ambitwin-frontend/issues/63)) ([2cb8880](https://github.com/kubeet-labs/ambitwin-frontend/commit/2cb88807b3d38e183b43da7f68ee7f3e3cf7bc68))


### Bug Fixes

* count a sensor position as unsaved until it is stored ([#61](https://github.com/kubeet-labs/ambitwin-frontend/issues/61)) ([c14f3c8](https://github.com/kubeet-labs/ambitwin-frontend/commit/c14f3c8d6ebd2a022e61a59f37083f657408eca1))

## [0.6.1](https://github.com/kubeet-labs/ambitwin-frontend/compare/v0.6.0...v0.6.1) (2026-12-31)


### Bug Fixes

* ask again for a list that failed to load ([#53](https://github.com/kubeet-labs/ambitwin-frontend/issues/53)) ([f2c5a5d](https://github.com/kubeet-labs/ambitwin-frontend/commit/f2c5a5d9e9f0705dbc9aee9b742537e7ccf4ea48))
* compress the app and send security headers ([#54](https://github.com/kubeet-labs/ambitwin-frontend/issues/54)) ([52e3759](https://github.com/kubeet-labs/ambitwin-frontend/commit/52e37592101011a78b6e9d019e0c0edb3bc6eba6))
* create one invite code on request and let it be copied ([#42](https://github.com/kubeet-labs/ambitwin-frontend/issues/42)) ([5aa6559](https://github.com/kubeet-labs/ambitwin-frontend/commit/5aa6559b9714b1422cfb8333116d3e3f605f64f4))
* explain the password rule when a password is refused ([#50](https://github.com/kubeet-labs/ambitwin-frontend/issues/50)) ([0b4f029](https://github.com/kubeet-labs/ambitwin-frontend/commit/0b4f029a2bd65196a4be8948c44d999f00f787aa))
* ignore the late answer of a building no longer on screen ([#52](https://github.com/kubeet-labs/ambitwin-frontend/issues/52)) ([35d5f46](https://github.com/kubeet-labs/ambitwin-frontend/commit/35d5f468840194b783bded08d5d5d05d97f07418))
* keep a temperature limit after it is saved ([#41](https://github.com/kubeet-labs/ambitwin-frontend/issues/41)) ([07b72de](https://github.com/kubeet-labs/ambitwin-frontend/commit/07b72debdfd70a2add16283b968b50ddcfb6f59c))
* leave a gap in charts where a reading is missing ([#31](https://github.com/kubeet-labs/ambitwin-frontend/issues/31)) ([13eba37](https://github.com/kubeet-labs/ambitwin-frontend/commit/13eba374a80502d59f080c50c20e9c00d6aa74ad))
* leave nothing of the last person after a logout ([#51](https://github.com/kubeet-labs/ambitwin-frontend/issues/51)) ([3bd6fda](https://github.com/kubeet-labs/ambitwin-frontend/commit/3bd6fda5c24c03bda2a8cf0cf771f3df2d934d39))
* let every member choose their alerts from the Domains page ([#38](https://github.com/kubeet-labs/ambitwin-frontend/issues/38)) ([2b36d82](https://github.com/kubeet-labs/ambitwin-frontend/commit/2b36d828b4f6ce0d42fbd920854f92e10c41cb5a))
* let members leave private domains and confirm before leaving ([#35](https://github.com/kubeet-labs/ambitwin-frontend/issues/35)) ([6e572b8](https://github.com/kubeet-labs/ambitwin-frontend/commit/6e572b848fca304f2d85e04221011597f4686f77))
* proxy every service in the dev server ([#57](https://github.com/kubeet-labs/ambitwin-frontend/issues/57)) ([ba2ae1d](https://github.com/kubeet-labs/ambitwin-frontend/commit/ba2ae1df78da9b10c6e4cacab89d747450c7617d))
* read the alert preferences without the account name ([#59](https://github.com/kubeet-labs/ambitwin-frontend/issues/59)) ([9544870](https://github.com/kubeet-labs/ambitwin-frontend/commit/9544870f9ead36808e067898cccdeb4d24f91dc6))
* refuse a limit whose min is above its max before registering ([#58](https://github.com/kubeet-labs/ambitwin-frontend/issues/58)) ([30dc665](https://github.com/kubeet-labs/ambitwin-frontend/commit/30dc665366d24ece58bc4fdc7542959ce02b93b9))
* register a building and its thresholds in one request ([#37](https://github.com/kubeet-labs/ambitwin-frontend/issues/37)) ([22aee59](https://github.com/kubeet-labs/ambitwin-frontend/commit/22aee59963fe49d77c22df045d7efbb4abf47b44))
* register the push device again at every sign-in ([#39](https://github.com/kubeet-labs/ambitwin-frontend/issues/39)) ([6fe979e](https://github.com/kubeet-labs/ambitwin-frontend/commit/6fe979ec773e46c87ae275ad49cedcbbd2b29695))
* ship the Inter font in the production build ([#33](https://github.com/kubeet-labs/ambitwin-frontend/issues/33)) ([66ccb43](https://github.com/kubeet-labs/ambitwin-frontend/commit/66ccb43366d6842acd8fcb4f95311c24c8c31e61))
* show a message when an action fails ([#40](https://github.com/kubeet-labs/ambitwin-frontend/issues/40)) ([3b0b52b](https://github.com/kubeet-labs/ambitwin-frontend/commit/3b0b52b8490b1750a183724f6cc8a585fdd5627b))
* show the remaining English texts in Italian ([#43](https://github.com/kubeet-labs/ambitwin-frontend/issues/43)) ([e23f476](https://github.com/kubeet-labs/ambitwin-frontend/commit/e23f476fe69b503074e91be5b9ecf3a32c16f224))
* show the room when focusing on it ([#34](https://github.com/kubeet-labs/ambitwin-frontend/issues/34)) ([c458851](https://github.com/kubeet-labs/ambitwin-frontend/commit/c4588510d64601d6a92decedadc453aa675e157a))

## [0.6.0](https://github.com/kubeet-labs/ambitwin-frontend/compare/v0.5.1...v0.6.0) (2026-12-23)


### Features

* ask for the area a router covers ([#16](https://github.com/kubeet-labs/ambitwin-frontend/issues/16)) ([5b7bb36](https://github.com/kubeet-labs/ambitwin-frontend/commit/5b7bb36a0902a47e6561df7b1299349f7895b89f))
* remove the devices mode from the 3D view ([#15](https://github.com/kubeet-labs/ambitwin-frontend/issues/15)) ([96d5fc6](https://github.com/kubeet-labs/ambitwin-frontend/commit/96d5fc6f0dfa7435dad2b172a5cb46d9aa7e532b))

## [0.5.1](https://github.com/kubeet-labs/ambitwin-frontend/compare/v0.5.0...v0.5.1) (2026-12-21)


### Bug Fixes

* drop the link to the private developer docs ([#9](https://github.com/kubeet-labs/ambitwin-frontend/issues/9)) ([2ea9851](https://github.com/kubeet-labs/ambitwin-frontend/commit/2ea9851847896d86ff9039d2b308447ec1dc235c))

## [0.5.0](https://github.com/kubeet-labs/ambitwin-frontend/compare/v0.4.0...v0.5.0) (2026-12-20)


### Features

* run a released backend with npm run stack:backend ([#4](https://github.com/kubeet-labs/ambitwin-frontend/issues/4)) ([e097ca1](https://github.com/kubeet-labs/ambitwin-frontend/commit/e097ca1de0679d12e6714d0d4dc72aaa9ec25319))

## [0.4.0](https://github.com/kubeet-labs/ambitwin-backend/compare/frontend-v0.3.0...frontend-v0.4.0) (2026-12-20)


### Features

* **chat:** pin the REST conversation shapes in a shared fixture ([#413](https://github.com/kubeet-labs/ambitwin-backend/issues/413)) ([d2b3460](https://github.com/kubeet-labs/ambitwin-backend/commit/d2b3460a40971de9ff8ca897108a51a1c96c7fa9))
* **dashboard:** let editors choose a building's cards ([#542](https://github.com/kubeet-labs/ambitwin-backend/issues/542)) ([e35402e](https://github.com/kubeet-labs/ambitwin-backend/commit/e35402ea42927c15524d4a6d9c81f07100dfae0a))
* floor plans building creation ([#390](https://github.com/kubeet-labs/ambitwin-backend/issues/390)) ([7166581](https://github.com/kubeet-labs/ambitwin-backend/commit/716658189acfc78975d7e8f6243edc9311b7f0c7))
* frontend restyling + sensors ([#429](https://github.com/kubeet-labs/ambitwin-backend/issues/429)) ([69330ce](https://github.com/kubeet-labs/ambitwin-backend/commit/69330cebc6ed857c5ec570ead7ba217d2c2c0352))
* **frontend:** show live devices on the digital twin ([#496](https://github.com/kubeet-labs/ambitwin-backend/issues/496)) ([84dbe42](https://github.com/kubeet-labs/ambitwin-backend/commit/84dbe4279ce4f0e1a0774d346cdff5a5fe1db7a5))
* **infra:** dev suite infrastructure improvement  ([#420](https://github.com/kubeet-labs/ambitwin-backend/issues/420)) ([428b0e0](https://github.com/kubeet-labs/ambitwin-backend/commit/428b0e0d3acc1d69f4df3c4a54b2221062756a90))
* live WiFi device positions in the dashboard ([#494](https://github.com/kubeet-labs/ambitwin-backend/issues/494)) ([ef0f775](https://github.com/kubeet-labs/ambitwin-backend/commit/ef0f7754cd7951c5df19d9656ed669d2a9ef6918))
* remove building edit feature ([#384](https://github.com/kubeet-labs/ambitwin-backend/issues/384)) ([2433d71](https://github.com/kubeet-labs/ambitwin-backend/commit/2433d7114c9dee8c4b6a21d626bb6abbd729a926))
* router simulator ([#440](https://github.com/kubeet-labs/ambitwin-backend/issues/440)) ([877bfe0](https://github.com/kubeet-labs/ambitwin-backend/commit/877bfe04a6581d29048ab02c812f2ae4fd375e7b))
* **telemetry:** batch ingestion per building tick, signed and validated ([#380](https://github.com/kubeet-labs/ambitwin-backend/issues/380)) ([8aa90fd](https://github.com/kubeet-labs/ambitwin-backend/commit/8aa90fdafda514e7993f614791a1ab8ef2a04d72))
* **telemetry:** one value per reading, min/max limits ([#526](https://github.com/kubeet-labs/ambitwin-backend/issues/526)) ([a0f9dec](https://github.com/kubeet-labs/ambitwin-backend/commit/a0f9dec9331c21be1da090f800e46a59afeacc23))
* wireless device counting ([#402](https://github.com/kubeet-labs/ambitwin-backend/issues/402)) ([235d836](https://github.com/kubeet-labs/ambitwin-backend/commit/235d83648419575129507fe13e4b2e61b76ff92b))


### Bug Fixes

* alert preferences ([#415](https://github.com/kubeet-labs/ambitwin-backend/issues/415)) ([f0bcec9](https://github.com/kubeet-labs/ambitwin-backend/commit/f0bcec9d69079613b63b8f94732bc7626a2e60c1))
* building subscription path ([#364](https://github.com/kubeet-labs/ambitwin-backend/issues/364)) ([6c83e71](https://github.com/kubeet-labs/ambitwin-backend/commit/6c83e715fcd7b38f54de9d701b48f632e5308f79))
* **ci:** re-run contract tests when a shared fixture changes ([#412](https://github.com/kubeet-labs/ambitwin-backend/issues/412)) ([3468681](https://github.com/kubeet-labs/ambitwin-backend/commit/34686816ec9d2a801284ea0e4e3989a9af64fb03))
* commons and project structure ([#383](https://github.com/kubeet-labs/ambitwin-backend/issues/383)) ([05b9fc1](https://github.com/kubeet-labs/ambitwin-backend/commit/05b9fc1ae0e51f0f05438aff17e73756a84ff7fb))
* **dashboard:** check access to building preferences ([#543](https://github.com/kubeet-labs/ambitwin-backend/issues/543)) ([5f1cba1](https://github.com/kubeet-labs/ambitwin-backend/commit/5f1cba1977d56e0536a2c92a1b044b11ff6f5246))
* **frontend:** bump vite past dev server RCE advisory ([#612](https://github.com/kubeet-labs/ambitwin-backend/issues/612)) ([b3d677d](https://github.com/kubeet-labs/ambitwin-backend/commit/b3d677d2b000bda4a1b2fc68b109b07fbee677a8))
* **frontend:** end the session when a call returns 401 ([#514](https://github.com/kubeet-labs/ambitwin-backend/issues/514)) ([d411ca4](https://github.com/kubeet-labs/ambitwin-backend/commit/d411ca42de0d93f120fd4370676642060a331f7d))
* **frontend:** patch ws, dompurify, happy-dom advisories ([#567](https://github.com/kubeet-labs/ambitwin-backend/issues/567)) ([5b90b7f](https://github.com/kubeet-labs/ambitwin-backend/commit/5b90b7f54d71b48179bba7251c32cdbb4bc61a0b))
* **frontend:** update packages with known security issues ([#477](https://github.com/kubeet-labs/ambitwin-backend/issues/477)) ([3993c36](https://github.com/kubeet-labs/ambitwin-backend/commit/3993c363e32c130696c1b1852ad689097eb3c503))
* metrics catalog ([#422](https://github.com/kubeet-labs/ambitwin-backend/issues/422)) ([a5cab7e](https://github.com/kubeet-labs/ambitwin-backend/commit/a5cab7ec455a5919308b1d98b598be5ef1a2e0b5))
* **notification:** never send an alert to every tenant ([#476](https://github.com/kubeet-labs/ambitwin-backend/issues/476)) ([fbfab31](https://github.com/kubeet-labs/ambitwin-backend/commit/fbfab31bcf68858ce8191f8ed9eb1a81a74aaea0))
* sensor to simulator entanglement ([#431](https://github.com/kubeet-labs/ambitwin-backend/issues/431)) ([a59814c](https://github.com/kubeet-labs/ambitwin-backend/commit/a59814c92195d0528259d123909aaf9e47e33209))
* standardize schemas across the repo ([#408](https://github.com/kubeet-labs/ambitwin-backend/issues/408)) ([112a7cf](https://github.com/kubeet-labs/ambitwin-backend/commit/112a7cfbe7710fb300c01e3059ae4f81a5a8fd9f))

## [0.3.0](https://github.com/kubeet-labs/ambitwin-backend/compare/frontend-v0.2.0...frontend-v0.3.0) (2026-12-20)


### Features

* **chat:** pin the REST conversation shapes in a shared fixture ([#413](https://github.com/kubeet-labs/ambitwin-backend/issues/413)) ([d2b3460](https://github.com/kubeet-labs/ambitwin-backend/commit/d2b3460a40971de9ff8ca897108a51a1c96c7fa9))
* **dashboard:** let editors choose a building's cards ([#542](https://github.com/kubeet-labs/ambitwin-backend/issues/542)) ([e35402e](https://github.com/kubeet-labs/ambitwin-backend/commit/e35402ea42927c15524d4a6d9c81f07100dfae0a))
* floor plans building creation ([#390](https://github.com/kubeet-labs/ambitwin-backend/issues/390)) ([7166581](https://github.com/kubeet-labs/ambitwin-backend/commit/716658189acfc78975d7e8f6243edc9311b7f0c7))
* frontend restyling + sensors ([#429](https://github.com/kubeet-labs/ambitwin-backend/issues/429)) ([69330ce](https://github.com/kubeet-labs/ambitwin-backend/commit/69330cebc6ed857c5ec570ead7ba217d2c2c0352))
* **frontend:** show live devices on the digital twin ([#496](https://github.com/kubeet-labs/ambitwin-backend/issues/496)) ([84dbe42](https://github.com/kubeet-labs/ambitwin-backend/commit/84dbe4279ce4f0e1a0774d346cdff5a5fe1db7a5))
* **infra:** dev suite infrastructure improvement  ([#420](https://github.com/kubeet-labs/ambitwin-backend/issues/420)) ([428b0e0](https://github.com/kubeet-labs/ambitwin-backend/commit/428b0e0d3acc1d69f4df3c4a54b2221062756a90))
* live WiFi device positions in the dashboard ([#494](https://github.com/kubeet-labs/ambitwin-backend/issues/494)) ([ef0f775](https://github.com/kubeet-labs/ambitwin-backend/commit/ef0f7754cd7951c5df19d9656ed669d2a9ef6918))
* remove building edit feature ([#384](https://github.com/kubeet-labs/ambitwin-backend/issues/384)) ([2433d71](https://github.com/kubeet-labs/ambitwin-backend/commit/2433d7114c9dee8c4b6a21d626bb6abbd729a926))
* router simulator ([#440](https://github.com/kubeet-labs/ambitwin-backend/issues/440)) ([877bfe0](https://github.com/kubeet-labs/ambitwin-backend/commit/877bfe04a6581d29048ab02c812f2ae4fd375e7b))
* **telemetry:** batch ingestion per building tick, signed and validated ([#380](https://github.com/kubeet-labs/ambitwin-backend/issues/380)) ([8aa90fd](https://github.com/kubeet-labs/ambitwin-backend/commit/8aa90fdafda514e7993f614791a1ab8ef2a04d72))
* **telemetry:** one value per reading, min/max limits ([#526](https://github.com/kubeet-labs/ambitwin-backend/issues/526)) ([a0f9dec](https://github.com/kubeet-labs/ambitwin-backend/commit/a0f9dec9331c21be1da090f800e46a59afeacc23))
* wireless device counting ([#402](https://github.com/kubeet-labs/ambitwin-backend/issues/402)) ([235d836](https://github.com/kubeet-labs/ambitwin-backend/commit/235d83648419575129507fe13e4b2e61b76ff92b))


### Bug Fixes

* alert preferences ([#415](https://github.com/kubeet-labs/ambitwin-backend/issues/415)) ([f0bcec9](https://github.com/kubeet-labs/ambitwin-backend/commit/f0bcec9d69079613b63b8f94732bc7626a2e60c1))
* building subscription path ([#364](https://github.com/kubeet-labs/ambitwin-backend/issues/364)) ([6c83e71](https://github.com/kubeet-labs/ambitwin-backend/commit/6c83e715fcd7b38f54de9d701b48f632e5308f79))
* **ci:** re-run contract tests when a shared fixture changes ([#412](https://github.com/kubeet-labs/ambitwin-backend/issues/412)) ([3468681](https://github.com/kubeet-labs/ambitwin-backend/commit/34686816ec9d2a801284ea0e4e3989a9af64fb03))
* commons and project structure ([#383](https://github.com/kubeet-labs/ambitwin-backend/issues/383)) ([05b9fc1](https://github.com/kubeet-labs/ambitwin-backend/commit/05b9fc1ae0e51f0f05438aff17e73756a84ff7fb))
* **dashboard:** check access to building preferences ([#543](https://github.com/kubeet-labs/ambitwin-backend/issues/543)) ([5f1cba1](https://github.com/kubeet-labs/ambitwin-backend/commit/5f1cba1977d56e0536a2c92a1b044b11ff6f5246))
* **frontend:** bump vite past dev server RCE advisory ([#612](https://github.com/kubeet-labs/ambitwin-backend/issues/612)) ([b3d677d](https://github.com/kubeet-labs/ambitwin-backend/commit/b3d677d2b000bda4a1b2fc68b109b07fbee677a8))
* **frontend:** end the session when a call returns 401 ([#514](https://github.com/kubeet-labs/ambitwin-backend/issues/514)) ([d411ca4](https://github.com/kubeet-labs/ambitwin-backend/commit/d411ca42de0d93f120fd4370676642060a331f7d))
* **frontend:** patch ws, dompurify, happy-dom advisories ([#567](https://github.com/kubeet-labs/ambitwin-backend/issues/567)) ([5b90b7f](https://github.com/kubeet-labs/ambitwin-backend/commit/5b90b7f54d71b48179bba7251c32cdbb4bc61a0b))
* **frontend:** update packages with known security issues ([#477](https://github.com/kubeet-labs/ambitwin-backend/issues/477)) ([3993c36](https://github.com/kubeet-labs/ambitwin-backend/commit/3993c363e32c130696c1b1852ad689097eb3c503))
* metrics catalog ([#422](https://github.com/kubeet-labs/ambitwin-backend/issues/422)) ([a5cab7e](https://github.com/kubeet-labs/ambitwin-backend/commit/a5cab7ec455a5919308b1d98b598be5ef1a2e0b5))
* **notification:** never send an alert to every tenant ([#476](https://github.com/kubeet-labs/ambitwin-backend/issues/476)) ([fbfab31](https://github.com/kubeet-labs/ambitwin-backend/commit/fbfab31bcf68858ce8191f8ed9eb1a81a74aaea0))
* sensor to simulator entanglement ([#431](https://github.com/kubeet-labs/ambitwin-backend/issues/431)) ([a59814c](https://github.com/kubeet-labs/ambitwin-backend/commit/a59814c92195d0528259d123909aaf9e47e33209))
* standardize schemas across the repo ([#408](https://github.com/kubeet-labs/ambitwin-backend/issues/408)) ([112a7cf](https://github.com/kubeet-labs/ambitwin-backend/commit/112a7cfbe7710fb300c01e3059ae4f81a5a8fd9f))

## [0.2.0](https://github.com/kubeet-labs/ambitwin-backend/compare/frontend-v0.1.0...frontend-v0.2.0) (2026-12-19)


### Features

* **chat:** pin the REST conversation shapes in a shared fixture ([#413](https://github.com/kubeet-labs/ambitwin-backend/issues/413)) ([d2b3460](https://github.com/kubeet-labs/ambitwin-backend/commit/d2b3460a40971de9ff8ca897108a51a1c96c7fa9))
* **dashboard:** let editors choose a building's cards ([#542](https://github.com/kubeet-labs/ambitwin-backend/issues/542)) ([e35402e](https://github.com/kubeet-labs/ambitwin-backend/commit/e35402ea42927c15524d4a6d9c81f07100dfae0a))
* floor plans building creation ([#390](https://github.com/kubeet-labs/ambitwin-backend/issues/390)) ([7166581](https://github.com/kubeet-labs/ambitwin-backend/commit/716658189acfc78975d7e8f6243edc9311b7f0c7))
* frontend restyling + sensors ([#429](https://github.com/kubeet-labs/ambitwin-backend/issues/429)) ([69330ce](https://github.com/kubeet-labs/ambitwin-backend/commit/69330cebc6ed857c5ec570ead7ba217d2c2c0352))
* **frontend:** show live devices on the digital twin ([#496](https://github.com/kubeet-labs/ambitwin-backend/issues/496)) ([84dbe42](https://github.com/kubeet-labs/ambitwin-backend/commit/84dbe4279ce4f0e1a0774d346cdff5a5fe1db7a5))
* **infra:** dev suite infrastructure improvement  ([#420](https://github.com/kubeet-labs/ambitwin-backend/issues/420)) ([428b0e0](https://github.com/kubeet-labs/ambitwin-backend/commit/428b0e0d3acc1d69f4df3c4a54b2221062756a90))
* live WiFi device positions in the dashboard ([#494](https://github.com/kubeet-labs/ambitwin-backend/issues/494)) ([ef0f775](https://github.com/kubeet-labs/ambitwin-backend/commit/ef0f7754cd7951c5df19d9656ed669d2a9ef6918))
* remove building edit feature ([#384](https://github.com/kubeet-labs/ambitwin-backend/issues/384)) ([2433d71](https://github.com/kubeet-labs/ambitwin-backend/commit/2433d7114c9dee8c4b6a21d626bb6abbd729a926))
* router simulator ([#440](https://github.com/kubeet-labs/ambitwin-backend/issues/440)) ([877bfe0](https://github.com/kubeet-labs/ambitwin-backend/commit/877bfe04a6581d29048ab02c812f2ae4fd375e7b))
* **telemetry:** batch ingestion per building tick, signed and validated ([#380](https://github.com/kubeet-labs/ambitwin-backend/issues/380)) ([8aa90fd](https://github.com/kubeet-labs/ambitwin-backend/commit/8aa90fdafda514e7993f614791a1ab8ef2a04d72))
* **telemetry:** one value per reading, min/max limits ([#526](https://github.com/kubeet-labs/ambitwin-backend/issues/526)) ([a0f9dec](https://github.com/kubeet-labs/ambitwin-backend/commit/a0f9dec9331c21be1da090f800e46a59afeacc23))
* wireless device counting ([#402](https://github.com/kubeet-labs/ambitwin-backend/issues/402)) ([235d836](https://github.com/kubeet-labs/ambitwin-backend/commit/235d83648419575129507fe13e4b2e61b76ff92b))


### Bug Fixes

* alert preferences ([#415](https://github.com/kubeet-labs/ambitwin-backend/issues/415)) ([f0bcec9](https://github.com/kubeet-labs/ambitwin-backend/commit/f0bcec9d69079613b63b8f94732bc7626a2e60c1))
* building subscription path ([#364](https://github.com/kubeet-labs/ambitwin-backend/issues/364)) ([6c83e71](https://github.com/kubeet-labs/ambitwin-backend/commit/6c83e715fcd7b38f54de9d701b48f632e5308f79))
* **ci:** re-run contract tests when a shared fixture changes ([#412](https://github.com/kubeet-labs/ambitwin-backend/issues/412)) ([3468681](https://github.com/kubeet-labs/ambitwin-backend/commit/34686816ec9d2a801284ea0e4e3989a9af64fb03))
* commons and project structure ([#383](https://github.com/kubeet-labs/ambitwin-backend/issues/383)) ([05b9fc1](https://github.com/kubeet-labs/ambitwin-backend/commit/05b9fc1ae0e51f0f05438aff17e73756a84ff7fb))
* **dashboard:** check access to building preferences ([#543](https://github.com/kubeet-labs/ambitwin-backend/issues/543)) ([5f1cba1](https://github.com/kubeet-labs/ambitwin-backend/commit/5f1cba1977d56e0536a2c92a1b044b11ff6f5246))
* **frontend:** bump vite past dev server RCE advisory ([#612](https://github.com/kubeet-labs/ambitwin-backend/issues/612)) ([b3d677d](https://github.com/kubeet-labs/ambitwin-backend/commit/b3d677d2b000bda4a1b2fc68b109b07fbee677a8))
* **frontend:** end the session when a call returns 401 ([#514](https://github.com/kubeet-labs/ambitwin-backend/issues/514)) ([d411ca4](https://github.com/kubeet-labs/ambitwin-backend/commit/d411ca42de0d93f120fd4370676642060a331f7d))
* **frontend:** patch ws, dompurify, happy-dom advisories ([#567](https://github.com/kubeet-labs/ambitwin-backend/issues/567)) ([5b90b7f](https://github.com/kubeet-labs/ambitwin-backend/commit/5b90b7f54d71b48179bba7251c32cdbb4bc61a0b))
* **frontend:** update packages with known security issues ([#477](https://github.com/kubeet-labs/ambitwin-backend/issues/477)) ([3993c36](https://github.com/kubeet-labs/ambitwin-backend/commit/3993c363e32c130696c1b1852ad689097eb3c503))
* metrics catalog ([#422](https://github.com/kubeet-labs/ambitwin-backend/issues/422)) ([a5cab7e](https://github.com/kubeet-labs/ambitwin-backend/commit/a5cab7ec455a5919308b1d98b598be5ef1a2e0b5))
* **notification:** never send an alert to every tenant ([#476](https://github.com/kubeet-labs/ambitwin-backend/issues/476)) ([fbfab31](https://github.com/kubeet-labs/ambitwin-backend/commit/fbfab31bcf68858ce8191f8ed9eb1a81a74aaea0))
* sensor to simulator entanglement ([#431](https://github.com/kubeet-labs/ambitwin-backend/issues/431)) ([a59814c](https://github.com/kubeet-labs/ambitwin-backend/commit/a59814c92195d0528259d123909aaf9e47e33209))
* standardize schemas across the repo ([#408](https://github.com/kubeet-labs/ambitwin-backend/issues/408)) ([112a7cf](https://github.com/kubeet-labs/ambitwin-backend/commit/112a7cfbe7710fb300c01e3059ae4f81a5a8fd9f))
