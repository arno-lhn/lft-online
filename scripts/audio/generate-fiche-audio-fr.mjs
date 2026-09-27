import fs from "node:fs/promises";
import path from "node:path";

import {
  generateFicheAudio,
  loadLocalEnvironment,
  resolveGenerationContext,
} from "./generate-fiche-audio.mjs";

const baseDirectory = process.cwd();
const corpusDirectory = path.join(baseDirectory, "src", "content", "fiches");

async function collectTargets() {
  const ficheIds = (await fs.readdir(corpusDirectory, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const targets = [];

  for (const ficheId of ficheIds) {
    const ficheDirectory = path.join(corpusDirectory, ficheId);
    const meta = JSON.parse(await fs.readFile(path.join(ficheDirectory, "meta.json"), "utf8"));
    const entries = meta.multiService
      ? meta.services.map((serviceId) => ({ ficheId, serviceId }))
      : [{ ficheId }];

    for (const target of entries) {
      const context = await resolveGenerationContext({ ...target, locale: "fr", baseDirectory });
      try {
        await fs.access(context.scriptPath);
      } catch {
        continue;
      }
      targets.push({ ...target, ...context });
    }
  }

  return targets;
}

loadLocalEnvironment(baseDirectory);
const targets = await collectTargets();
let present = 0;
let generated = 0;
let failed = 0;

for (const target of targets) {
  const label = target.serviceId ? `${target.ficheId} / ${target.serviceId}` : target.ficheId;
  try {
    await fs.access(target.outputPath);
    present++;
    console.log(`IGNORÉ — déjà présent : ${label}`);
    continue;
  } catch {
    // La cible est manquante et doit être produite.
  }

  console.log(`GÉNÉRATION — ${label}`);
  try {
    await generateFicheAudio({ ficheId: target.ficheId, locale: "fr", serviceId: target.serviceId, baseDirectory });
    generated++;
    console.log(`SUCCÈS — ${label}`);
  } catch (error) {
    failed++;
    console.error(`ÉCHEC — ${label} : ${error instanceof Error ? error.message : "erreur inconnue"}`);
  }
}

console.log(`RÉCAPITULATIF FR — total: ${targets.length}, présents: ${present}, générés: ${generated}, échoués: ${failed}`);
if (failed > 0) process.exitCode = 1;
