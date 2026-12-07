<?php

function e($value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function caminho(string $path): string
{
    $base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/index.php')), '/.');
    return $base . '/' . ltrim($path, '/');
}

function urlHttps($value): string
{
    if (!is_string($value) || !filter_var($value, FILTER_VALIDATE_URL)) {
        return '';
    }
    $parts = parse_url($value);
    return strtolower($parts['scheme'] ?? '') === 'https' && !isset($parts['user']) ? $value : '';
}

function imagem($value): string
{
    if (is_string($value) && preg_match('~^/(?:images|brand)/[a-z0-9._-]+$~iD', $value)) {
        return caminho('/assets' . $value);
    }
    return urlHttps($value);
}

function whatsapp(array $config, ?array $curso = null): string
{
    $texto = 'Olá! Vim pelo site da Rede Educação e gostaria de conhecer os cursos profissionalizantes disponíveis, valores e condições de matrícula.';
    if ($curso !== null) {
        $detalhes = [
            'Curso' => $curso['title'],
            'Referência' => $curso['slug'],
            'Versão' => $curso['version'] ?? '',
            'Carga horária' => duracao($curso['duration_minutes'] ?? 0),
        ];
        $site = urlHttps($config['site_url']);
        if ($site !== '') {
            $detalhes['Página do curso'] = rtrim($site, '/') . '/cursos/' . $curso['slug'];
        }
        $linhas = ['Olá, equipe Rede Educação! Quero me matricular neste curso:', ''];
        foreach ($detalhes as $rotulo => $valor) {
            if ($valor !== '') {
                $linhas[] = "{$rotulo}: {$valor}";
            }
        }
        $texto = implode("\n", $linhas);
    }
    return 'https://wa.me/' . preg_replace('/\D/', '', $config['whatsapp']) . '?text=' . rawurlencode($texto);
}

function botao(string $url, string $texto, string $tipo = 'primary'): void
{
    echo '<a class="button button-', e($tipo), '" href="', e($url), '">', e($texto), '</a>';
}

function supabase(array $config, string $endpoint, ?array $payload = null): ?array
{
    $url = urlHttps($config['supabase_url']);
    $key = trim($config['supabase_anon_key']);
    if ($url === '' || $key === '' || preg_match('/[\r\n]/', $key)) {
        return null;
    }
    $headers = "Accept: application/json\r\napikey: {$key}\r\n";
    if (str_starts_with($key, 'eyJ')) {
        $headers .= "Authorization: Bearer {$key}\r\n";
    }
    $request = ['header' => $headers, 'timeout' => 4, 'follow_location' => 0];
    if ($payload !== null) {
        $request['method'] = 'POST';
        $request['header'] .= "Content-Type: application/json\r\n";
        $request['content'] = json_encode((object) $payload);
    }
    $data = @file_get_contents(rtrim($url, '/') . '/rest/v1/' . $endpoint, false, stream_context_create(['http' => $request]));
    $decoded = $data === false ? null : json_decode($data, true);
    return is_array($decoded) && array_is_list($decoded) ? $decoded : null;
}

function indexarPorSlug(array $items): array
{
    $indexed = [];
    foreach ($items as $item) {
        if (!is_array($item) || !is_string($item['title'] ?? null) || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $item['slug'] ?? '')) {
            continue;
        }
        $indexed[$item['slug']] = $item;
    }
    return $indexed;
}

function duracao(int $minutos): string
{
    $horas = intdiv($minutos, 60);
    $resto = $minutos % 60;
    return trim(($horas ? "{$horas} h" : '') . ($resto ? " {$resto} min" : ''));
}

function preco(array $curso): ?int
{
    return $curso['promotional_price_cents'] ?? $curso['price_cents'] ?? null;
}
