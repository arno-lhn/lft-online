import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import {
  elevenLabsOutputFormat,
  elevenLabsProfiles,
} from "./config.mjs";

export function loadLocalEnvironment(baseDirectory = process.cwd()) {
  const envPath = path.join(baseDirectory, ".env.local");

  if (typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(envPath);
    } catch (error) {
      if (error?.code !== "ENOENT") {
        throw error;
      }
    }
  }
}

function fail(message) {
  console.error(`Erreur : ${message}`);
  process.exitCode = 1;
}

async function readFicheMeta(metaPath, ficheId) {
  let meta;

  try {
    meta = JSON.parse(await fs.readFile(metaPath, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") {
      throw new Error(`fiche introuvable : ${ficheId}`);
    }

    if (error instanceof SyntaxError) {
      throw new Error(`JSON invalide : ${metaPath}`);
    }

    throw error;
  }

  if (typeof meta.multiService !== "boolean") {
    throw new Error(`champ "multiService" invalide : ${metaPath}`);
  }

  return meta;
}

export async function resolveGenerationContext({
  ficheId,
  locale,
  serviceId,
  baseDirectory = process.cwd(),
}) {
  const ficheDirectory = path.resolve(
    baseDirectory,
    "src",
    "content",
    "fiches",
    ficheId,
  );
  const metaPath = path.join(ficheDirectory, "meta.json");
  const meta = await readFicheMeta(metaPath, ficheId);

  let contentDirectory;
  let outputFilename;

  if (meta.multiService) {
    if (!serviceId) {
      throw new Error(`la fiche multi-service ${ficheId} exige un service`);
    }

    if (!Array.isArray(meta.services) || !meta.services.includes(serviceId)) {
      throw new Error(
        `service introuvable ou non déclaré pour ${ficheId} : ${serviceId}`,
      );
    }

    contentDirectory = path.join(ficheDirectory, "services", serviceId);
    outputFilename = `${ficheId}-${serviceId}.mp3`;
  } else {
    if (serviceId) {
      throw new Error(`la fiche simple ${ficheId} n’accepte pas de service`);
    }

    contentDirectory = ficheDirectory;
    outputFilename = `${ficheId}.mp3`;
  }

  const outputDirectory = path.resolve(
    baseDirectory,
    "public",
    "audio",
    "fiches",
    locale,
  );

  return {
    scriptPath: path.join(contentDirectory, "audio", `${locale}.txt`),
    contentPath: path.join(contentDirectory, `${locale}.json`),
    outputDirectory,
    outputPath: path.join(outputDirectory, outputFilename),
    publicAudioPath: `/audio/fiches/${locale}/${outputFilename}`,
  };
}

async function readAudioScript(scriptPath) {
  let text;

  try {
    text = await fs.readFile(scriptPath, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") {
      throw new Error(`script audio introuvable : ${scriptPath}`);
    }

    throw error;
  }

  if (text.trim() === "") {
    throw new Error(`script audio vide : ${scriptPath}`);
  }

  return text;
}

async function readFicheContent(contentPath) {
  let content;

  try {
    content = JSON.parse(await fs.readFile(contentPath, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") {
      throw new Error(`contenu de fiche introuvable : ${contentPath}`);
    }

    if (error instanceof SyntaxError) {
      throw new Error(`JSON invalide : ${contentPath}`);
    }

    throw error;
  }

  if (!content.audio || typeof content.audio !== "object" || Array.isArray(content.audio)) {
    throw new Error(`champ "audio" invalide : ${contentPath}`);
  }

  return content;
}

async function requestSpeech({ apiKey, text, profile }) {
  const endpoint = new URL(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(profile.voiceId)}`,
  );
  endpoint.searchParams.set("output_format", elevenLabsOutputFormat);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Accept: "audio/mpeg",
      "Content-Type": "application/json",
      "xi-api-key": apiKey,
    },
    body: JSON.stringify({
      text,
      model_id: profile.modelId,
      voice_settings: profile.voiceSettings,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `ElevenLabs a répondu avec le statut ${response.status} ${response.statusText}`,
    );
  }

  const audio = Buffer.from(await response.arrayBuffer());

  if (audio.length === 0) {
    throw new Error("ElevenLabs a renvoyé un fichier audio vide");
  }

  return audio;
}

export async function generateFicheAudio({ ficheId, locale, serviceId, baseDirectory = process.cwd() }) {
  const {
    scriptPath,
    contentPath,
    outputDirectory,
    outputPath,
    publicAudioPath,
  } = await resolveGenerationContext({ ficheId, locale, serviceId, baseDirectory });
  const text = await readAudioScript(scriptPath);
  const content = await readFicheContent(contentPath);
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (typeof apiKey !== "string" || apiKey.trim() === "") {
    throw new Error("variable d’environnement ELEVENLABS_API_KEY absente ou vide");
  }

  const profile = elevenLabsProfiles[locale];
  if (!profile) {
    throw new Error(`aucune voix ElevenLabs configurée pour la langue ${locale}`);
  }

  const audio = await requestSpeech({ apiKey, text, profile });
  await fs.mkdir(outputDirectory, { recursive: true });
  await fs.writeFile(outputPath, audio);
  content.audio.resume = publicAudioPath;
  await fs.writeFile(contentPath, `${JSON.stringify(content, null, 2)}\n`, "utf8");
  return { outputPath, contentPath, publicAudioPath };
}

async function main() {
  const [ficheId, locale, serviceId] = process.argv.slice(2);

  if (!ficheId) {
    fail(
      "indique l’identifiant de la fiche. " +
      "Exemple : node scripts/audio/generate-fiche-audio.mjs fiche-001 fr",
    );
    return;
  }

  if (!locale) {
    fail(
      "indique la langue. " +
      "Exemple : node scripts/audio/generate-fiche-audio.mjs fiche-001 fr",
    );
    return;
  }

  try {
    const targetLabel = serviceId ? `${ficheId} / ${serviceId}` : ficheId;
    console.log(`Génération ElevenLabs : ${targetLabel} (${locale})`);
    const result = await generateFicheAudio({ ficheId, locale, serviceId });
    console.log(`MP3 enregistré : ${result.outputPath}`);
    console.log(`Référence mise à jour : ${result.contentPath}`);
  } catch (error) {
    fail(error instanceof Error ? error.message : "échec inattendu");
  }
}

const entryUrl = process.argv[1]
  ? pathToFileURL(path.resolve(process.argv[1])).href
  : null;

if (import.meta.url === entryUrl) {
  loadLocalEnvironment();
  await main();
}
