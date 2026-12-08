import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

const RUTA_PRODUCCION = path.join(process.env.USERPROFILE, "Documents", "amasleep_production");
const RUTA_DIST = path.join(__dirname, "..", "dist");
const RAMA = "main";

async function deploy(commitMessage) {
  try {
    if (!fs.existsSync(RUTA_DIST)) {
      throw new Error(`No existe "dist" (${RUTA_DIST}). Ejecuta "npm run build" primero.`);
    }
    if (!fs.existsSync(RUTA_PRODUCCION)) {
      throw new Error(`No existe el repo local de producción (${RUTA_PRODUCCION}). Clónalo primero.`);
    }

    // --- FUNCIONES AUXILIARES ---
    const clearDirectory = (dir) => {
      fs.readdirSync(dir).forEach((file) => {
        if (file === ".git" || file === "CNAME") return; // preservar git y dominio
        const targetPath = path.join(dir, file);
        if (fs.lstatSync(targetPath).isDirectory()) {
          clearDirectory(targetPath);
          fs.rmdirSync(targetPath);
        } else {
          fs.unlinkSync(targetPath);
        }
      });
    };

    const copyRecursive = (src, dest) => {
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
      }
      fs.readdirSync(src).forEach((file) => {
        const srcPath = path.join(src, file);
        const destPath = path.join(dest, file);
        if (fs.statSync(srcPath).isDirectory()) {
          copyRecursive(srcPath, destPath);
        } else {
          fs.copyFileSync(srcPath, destPath);
        }
      });
    };

    console.log("🧹 Limpiando carpeta destino...");
    clearDirectory(RUTA_PRODUCCION);

    console.log("📦 Copiando archivos desde dist...");
    copyRecursive(RUTA_DIST, RUTA_PRODUCCION);

    // --- HACER COMMIT Y PUSH ---
    const commitText =
      typeof commitMessage === "string" && commitMessage.trim()
        ? commitMessage
        : "Deploy automático";

    const run = (cmd) =>
      new Promise((resolve, reject) => {
        exec(cmd, { cwd: RUTA_PRODUCCION }, (error, stdout, stderr) => {
          if (stdout && stdout.trim()) console.log(stdout.trim());
          if (error) {
            console.error(`❌ Error ejecutando: ${cmd}`);
            if (stderr && stderr.trim()) console.error(stderr.trim());
            reject(error);
          } else {
            resolve(stdout);
          }
        });
      });

    await run("git add -A");

    const status = (await run("git status --porcelain")).trim();
    if (!status) {
      console.log("ℹ️  Sin cambios en dist; nada que desplegar.");
      return;
    }

    await run(`git commit -m "${commitText}"`);
    await run(`git push -u origin ${RAMA}`);

    console.log("🚀 Deploy completado correctamente.");
  } catch (err) {
    console.error("❌ Error durante el deploy:", err.message || err);
    process.exitCode = 1;
  }
}

deploy(process.argv[2]);
