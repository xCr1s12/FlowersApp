import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const packageRoot = join(
  process.cwd(),
  "node_modules",
  "react-native-reanimated-skeleton",
);
const sourceExtensions = /\.(?:[cm]?js|tsx?)$/;
const gradientImport =
  /import\s+LinearGradient\s+from\s+(["'])react-native-linear-gradient\1/g;
let foundExpoImport = false;

async function patchPackage(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await patchPackage(path);
      continue;
    }

    if (!entry.isFile() || !sourceExtensions.test(entry.name)) continue;

    const original = await readFile(path, "utf8");
    const patched = original.replace(
      gradientImport,
      "import { LinearGradient } from 'expo-linear-gradient'",
    );
    if (patched !== original) {
      await writeFile(path, patched);
      foundExpoImport = true;
    } else if (/from\s+["']expo-linear-gradient["']/.test(original)) {
      foundExpoImport = true;
    }
  }
}

await patchPackage(packageRoot);
if (!foundExpoImport) {
  throw new Error(
    "No se encontró el import de LinearGradient en react-native-reanimated-skeleton.",
  );
}
