# Alfred Scribe

AI meeting notes from Alfred Automations Hub. A meeting is recorded (system audio plus the microphone) and transcribed live with OpenAI. This app turns the transcript into notes with a template you pick, and keeps them in private and team folders. Notes are private by default, can be shared with the workspace, or published with a revocable link. Audio is never stored.

It is an early alpha.

Alfred Scribe is a fork of [OpenScribe](https://github.com/every-app/open-scribe) by Every App, Inc., used under the [MIT License](LICENSE). The upstream copyright notice in `LICENSE` is unchanged.

Contact: [alfredautomationhub.me@proton.me](mailto:alfredautomationhub.me@proton.me)

## Install

You need a gateway on your Cloudflare account (the Every App Gateway this app was built for: [everyapp.com/docs/gateway](https://everyapp.com/docs/gateway)) and an OpenAI API key.

```sh
npm install -g everyapp
everyapp setup            # once, if you have no Gateway yet
everyapp install <this repository>
everyapp configure scribe # asks for what Alfred Scribe needs
```

The app id stays `scribe` (see `web/everyapp.config.ts`), so gateway hostnames and `everyapp://scribe` links are unchanged.

- `OPENAI_API_KEY`: transcribes the meeting and writes the notes.
- `AI_PROXY_EXTRA_ROUTES=/v1/realtime/client_secrets`: lets the Mac app transcribe live. Without it, the Mac app sends 30-second chunks instead.
- Google Calendar is optional (the Gateway's `google-workspace` client, `calendar.readonly`): it is what the meeting reminders read.

Meetings are recorded by the Mac app this project was built with ([every-app/every-app](https://github.com/every-app/every-app/tree/main/apps/desktop) `apps/desktop`). It signs in to your gateway and calls this app's `/api/v1`.

## What's here

- `web/`: the Alfred Scribe web app (app id `scribe`; it was `talk`, see `previousIds` in `web/everyapp.config.ts`): upcoming meetings, folders, notes, templates, the shared pages, and the `/api/v1` the Mac app calls. [web/README.md](web/README.md) has the details.
- `packages/ui`: the component library and theme `web/` uses. The package name stays `@talk/ui`.
- [docs/SPEC.md](docs/SPEC.md): the architecture, data model, API, folders, templates, reminders, sign-in, sharing and permissions. It describes the upstream OpenScribe design; names there are the original ones.
- [TODO.md](TODO.md): the working notes: decisions made and questions still open.

## Run it locally

From `web/`:

```sh
pnpm install
pnpm dev          # http://scribe.localhost:8787 (the URL follows the app id), signed in as a test user
pnpm test
```

## License

[MIT](LICENSE). Upstream copyright (c) 2026 Every App, Inc. See [NOTICE](NOTICE).
