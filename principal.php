<?php if ($view === 'inicio'): ?>
    <section class="hero"><div class="wrap hero-grid">
        <div class="hero-copy">
            <p class="eyebrow"><span></span> CURSOS PROFISSIONALIZANTES</p>
            <h1>Seu futuro começa com <strong>conhecimento!</strong></h1>
            <p>Desenvolva novas habilidades, fortaleça seu currículo e prepare-se para novas oportunidades profissionais com os cursos da Rede Educação.</p>
            <p class="hero-note">Estude no seu ritmo.</p>
            <div class="actions">
                <?php botao(caminho('/cursos'), 'Conheça nossos cursos'); ?>
                <?php botao($contato, 'Fale com um consultor', 'outline'); ?>
            </div>
        </div>
        <div class="hero-visual">
            <div class="hero-photo"><img src="<?= e(imagem($ajustes['hero_url']) ?: imagem('/images/hero-rede-educacao.webp')) ?>" alt="Grupo de estudantes da Rede Educação" fetchpriority="high"></div>
            <div class="hero-card"><div><strong>Qualificação profissional</strong><small>Aprendizado no seu ritmo</small></div></div>
        </div>
    </div></section>

    <section class="benefits" aria-label="Benefícios"><div class="wrap benefit-grid">
        <?php foreach ([
            'Aprendizagem' => 'Desenvolva novas habilidades.',
            'Flexibilidade de horários' => 'Organize seus estudos no seu ritmo.',
            'Diversidade de cursos' => 'Explore áreas de formação profissional.',
            'Qualificação profissional' => 'Desenvolva novas competências.',
            'Certificação' => 'Confira as condições de cada curso.',
            'Atendimento ao aluno' => 'Fale com a nossa equipe.',
        ] as $beneficio => $texto): ?>
            <div><strong><?= e($beneficio) ?></strong><p><?= e($texto) ?></p></div>
        <?php endforeach; ?>
    </div></section>

    <section class="wrap section" id="areas">
        <div class="section-heading"><div><p class="eyebrow">ÁREAS DE FORMAÇÃO</p><h2>Explore por área de interesse</h2></div>
            <?php botao(caminho('/cursos'), 'Ver catálogo', 'outline'); ?>
        </div>
        <div class="category-grid">
            <?php foreach ($areas as $item): ?>
                <a class="category" href="<?= e(caminho('/categorias/' . $item['slug'])) ?>"><strong><?= e($item['title']) ?></strong></a>
            <?php endforeach; ?>
        </div>
    </section>
    <section class="soft section"><div class="wrap">
        <p class="eyebrow">CATÁLOGO DE CURSOS</p><h2>Encontre seu próximo curso</h2>
        <?php catalogo($cursos, $areas); ?>
    </div></section>
    <?php $destaques = array_filter($cursos, static fn($item) => !empty($item['is_featured'])); ?>
    <?php if ($destaques): ?>
        <section class="wrap section"><h2>Cursos em destaque</h2><?php cards($destaques); ?></section>
    <?php endif; ?>
    <section class="wrap section"><p class="eyebrow">COMO FUNCIONA</p><h2>Da escolha à conclusão</h2><?php passos($conteudo['steps']); ?></section>
    <section class="soft section"><div class="wrap two-cols">
        <div><h2>Por que estudar na Rede Educação?</h2><p>Encontre formações em diversas áreas e desenvolva novas competências. Organize seus horários e conte com orientação da nossa equipe.</p>
            <?php botao(caminho('/sobre'), 'Conheça a Rede Educação', 'outline'); ?>
        </div>
        <div class="certificate"><h2>Valorize suas conquistas profissionais.</h2><p>As condições de certificação variam de acordo com o curso escolhido.</p>
            <?php botao(caminho('/certificados'), 'Ver certificação', 'light'); ?>
        </div>
    </div></section>
    <section class="wrap section prose"><h2>Sobre a Rede Educação</h2><p><?= nl2br(e($ajustes['institutional_text'])) ?></p><strong>Conectando conhecimento, construindo futuros.</strong></section>
    <?php if ($depoimentos): ?>
        <section class="wrap section"><h2>Depoimentos</h2>
            <?php foreach ($depoimentos as $depoimento): ?>
                <blockquote><p><?= e($depoimento['quote']) ?></p><cite><?= e($depoimento['author']) ?></cite></blockquote>
            <?php endforeach; ?>
        </section>
    <?php endif; ?>
    <section class="soft section"><div class="wrap faq"><h2>Perguntas frequentes</h2>
        <?php $faq = $perguntas ? array_map(static fn($item) => [$item['question'], $item['answer']], $perguntas) : $conteudo['questions']; ?>
        <?php foreach ($faq as [$pergunta, $resposta]): ?>
            <details><summary><?= e($pergunta) ?></summary><p><?= e($resposta) ?></p></details>
        <?php endforeach; ?>
    </div></section>
    <section class="wrap section"><div class="closing"><h2>Invista em você. Transforme seu futuro.</h2>
        <p>Escolha seu próximo curso e dê um novo passo em sua jornada profissional.</p>
        <div class="actions"><?php botao(caminho('/matricula'), 'Quero estudar na Rede Educação'); ?><?php botao($contato, 'Falar pelo WhatsApp', 'light'); ?></div>
    </div></section>
