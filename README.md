# Cloudfolio

A scroll-driven portfolio template for cloud engineers. Scrolling takes a server apart, follows traffic through its hardware, then pulls back to a globe. Readers can change the load or simulate a failed server while reading a project.

The included profile and projects are fictional. The demo runs locally without credentials.

## Run the demo

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` to generate a static site in `dist/`. Serve it at the root of a domain. Use `npm run preview` to inspect the production build.

## Supply your own profile

Copy [profile.example.json](profile.example.json) outside the checkout and edit it. The [schema](src/schema.ts) validates the data at build time. Use unique lowercase project IDs. Career links can target a project or the About section. Each optional flow has three steps. Set `resume` to a path such as `/resume.pdf` and place that PDF beside the JSON file.

```sh
CLOUDFOLIO_PROFILE=../content/profile.json npm run build
```

Restart the dev server after editing a profile. Use only publishable content. Rendered data and the selected PDF are public on a deployed site. The template does not copy the entire content directory.

## Build from a private repository

Keep the production workflow in the private repository. In a fresh CI workspace, check out the public engine at a reviewed full commit SHA, then run the following from the private repository root.

```sh
npm ci --prefix engine
CLOUDFOLIO_PROFILE="$PWD/content/profile.json" npm run build --prefix engine
```

Deploy only `engine/dist/`. Keep credentials in the deployment step. The public workflow only builds the example and has read-only repository access. Never grant the public repository a private checkout token.

A Vite application can also consume the source package at a pinned revision. Validate JSON with `profileSchema.parse` from `cloudfolio/schema`, render the default component from `cloudfolio` with a `profile` prop, and import `cloudfolio/client` once after the markup exists. The host owns page metadata, asset paths and deployment.

## How it works

- React produces static HTML. Navigation and project details work without JavaScript.
- The small browser entry adds diagram controls and loads Three.js only when WebGL 2 and motion preferences allow it.
- [The camera](src/world/experience.ts) maps project positions to seven camera poses. Expanding a project recalculates the scroll positions.
- [Adaptive quality](src/world/quality.ts) uses device hints for the first frame. Sustained slow frames reduce resolution, skyline density and cable count. Recovery takes longer to avoid oscillation.
- Hardware geometry is procedural. Globe points are sampled from [Natural Earth public-domain land polygons](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/). Inter and Space Grotesk are served locally through Fontsource.

## Verification

```sh
npm run lint
npm run build
npx playwright install chromium
npm test
```

Playwright checks keyboard navigation, accessibility, responsive layouts, motion preferences, graphics adaptation, invalid profiles and external builds. Set `CHROMIUM_PATH` to use a local Chromium executable.
