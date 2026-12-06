import { existsSync } from "node:fs";
import { join } from "node:path";
const heroPath = "/images/hero-rede-educacao.webp";
export const localHero = existsSync(join(process.cwd(), "public", heroPath)) ? heroPath : "";
const logoFiles = ["/brand/logo.png", "/brand/logo.webp"];
export const localLogo = logoFiles.find((path) => existsSync(join(process.cwd(), "public", path))) ?? "";
