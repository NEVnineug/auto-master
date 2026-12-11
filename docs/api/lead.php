<?php
/**
 * Auto Master — lead endpoint.
 * Receives JSON from the site forms and delivers it by e-mail and (optionally) Telegram.
 * Configure in api/config.php (not committed), see config.example.php.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function out(bool $ok, int $code = 200, string $err = ''): void {
    http_response_code($code);
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $err], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(false, 405, 'method');

$cfg = [
    'mail_to'   => 'info@auto-master.in.ua',
    'mail_from' => 'no-reply@auto-master.in.ua',
    'tg_token'  => '',
    'tg_chats'  => ['slus' => '', 'kuz' => '', 'default' => ''],
];
if (is_file(__DIR__ . '/config.php')) {
    $cfg = array_replace_recursive($cfg, (array) require __DIR__ . '/config.php');
}

$raw = file_get_contents('php://input') ?: '';
if (strlen($raw) > 10000) out(false, 413, 'too_large');
$d = json_decode($raw, true);
if (!is_array($d)) $d = $_POST;

$clean = static fn($v, int $max = 300): string => mb_substr(trim(strip_tags((string) ($v ?? ''))), 0, $max);
$phone = preg_replace('/\D+/', '', (string) ($d['phone'] ?? ''));
if (!preg_match('/^380\d{9}$/', $phone)) out(false, 422, 'phone');

// basic flood protection: 1 request / 20 s per IP
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$lock = sys_get_temp_dir() . '/am_lead_' . md5($ip);
if (is_file($lock) && time() - (int) filemtime($lock) < 20) out(false, 429, 'rate');
@touch($lock);

$shopNames = ['slus' => 'Слюсарний цех', 'kuz' => 'Кузовний цех'];
$shop = isset($shopNames[$d['shop'] ?? '']) ? $d['shop'] : 'default';
$fields = [
    'Телефон'  => '+' . $phone,
    'Ім’я'     => $clean($d['name'] ?? '', 60),
    'Цех'      => $shopNames[$shop] ?? '—',
    'Послуга'  => $clean(($d['service_detail'] ?? '') ?: ($d['service'] ?? ''), 200),
    'Коментар' => $clean($d['comment'] ?? '', 600),
    'Джерело'  => $clean($d['source'] ?? '', 80),
    'Сторінка' => $clean($d['page'] ?? '', 200),
];
foreach (['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'] as $k) {
    if (!empty($d[$k])) $fields[$k] = $clean($d[$k], 120);
}
$lines = [];
foreach ($fields as $k => $v) if ($v !== '') $lines[] = "$k: $v";
$text = "Нова заявка з сайту auto-master.in.ua\n\n" . implode("\n", $lines) . "\n\n" . date('d.m.Y H:i');

$sent = false;
if ($cfg['mail_to']) {
    $subject = '=?UTF-8?B?' . base64_encode('Заявка: ' . ($fields['Послуга'] ?: $fields['Цех']) . ' — ' . $fields['Телефон']) . '?=';
    $headers = "From: Auto Master <{$cfg['mail_from']}>\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit";
    $sent = @mail($cfg['mail_to'], $subject, $text, $headers) || $sent;
}
$chat = $cfg['tg_chats'][$shop] ?: $cfg['tg_chats']['default'];
if ($cfg['tg_token'] && $chat) {
    $ctx = stream_context_create(['http' => ['method' => 'POST', 'timeout' => 6, 'header' => "Content-Type: application/json\r\n",
        'content' => json_encode(['chat_id' => $chat, 'text' => $text], JSON_UNESCAPED_UNICODE)]]);
    $r = @file_get_contents("https://api.telegram.org/bot{$cfg['tg_token']}/sendMessage", false, $ctx);
    $sent = ($r !== false && str_contains($r, '"ok":true')) || $sent;
}
// keep a local backup log so no lead is lost even if mail fails
@file_put_contents(__DIR__ . '/../../am-leads.log', json_encode($fields, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);

$sent ? out(true) : out(false, 502, 'delivery');