<?php elseif ($view === 'lista'): ?>
    <section class="wrap section">
        <?php
        $listados = $area ? array_filter($cursos, static function ($item) use ($slug) {
            return in_array($slug, array_column($item['categories'] ?? [], 'slug'), true);
        }) : $cursos;
        catalogo($listados, $area ? [$slug => $area] : $areas, $area['slug'] ?? '');
        ?>
    </section>
<?php elseif ($view === 'curso'): ?>
    <div class="wrap section two-cols course-detail">
        <div>
            <div class="detail-media"><img src="<?= e(imagem($curso['image_url'] ?? '') ?: imagem('/images/curso-geral.webp')) ?>" alt=""></div>
            <h2>Sobre o curso</h2>
            <p><?= nl2br(e($curso['full_description'] ?? $curso['short_description'] ?? 'Consulte nossa equipe para saber mais sobre esta formação.')) ?></p>
            <?php foreach ([
                'objectives' => 'Objetivos de aprendizagem',
                'target_audience' => 'Público-alvo',
                'prerequisites' => 'Pré-requisitos',
                'tools' => 'Ferramentas utilizadas',
                'certificate_information' => 'Certificação',
            ] as $campo => $rotulo): ?>
                <?php if (!empty($curso[$campo])): ?><section class="prose"><h3><?= e($rotulo) ?></h3><p><?= nl2br(e($curso[$campo])) ?></p></section><?php endif; ?>
            <?php endforeach; ?>
            <?php if (!empty($curso['modules'])): ?>
                <section class="modules"><h3>Conteúdo programático</h3>
                    <?php foreach ($curso['modules'] as $modulo): ?>
                        <details<?= !empty($modulo['expanded']) ? ' open' : '' ?>><summary><?= e($modulo['title'] ?? '') ?></summary>
                            <?php if (!empty($modulo['description'])): ?><p><?= nl2br(e($modulo['description'])) ?></p><?php endif; ?>
                            <?php foreach ($modulo['lessons'] ?? [] as $aula): ?><p><?= e($aula['title'] ?? '') ?></p><?php endforeach; ?>
                        </details>
                    <?php endforeach; ?>
                </section>
            <?php endif; ?>
        </div>
        <aside class="panel"><h2>Informações do curso</h2>
            <?php if (!empty($curso['categories'])): ?><p><?= e(implode(' · ', array_column($curso['categories'], 'title'))) ?></p><?php endif; ?>
            <?php if (!empty($curso['duration_minutes'])): ?><p>Carga horária de <?= e(duracao($curso['duration_minutes'])) ?></p><?php endif; ?>
            <?php if (!empty($curso['lesson_count'])): ?><p><?= e($curso['lesson_count']) ?> aulas</p><?php endif; ?>
            <?php if (!empty($curso['language'])): ?><p>Idioma <?= e($curso['language']) ?></p><?php endif; ?>
            <?php if (!empty($curso['version'])): ?><p>Versão <?= e($curso['version']) ?></p><?php endif; ?>
            <?php if (isset($curso['minimum_age'])): ?><p>Idade mínima de <?= e($curso['minimum_age']) ?> anos</p><?php endif; ?>
            <?php if (!empty($curso['requires_guardian'])): ?><p>A matrícula exige atendimento com o responsável.</p><?php endif; ?>
            <?php if (preco($curso) !== null): ?><p><strong>R$ <?= number_format(preco($curso) / 100, 2, ',', '.') ?></strong></p><?php endif; ?>
            <div class="actions"><?php botao(caminho('/matricula?curso=' . rawurlencode($curso['slug'])), 'Quero me matricular'); ?></div>
        </aside>
    </div>
