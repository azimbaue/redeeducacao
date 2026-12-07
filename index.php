<?php

require __DIR__ . '/funcoes.php';
$config = require __DIR__ . '/config.php';
$conteudo = require __DIR__ . '/conteudo.php';
$institucionais = [
    'sobre' => 'Sobre a Rede Educação',
    'como-funciona' => 'Como funciona',
    'certificados' => 'Certificados',
    'contato' => 'Contato',
    'politica-de-privacidade' => 'Política de privacidade',
    'termos-de-uso' => 'Termos de uso',
];
$navegacao = ['' => 'Início', 'cursos' => 'Cursos', 'sobre' => 'Sobre nós'] + array_slice($institucionais, 1, 3);

$rota = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$base = caminho('/');
$rota = is_string($rota) && str_starts_with($rota, $base) ? trim(substr($rota, strlen($base)), '/') : '';
if ($rota === 'index.php') {
    $rota = '';
}
$partes = explode('/', $rota, 3);
$pagina = $partes[0];
$slug = $partes[1] ?? '';
$site = rtrim(urlHttps($config['site_url']), '/');

if ($rota === 'robots.txt') {
    header('Content-Type: text/plain; charset=UTF-8');
    echo "User-agent: *\nAllow: /\n";
    if ($site) {
        echo "Sitemap: {$site}/sitemap.xml\n";
    }
    exit;
}

$cursos = indexarPorSlug(supabase($config, 'rpc/public_catalog', []) ?? require __DIR__ . '/catalogo.php');
$areas = indexarPorSlug(supabase($config, 'categories?select=slug,title&active=eq.true&order=display_order') ?? $conteudo['categories']);
if ($rota === 'sitemap.xml') {
    if (!$site) {
        http_response_code(404);
        exit;
    }
    header('Content-Type: application/xml; charset=UTF-8');
    $urls = ['', 'cursos', 'matricula', ...array_keys($institucionais)];
    foreach (array_keys($cursos) as $cursoSlug) {
        $urls[] = 'cursos/' . $cursoSlug;
    }
    foreach (array_keys($areas) as $areaSlug) {
        $urls[] = 'categorias/' . $areaSlug;
    }
    echo '<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    foreach ($urls as $url) {
        echo '<url><loc>', e($site . '/' . $url), '</loc></url>';
    }
    echo '</urlset>';
    exit;
}

$ajustes = [
    'logo_url' => '/brand/logo.png',
    'hero_url' => '/images/hero-rede-educacao.webp',
    'institutional_text' => $conteudo['about'],
    'privacy_text' => 'A Rede Educação atende pelo WhatsApp. Você pode usar esse canal para solicitar informações sobre o tratamento de dados pessoais, correção ou exclusão.',
    'terms_text' => 'O site apresenta informações sobre a Rede Educação. Antes de se matricular, confirme com a equipe a oferta, o preço e as condições aplicáveis ao curso escolhido.',
    'seo_title' => 'Rede Educação | Cursos Profissionalizantes',
    'seo_description' => 'Conheça os cursos profissionalizantes da Rede Educação e desenvolva novas habilidades.',
    'checkout_url' => '',
    'payment_methods' => '',
];
foreach (supabase($config, 'site_settings?select=key,value') ?? [] as $row) {
    $key = $row['key'] ?? '';
    $value = $row['value'] ?? '';
    if (is_string($value) && trim($value) !== '') {
        if (array_key_exists($key, $ajustes)) {
            $ajustes[$key] = $value;
        } elseif (in_array($key, ['whatsapp', 'whatsapp_display', 'facebook_url'], true)) {
            $config[$key] = $value;
        }
    }
}

$curso = null;
$area = null;
$titulo = $institucionais[$pagina] ?? '';
$descricao = $ajustes['seo_description'];
$view = 'institucional';
if ($rota === '') {
    $view = 'inicio';
    $titulo = $ajustes['seo_title'];
    $depoimentos = supabase($config, 'testimonials?select=author,quote&published=eq.true&order=display_order') ?? [];
    $perguntas = supabase($config, 'faqs?select=question,answer&published=eq.true&order=display_order') ?? [];
} elseif ($rota === 'cursos') {
    $view = 'lista';
    $titulo = 'Cursos profissionalizantes';
} elseif (count($partes) === 2 && $pagina === 'cursos' && isset($cursos[$slug])) {
    $view = 'curso';
    $curso = $cursos[$slug];
    $titulo = $curso['title'];
    $descricao = $curso['seo_description'] ?? $curso['short_description'] ?? $descricao;
} elseif (count($partes) === 2 && $pagina === 'categorias' && isset($areas[$slug])) {
    $view = 'lista';
    $area = $areas[$slug];
    $titulo = $area['title'];
} elseif ($rota === 'matricula') {
    $view = 'matricula';
    $titulo = 'Quero me matricular';
    $selecionado = $_GET['curso'] ?? '';
    $curso = is_string($selecionado) ? ($cursos[$selecionado] ?? null) : null;
} elseif (!isset($institucionais[$rota])) {
    http_response_code(404);
    $view = 'nao-encontrada';
    $titulo = 'Página não encontrada';
}

$portal = urlHttps($config['portal_url']);
$facebook = urlHttps($config['facebook_url']);
$marca = imagem($ajustes['logo_url']) ?: imagem('/brand/logo.png');
$contato = whatsapp($config);
$canonical = $site && $view !== 'nao-encontrada' ? $site . '/' . $rota : '';
header('Content-Type: text/html; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
require __DIR__ . '/paginas.php';
