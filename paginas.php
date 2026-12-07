<?php

function menu(array $links, string $rota, string $label): void
{
    ?>
    <nav aria-label="<?= e($label) ?>">
        <?php foreach ($links as $url => $texto): ?>
            <a href="<?= e(caminho($url)) ?>"<?= $rota === $url ? ' aria-current="page"' : '' ?>><?= e($texto) ?></a>
        <?php endforeach; ?>
    </nav>
    <?php
}

function passos(array $steps): void
{
    ?>
    <ol class="steps">
        <?php foreach ($steps as $index => $step): ?>
            <li><span><?= $index + 1 ?></span><?= e($step) ?></li>
        <?php endforeach; ?>
    </ol>
    <?php
}

function cards(array $cursos): void
{
    ?>
    <div class="course-grid">
        <?php foreach ($cursos as $item):
            $href = caminho('/cursos/' . $item['slug']);
            $categorias = indexarPorSlug($item['categories'] ?? []);
            $nomes = array_column($categorias, 'title');
            $capa = imagem($item['image_url'] ?? '') ?: imagem('/images/curso-geral.webp');
            $minutos = $item['duration_minutes'] ?? 0;
            $preco = preco($item);
            ?>
            <article class="course-card" data-course data-search="<?= e(implode(' ', [$item['title'], $item['short_description'] ?? '', ...$nomes])) ?>"
                data-areas="<?= e(implode(' ', array_keys($categorias))) ?>" data-minutos="<?= e($minutos) ?>"
                data-versao="<?= e($item['version'] ?? '') ?>" data-preco="<?= e($preco ?? '') ?>">
                <div class="course-art"><img src="<?= e($capa) ?>" alt="" loading="lazy"></div>
                <div class="course-body">
                    <span class="course-category"><?= e($nomes[0] ?? 'Qualificação profissional') ?></span>
                    <h3><a href="<?= e($href) ?>"><?= e($item['title']) ?></a></h3>
                    <?php if (!empty($item['short_description'])): ?><p><?= e($item['short_description']) ?></p><?php endif; ?>
                    <div class="course-meta">
                        <?php if ($minutos): ?><span><?= e(duracao($minutos)) ?></span><?php endif; ?>
                        <?php if (!empty($item['lesson_count'])): ?><span><?= e($item['lesson_count']) ?> aulas</span><?php endif; ?>
                    </div>
                    <?php if ($preco !== null): ?><strong>R$ <?= number_format($preco / 100, 2, ',', '.') ?></strong><?php endif; ?>
                    <div class="course-actions">
                        <?php botao($href, 'Saiba mais', 'outline'); ?>
                        <?php botao(caminho('/matricula?curso=' . rawurlencode($item['slug'])), 'Tenho interesse'); ?>
                    </div>
                </div>
            </article>
        <?php endforeach; ?>
    </div>
    <?php
}

function catalogo(array $cursos, array $areas, string $atual = ''): void
{
    $versoes = array_unique(array_filter(array_column($cursos, 'version')));
    sort($versoes);
    ?>
    <div data-catalogo>
        <?php if ($cursos): ?>
            <form class="search-panel" data-filtros hidden>
                <div class="search-row">
                    <label class="search-input"><span class="sr-only">Pesquisar cursos</span>
                        <input type="search" name="busca" placeholder="Pesquisar por nome ou área de interesse">
                    </label>
                    <button class="button button-primary" type="submit">Buscar</button>
                    <button class="button button-outline" type="reset">Limpar filtros</button>
                </div>
                <div class="filters">
                    <label>Categoria<select name="area">
                        <option value="">Todas as categorias</option>
                        <?php foreach ($areas as $area): ?>
                            <option value="<?= e($area['slug']) ?>"<?= $atual === $area['slug'] ? ' selected' : '' ?>><?= e($area['title']) ?></option>
                        <?php endforeach; ?>
                    </select></label>
                    <label>Carga horária<select name="horas"><option value="">Qualquer duração</option><option value="curta">Até 20 h</option><option value="longa">Acima de 20 h</option></select></label>
                    <?php if ($versoes): ?>
                        <label>Versão<select name="versao"><option value="">Todas</option>
                            <?php foreach ($versoes as $versao): ?><option><?= e($versao) ?></option><?php endforeach; ?>
                        </select></label>
                    <?php endif; ?>
                    <?php if (array_filter($cursos, static fn($item) => preco($item) !== null)): ?>
                        <label>Preço<select name="preco"><option value="">Qualquer preço</option><option value="baixo">Até R$ 100</option><option value="alto">Acima de R$ 100</option></select></label>
                    <?php endif; ?>
                    <label>Ordenação<select name="ordem"><option value="">Relevância</option><option value="nome">Nome de A a Z</option><option value="duracao">Menor duração</option></select></label>
                </div>
            </form>
            <p class="results" aria-live="polite" hidden></p>
            <?php cards($cursos); ?>
            <p class="empty" data-sem-resultados hidden>Nenhum curso corresponde à busca.</p>
            <button class="button button-outline load-more" type="button" hidden>Carregar mais cursos</button>
        <?php else: ?>
            <div class="empty"><h3>Consulte as turmas disponíveis</h3><?php botao(caminho('/contato'), 'Fale com a Rede Educação', 'outline'); ?></div>
        <?php endif; ?>
    </div>
    <?php
}
?>
<!doctype html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= e($view === 'inicio' ? $titulo : $titulo . ' | Rede Educação') ?></title>
    <meta name="description" content="<?= e($descricao) ?>">
    <?php if ($canonical): ?><link rel="canonical" href="<?= e($canonical) ?>"><?php endif; ?>
    <link rel="icon" href="<?= e(caminho('/assets/icone.png')) ?>">
    <link rel="stylesheet" href="<?= e(caminho('/assets/site.css')) ?>">
    <script src="<?= e(caminho('/assets/site.js')) ?>" defer></script>
