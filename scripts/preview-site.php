<?php

// Router for PHP's built-in development server. Use with a loopback bind.
if (PHP_SAPI !== 'cli-server' || !in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
    http_response_code(403);
    exit;
}

$root = realpath(__DIR__ . '/../public_html');
$url = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/');
$parts = explode('/', trim($url, '/'));
foreach ($parts as $part) {
    if (str_starts_with($part, '.') || str_contains($part, '\\') || str_contains($part, "\0")) {
        http_response_code(404);
        exit;
    }
}

if ($parts === [''] || in_array($url, ['/index.html', '/index.htm', '/index.php'], true)) {
    header('Content-Type: text/html; charset=utf-8');
    readfile($root . '/homepage/index.htm');
    return true;
}

if (in_array($parts[0], ['css', 'image', 'js'], true)) {
    $asset = realpath($root . '/homepage/' . implode('/', $parts));
    if (!$asset || !is_file($asset) || !str_starts_with($asset, $root . DIRECTORY_SEPARATOR . 'homepage' . DIRECTORY_SEPARATOR)) {
        http_response_code(404);
        return true;
    }
    $types = ['css' => 'text/css', 'js' => 'text/javascript', 'svg' => 'image/svg+xml',
              'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp'];
    header('Content-Type: ' . ($types[strtolower(pathinfo($asset, PATHINFO_EXTENSION))] ?? 'application/octet-stream'));
    readfile($asset);
    return true;
}

if ($parts[0] === 'homepage') {
    if (count($parts) === 1 || in_array($parts[1], ['index.htm', 'index.html'], true)) {
        header('Location: /', true, 302);
        return true;
    }
    return false;
}

if ($parts[0] !== 'projects') {
    http_response_code(404);
    return true;
}
if (count($parts) === 1 || $parts === ['projects', 'index.html']) {
    return false;
}

$app = $parts[1];
if (!in_array($app, ['fuel', 'search', 'bookmarks', 'lexicon', 'edfed', 'patients', 'patients-legacy',
                    'media', 'twitter', 'diary', 'learning', 'learning-names', 'sca-flashcards', 'gpleaflets'], true)) {
    http_response_code(404);
    exit;
}

if ($app === 'sca-flashcards' && isset($parts[2]) && !in_array($parts[2], ['index.html', 'assets'], true)) {
    http_response_code(404);
    exit;
}

$file = realpath($root . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $parts));
if ($file === false || !str_starts_with($file, $root . DIRECTORY_SEPARATOR)) {
    http_response_code(404);
    exit;
}
if (array_intersect($parts, ['files', 'storage'])) {
    $extension = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    if (!is_file($file) || !in_array($extension, ['jpeg', 'jpg', 'png', 'gif', 'webp', 'bmp', 'pdf', 'mp4', 'webm', 'txt', 'doc', 'docx'], true)) {
        http_response_code(404);
        exit;
    }
    header('X-Content-Type-Options: nosniff');
}

// Several apps use the same session keys for unrelated user records.
session_name('LegacyProject' . str_replace('-', '', $app));
session_set_cookie_params(['path' => '/projects/' . $app . '/', 'httponly' => true, 'samesite' => 'Lax']);

return false;
