import { z } from "zod";

const text = z.string().trim().min(1);
const reserved = new Set([
  "main",
  "home",
  "work",
  "skills",
  "expertise",
  "contact",
  "about",
  "root",
  "bus",
  "lattice",
]);
const id = z
  .string()
  .regex(/^[a-z][a-z0-9-]*$/)
  .refine((value) => !reserved.has(value), "Reserved section ID");
const location = z.strictObject({
  label: text,
  longitude: z.number().min(-180).max(180),
  latitude: z.number().min(-90).max(90),
});
const project = z.strictObject({
  id,
  name: text,
  dates: text,
  role: text,
  summary: text,
  detail: text,
  decision: text.optional(),
  flow: z.array(text).length(3).optional(),
  comparison: text.optional(),
  simulation: text.optional(),
});

export const profileSchema = z
  .strictObject({
    name: text,
    mark: text.max(3),
    role: text,
    intro: text,
    availability: text,
    about: text,
    contact: text,
    email: z.email(),
    links: z.array(
      z.strictObject({ label: text, url: z.url({ protocol: /^https$/ }) }),
    ),
    resume: z
      .string()
      .regex(/^\/[a-zA-Z0-9_-]+\.pdf$/)
      .optional(),
    route: z.tuple([location, location]).optional(),
    projects: z.array(project).min(1),
    career: z
      .array(
        z.strictObject({
          dates: text,
          description: text,
          anchor: text.optional(),
          label: text.optional(),
        }),
      )
      .min(1),
    skills: z
      .array(z.strictObject({ title: text, skills: z.array(text).min(1) }))
      .min(1),
    education: z.strictObject({ degree: text, school: text }).optional(),
    certificates: z
      .array(z.strictObject({ title: text, detail: text }))
      .optional(),
    languages: z.array(z.strictObject({ name: text, level: text })).optional(),
  })
  .superRefine(({ projects, career }, ctx) => {
    const ids = new Set(projects.map((p) => p.id));
    if (ids.size !== projects.length)
      ctx.addIssue({
        code: "custom",
        message: "Duplicate project ID",
        path: ["projects"],
      });
    career.forEach(({ anchor, label }, i) => {
      if (
        !!anchor !== !!label ||
        (anchor && anchor !== "about" && !ids.has(anchor))
      )
        ctx.addIssue({
          code: "custom",
          message: "Expected a label and existing project or about anchor",
          path: ["career", i],
        });
    });
  });
export type Profile = z.infer<typeof profileSchema>;