</head>
<body>
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
<header>
    <div class="topbar"><div class="wrap top-row">
        <span>Cursos profissionalizantes</span>
        <div><a href="<?= e($contato) ?>"><?= e($config['whatsapp_display']) ?></a>
            <a class="top-support" href="<?= e(caminho('/contato')) ?>">Atendimento</a>
            <?php if ($facebook): ?><a href="<?= e($facebook) ?>">Facebook</a><?php endif; ?>
            <?php if ($portal): ?><a class="top-alunos" href="<?= e($portal) ?>">Área de Alunos</a><?php endif; ?>
        </div>
    </div></div>
    <div class="wrap main-nav">
        <a href="<?= e(caminho('/')) ?>" class="brand"><img src="<?= e($marca) ?>" alt="Rede Educação, início" width="132" height="85"></a>
        <div class="desktop-nav"><?php menu($navegacao, $rota, 'Menu principal'); ?></div>
        <a class="button button-primary enroll-nav" href="<?= e(caminho('/matricula')) ?>">Quero me matricular</a>
        <details class="mobile-menu"><summary aria-label="Menu de navegação">☰</summary><div>
            <?php menu($navegacao, $rota, 'Menu móvel'); ?>
            <?php botao(caminho('/matricula'), 'Quero me matricular'); ?>
        </div></details>
    </div>
</header>
<main id="conteudo" tabindex="-1">
    <?php if ($view !== 'inicio'): ?>
        <section class="subhero"><div class="wrap">
            <nav class="breadcrumb" aria-label="Caminho da página">
                <a href="<?= e(caminho('/')) ?>">Início</a>
                <?php if ($view === 'curso' || $area): ?><span aria-hidden="true">/</span><a href="<?= e(caminho('/cursos')) ?>">Cursos</a><?php endif; ?>
                <span aria-current="page"> / <?= e($titulo) ?></span>
            </nav>
            <h1><?= e($titulo) ?></h1>
            <?php if ($view === 'curso' && !empty($curso['short_description'])): ?><p><?= e($curso['short_description']) ?></p><?php endif; ?>
        </div></section>
    <?php endif; ?>
    <?php require __DIR__ . '/principal.php'; ?>
</main>
<footer>
    <div class="wrap footer-grid">
        <div><a href="<?= e(caminho('/')) ?>" class="brand"><img src="<?= e($marca) ?>" alt="Rede Educação" width="132" height="85" loading="lazy"></a>
            <p>Conectando conhecimento, construindo futuros.</p><p>São Luís, Maranhão · Atendimento nacional</p></div>
        <div><h2>Rede Educação</h2>
            <a href="<?= e(caminho('/sobre')) ?>">Sobre nós</a><a href="<?= e(caminho('/como-funciona')) ?>">Como funciona</a>
            <a href="<?= e(caminho('/certificados')) ?>">Certificados</a>
            <?php if ($portal): ?><a href="<?= e($portal) ?>">Área de Alunos</a><?php endif; ?>
        </div>
        <div><h2>Áreas de formação</h2>
            <?php foreach (array_slice($areas, 0, 4) as $item): ?>
                <a href="<?= e(caminho('/categorias/' . $item['slug'])) ?>"><?= e($item['title']) ?></a>
            <?php endforeach; ?>
            <a href="<?= e(caminho('/cursos')) ?>">Ver todos os cursos</a>
        </div>
        <div><h2>Atendimento</h2><a href="<?= e($contato) ?>"><?= e($config['whatsapp_display']) ?></a>
            <?php if ($facebook): ?><a href="<?= e($facebook) ?>">Facebook</a><?php endif; ?>
            <a href="<?= e(caminho('/contato')) ?>">Contato</a>
        </div>
    </div>
    <div class="wrap footer-bottom"><span>© <?= date('Y') ?> Rede Educação</span>
        <a href="<?= e(caminho('/politica-de-privacidade')) ?>">Política de privacidade</a>
        <a href="<?= e(caminho('/termos-de-uso')) ?>">Termos de uso</a>
    </div>
</footer>
<aside class="oferta-fixa" aria-label="Oferta de cursos">
    <div class="wrap oferta-conteudo">
        <p>Cursos a partir de <strong>R$ 49,99</strong> <span>valor total</span></p>
        <a class="button oferta-whatsapp" href="<?= e($contato) ?>">Chame no WhatsApp</a>
    </div>
</aside>
</body>
</html>
