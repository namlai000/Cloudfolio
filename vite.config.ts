import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { defineConfig } from "vite";
import App from "./src/App.tsx";
import { profileSchema } from "./src/schema.ts";

export default defineConfig(() => {
  const file = resolve(
    process.env.CLOUDFOLIO_PROFILE ?? "profile.example.json",
  );
  const profile = profileSchema.parse(JSON.parse(readFileSync(file, "utf8")));
  const pdf =
    profile.resume &&
    readFileSync(join(dirname(file), profile.resume.slice(1)));
  return {
    publicDir: false,
    plugins: [
      {
        name: "cloudfolio-static",
        configureServer(server) {
          if (pdf && profile.resume)
            server.middlewares.use(profile.resume, (_req, res) => {
              res.setHeader("Content-Type", "application/pdf");
              res.end(pdf);
            });
        },
        generateBundle() {
          if (pdf && profile.resume)
            this.emitFile({
              type: "asset",
              fileName: profile.resume.slice(1),
              source: pdf,
            });
        },
        transformIndexHtml(html) {
          const head =
            renderToStaticMarkup(
              createElement("title", null, profile.name + " — " + profile.role),
            ) +
            renderToStaticMarkup(
              createElement("meta", {
                name: "description",
                content: profile.intro,
              }),
            );
          return html
            .replace("<!--portfolio-->", () =>
              renderToStaticMarkup(createElement(App, { profile })),
            )
            .replace("<!--head-->", () => head);
        },
      },
    ],
  };
});
