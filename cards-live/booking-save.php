<?php
// Keeps a private copy of every card booking's full details (names, parents, dates, venue, regards, notes, file links).
// Saved to meraki-cards/data/bookings/, which the public can't open. The sheet and the Hub get the booking separately.
header('Content-Type: application/json; charset=UTF-8');
header('X-Robots-Tag: noindex');
function out($code, $data) { http_response_code($code); echo json_encode($data); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, ['ok' => false]);
$raw = file_get_contents('php://input', false, null, 0, 64000);
$j = json_decode($raw ?: '', true);
if (!is_array($j)) out(400, ['ok' => false]);
$id = strtoupper(preg_replace('/[^A-Za-z0-9-]/', '', (string)($j['orderId'] ?? '')));
if (!preg_match('/^ORD-\d{6}$/', $id)) out(400, ['ok' => false]);
$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) mkdir($dataDir, 0755, true);
if (!is_file("$dataDir/.htaccess")) file_put_contents("$dataDir/.htaccess", "Require all denied\n");
$dir = "$dataDir/bookings";
if (!is_dir($dir)) mkdir($dir, 0755, true);
// 40 saves per hour per visitor
$rlFile = "$dataDir/ratelimit-save.json"; $now = time();
$rl = is_file($rlFile) ? (json_decode(@file_get_contents($rlFile), true) ?: []) : [];
foreach ($rl as $k => $t) { $rl[$k] = array_values(array_filter((array)$t, fn($x) => $x > $now - 3600)); if (!$rl[$k]) unset($rl[$k]); }
$key = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'x');
if (count($rl[$key] ?? []) >= 40) out(429, ['ok' => false]);
$rl[$key][] = $now; @file_put_contents($rlFile, json_encode($rl), LOCK_EX);
$clean = function ($a) use (&$clean) {
  if (!is_array($a)) return mb_substr((string)$a, 0, 1000);
  $o = []; $n = 0;
  foreach ($a as $k => $v) { if (++$n > 60) break; $o[mb_substr((string)$k, 0, 60)] = $clean($v); }
  return $o;
};
$rec = ['orderId' => $id, 'savedAt' => date('c'), 'booking' => $clean($j['booking'] ?? []), 'details' => $clean($j['details'] ?? [])];
$file = "$dir/$id.json";
if (is_file($file)) $file = "$dir/$id-" . date('His') . '.json';
file_put_contents($file, json_encode($rec, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
out(200, ['ok' => true]);
