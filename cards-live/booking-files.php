<?php
// Uploads for the booking panel: caricature photos and written content (image, PDF or Word).
// Returns the saved files' links. Files are kept in meraki-cards/uploads/ (scripts can't run there).
header('Content-Type: application/json; charset=UTF-8');
header('X-Robots-Tag: noindex');
const MAX_FILES = 8;
const MAX_BYTES = 15 * 1024 * 1024;
function out($code, $data) { http_response_code($code); echo json_encode($data); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, ['ok' => false, 'error' => 'POST only']);
if (!empty($_POST['website'])) out(200, ['ok' => true, 'files' => []]); // honeypot

$base = __DIR__ . '/uploads';
if (!is_dir($base)) mkdir($base, 0755, true);
if (!is_file("$base/.htaccess")) file_put_contents("$base/.htaccess", "Options -Indexes -ExecCGI\n<FilesMatch \"\\.(php|phtml|php[0-9]?|pl|py|cgi|sh)$\">\n  Require all denied\n</FilesMatch>\n");
$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) mkdir($dataDir, 0755, true);
if (!is_file("$dataDir/.htaccess")) file_put_contents("$dataDir/.htaccess", "Require all denied\n");

// 30 uploads per hour per visitor
$rlFile = "$dataDir/ratelimit.json"; $now = time();
$rl = is_file($rlFile) ? (json_decode(@file_get_contents($rlFile), true) ?: []) : [];
foreach ($rl as $k => $t) { $rl[$k] = array_values(array_filter((array)$t, fn($x) => $x > $now - 3600)); if (!$rl[$k]) unset($rl[$k]); }
$key = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'x');
if (count($rl[$key] ?? []) >= 30) out(429, ['ok' => false, 'error' => 'Too many uploads. Please send the files on WhatsApp.']);

$kind = preg_replace('/[^a-z]/', '', (string)($_POST['kind'] ?? 'file')) ?: 'file';
$allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/heic' => 'heic', 'image/heif' => 'heif',
  'application/pdf' => 'pdf', 'application/msword' => 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx', 'application/zip' => 'docx'];
if (empty($_FILES['files']) || !is_array($_FILES['files']['name'])) out(400, ['ok' => false, 'error' => 'No files.']);
$folderRel = 'uploads/' . date('Ym') . '-' . bin2hex(random_bytes(6));
$folder = __DIR__ . '/' . $folderRel;
if (!mkdir($folder, 0755, true)) out(500, ['ok' => false, 'error' => 'Could not save files.']);
$finfo = new finfo(FILEINFO_MIME_TYPE);
$urls = [];
foreach ($_FILES['files']['name'] as $i => $n) {
  if (count($urls) >= MAX_FILES) break;
  if (($_FILES['files']['error'][$i] ?? 1) !== UPLOAD_ERR_OK) continue;
  $tmp = $_FILES['files']['tmp_name'][$i]; $size = $_FILES['files']['size'][$i];
  if ($size <= 0 || $size > MAX_BYTES) continue;
  $mime = $finfo->file($tmp);
  if (!isset($allowed[$mime])) continue;
  $ext = $allowed[$mime];
  if ($mime === 'application/zip' && strtolower(pathinfo($n, PATHINFO_EXTENSION)) !== 'docx') continue;
  $fn = $kind . '-' . (count($urls) + 1) . '-' . bin2hex(random_bytes(3)) . '.' . $ext;
  if (move_uploaded_file($tmp, "$folder/$fn")) { @chmod("$folder/$fn", 0644); $urls[] = 'https://themerakievent.in/meraki-cards/' . $folderRel . '/' . $fn; }
}
$rl[$key][] = $now; @file_put_contents($rlFile, json_encode($rl));
if (!$urls) { @rmdir($folder); out(400, ['ok' => false, 'error' => 'Those files could not be used. Please use photos, PDF or Word files under 15 MB.']); }
out(200, ['ok' => true, 'files' => $urls]);
