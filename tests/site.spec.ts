import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("home, catálogo, menu, áreas, FAQ e matrícula pelo WhatsApp", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await expect(page.getByRole("heading",{name:"Seu futuro começa com conhecimento!"})).toBeVisible();
  await page.getByText("Como faço minha matrícula?").click();
  await expect(page.getByText("Abra a página de matrícula e fale com a equipe da Rede Educação para receber orientação.")).toBeVisible();
  await page.getByRole("link",{name:"Administração e Gestão"}).first().click();
  await expect(page.getByRole("heading",{name:"Administração e Gestão"})).toBeVisible();
  await expect(page.getByRole("combobox",{name:"Categoria",exact:true})).toHaveValue("administracao-e-gestao");
  await page.getByLabel("Pesquisar cursos").fill("EXCÉL");
  await page.getByRole("button",{name:"Limpar pesquisa"}).click();
  await page.getByLabel("Menu de navegação").click();
  await page.getByLabel("Menu móvel").getByRole("link",{name:"Contato"}).click();
  await expect(page).toHaveURL(/contato/);
  await page.goto("/matricula");
  const enrollment = page.getByRole("link",{name:"Iniciar pelo WhatsApp"});
  await expect(enrollment).toHaveAttribute("href",/^https:\/\/wa\.me\/5598985190410\?text=/);
});
test("SEO, rotas privadas e validação do endpoint", async ({request,baseURL}) => {
  const home = await request.get("/");
  expect(home.status()).toBe(200);
  expect(await home.text()).toContain("Cursos Profissionalizantes");
  expect(await home.text()).not.toMatch(/ouromoderno\.com\.br|private_course_sources/);
  expect((await request.get("/cursos/curso-inexistente")).status()).toBe(404);
  expect((await request.get("/admin/cursos",{maxRedirects:0})).status()).toBe(307);
  expect((await request.get("/admin/exportar")).status()).toBe(403);
  expect((await request.get("/robots.txt")).status()).toBe(200);
  expect((await request.post("/api/leads",{data:{}})).status()).toBe(403);
  expect((await request.post("/api/leads",{headers:{origin:baseURL!},data:{}})).status()).toBe(422);
});
test("rotas públicas, recursos e contatos no build de produção", async ({page, request}) => {
  const failures: string[] = [];
  page.on("pageerror", error => failures.push(error.message));
  page.on("requestfailed", request => {
    if (request.failure()?.errorText !== "net::ERR_ABORTED") failures.push(request.url());
  });
  page.on("response", response => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });
  for (const route of ["/", "/cursos", "/categorias/administracao-e-gestao", "/sobre", "/como-funciona", "/certificados", "/contato", "/matricula", "/politica-de-privacidade", "/termos-de-uso", "/admin"]) {
    expect((await page.goto(route))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, image => {
        image.loading = "eager";
        return image.decode();
      }));
    });
    const links = await page.locator('a[href^="https://wa.me/"]').evaluateAll(anchors => anchors.map(anchor => anchor.getAttribute("href")));
    for (const link of links) expect(link).toMatch(/^https:\/\/wa\.me\/5598985190410\?text=/);
  }
  const icon = await page.locator('link[rel="icon"]').first().getAttribute("href");
  expect(icon).toBeTruthy();
  expect((await request.get(icon!)).headers()["content-type"]).toContain("image/png");
  const cover = await request.get("/_next/image?url=%2Fimages%2Fcurso-introducao-a-informatica-kids.png&w=640&q=75", {
    headers: { Accept: "image/webp" },
  });
  expect(cover.status()).toBe(200);
  expect(cover.headers()["content-type"]).toContain("image/webp");
  expect(failures).toEqual([]);
});
for (const width of [320,375,390,414,768,1024,1366,1440,1920]) {
  test(`layout sem rolagem horizontal em ${width}px`,async ({page},info) => {
    await page.setViewportSize({width,height:900});
    await page.goto("/");
    await expect(page.getByRole("heading",{level:1})).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const route of ["cursos", "matricula"]) {
      await page.goto(`/${route}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (width === 390 || width === 1440) await page.screenshot({path:info.outputPath(`${route}-${width}.png`),fullPage:true});
    }
    if (width === 390 || width === 1440) {
      await page.goto("/");
      const path = info.outputPath(`home-${width}.png`);
      await page.screenshot({path,fullPage:true});
      const results = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
      expect(results.violations).toEqual([]);
    }
  });
}