<?php elseif ($view === 'matricula'): ?>
    <?php
    $checkout = urlHttps($ajustes['checkout_url']);
    $pagamentos = array_map('trim', explode(',', $ajustes['payment_methods']));
    $ofereceCheckout = $checkout && in_array('Checkout externo', $pagamentos, true) && empty($curso['requires_guardian']);
    ?>
    <section class="wrap section prose">
        <h2><?= e($curso['title'] ?? 'Converse com a Rede Educação') ?></h2>
        <p>Fale com a nossa equipe para confirmar a oferta, os valores e as condições de matrícula.</p>
        <?php if (!empty($curso['requires_guardian'])): ?><p>A matrícula exige atendimento com o responsável.</p><?php endif; ?>
        <div class="actions">
            <?php botao(whatsapp($config, $curso['title'] ?? ''), 'Falar pelo WhatsApp'); ?>
            <?php if ($ofereceCheckout) botao($checkout, 'Acessar pagamento', 'outline'); ?>
            <?php botao(caminho('/cursos'), 'Ver cursos', 'outline'); ?>
        </div>
    </section>
<?php elseif ($view === 'institucional'): ?>
    <article class="wrap section prose">
        <?php switch ($pagina):
            case 'sobre': ?>
                <p><?= nl2br(e($ajustes['institutional_text'])) ?></p><p>São Luís, Maranhão · Atendimento nacional</p>
                <strong>Conectando conhecimento, construindo futuros.</strong>
                <?php break;
            case 'como-funciona':
                passos($conteudo['steps']);
                botao(caminho('/cursos'), 'Conheça os cursos');
                break;
            case 'certificados': ?>
                <h2>Valorize suas conquistas profissionais.</h2>
                <p>As regras de certificação dependem da formação. Consulte as condições e requisitos na página do curso ou com a equipe da Rede Educação.</p>
                <?php botao(caminho('/cursos'), 'Consultar cursos');
                break;
            case 'contato': ?>
                <h2>Fale com a nossa equipe</h2><p>WhatsApp <?= e($config['whatsapp_display']) ?></p>
                <?php botao($contato, 'Falar pelo WhatsApp');
                break;
            case 'politica-de-privacidade':
            case 'termos-de-uso': ?>
                <p><?= nl2br(e($ajustes[$pagina === 'termos-de-uso' ? 'terms_text' : 'privacy_text'])) ?></p>
                <?php botao($contato, 'Fale com a Rede Educação', 'outline');
                break;
        endswitch; ?>
    </article>
<?php else: ?>
    <section class="wrap section prose"><p>Confira o catálogo ou volte à página inicial.</p>
        <?php botao(caminho('/'), 'Voltar ao início'); ?>
    </section>
<?php endif; ?>
