<?php
// The Meraki Event: English -> Assamese names for the card booking form (TEST COPY).
// Rough draft only: the team checks every name. Uses the Gemini key saved in Meraki Hub Settings
// (stored outside public_html in meraki-private/meraki-hub-ai.json). Names only, rate limited.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
function out($d, $c = 200) { http_response_code($c); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(['ok' => false], 405);

$dir = dirname(__DIR__, 2) . '/meraki-private';
$cfg = is_file($dir . '/meraki-hub-ai.json') ? json_decode((string)file_get_contents($dir . '/meraki-hub-ai.json'), true) : [];
if (empty($cfg['key'])) out(['ok' => false, 'error' => 'not set up'], 503);

// At most 30 lookups an hour from one address
$rf = $dir . '/assamese-rate.json';
$rate = is_file($rf) ? (json_decode((string)file_get_contents($rf), true) ?: []) : [];
$ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'meraki-as');
$now = time();
foreach ($rate as $k => $l) { $rate[$k] = array_values(array_filter((array)$l, fn($t) => $t > $now - 3600)); if (!$rate[$k]) unset($rate[$k]); }
if (count($rate[$ip] ?? []) >= 30) out(['ok' => false, 'error' => 'busy'], 429);
$rate[$ip][] = $now; @file_put_contents($rf, json_encode($rate), LOCK_EX); @chmod($rf, 0600);

$in = json_decode((string)file_get_contents('php://input'), true);
$names = is_array($in['names'] ?? null) ? $in['names'] : [];
$clean = [];
foreach ($names as $k => $v) {
  if (count($clean) >= 6) break;
  $k = preg_replace('/[^a-z0-9_-]/', '', (string)$k); $v = trim((string)$v);
  if ($k === '' || $v === '' || mb_strlen($v) > 80) continue;
  if (!preg_match("/^[\\p{Latin}\\s.&,'()\\-]+$/u", $v)) continue; // English letters and simple punctuation only
  $clean[$k] = $v;
}
if (!$clean) out(['ok' => true, 'names' => (object)[]]);

$prompt = "Transliterate these Indian names from English into Assamese script for a wedding card. Rules:\n" .
  "- Assamese script only: use ৰ (never Bengali র) and ৱ for w/v sounds.\n" .
  "- Honorifics: Mr./Shri -> শ্ৰী, Mrs. -> শ্ৰীমতী, Miss -> শ্ৰীমতী, Dr. -> ডঃ, Late -> প্ৰয়াত, & / and -> আৰু.\n" .
  "- Keep common Assamese surnames in their usual spelling (Borah/Bora -> বৰা, Baruah/Barua -> বৰুৱা, Das -> দাস, Gogoi -> গগৈ, Saikia -> শইকীয়া, Hazarika -> হাজৰিকা, Kalita -> কলিতা, Sarma/Sharma -> শৰ্মা, Deka -> ডেকা, Phukan -> ফুকন, Bhuyan -> ভূঞা, Choudhury -> চৌধুৰী).\n" .
  "- Transliterate only. Do not translate, add words or explain.\n" .
  "Return only a JSON object with the same keys and the Assamese text as values.\n" .
  json_encode($clean, JSON_UNESCAPED_UNICODE);
$body = ['contents' => [['role' => 'user', 'parts' => [['text' => $prompt]]]],
  'generationConfig' => ['temperature' => 0.1, 'responseMimeType' => 'application/json', 'maxOutputTokens' => 600]];
$model = preg_match('/^[a-z0-9][a-z0-9.\-]{2,60}$/', (string)($cfg['model'] ?? '')) ? $cfg['model'] : 'gemini-flash-lite-latest';
$ch = curl_init('https://generativelanguage.googleapis.com/v1beta/models/' . rawurlencode($model) . ':generateContent');
curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20,
  CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'x-goog-api-key: ' . $cfg['key']],
  CURLOPT_POSTFIELDS => json_encode($body, JSON_UNESCAPED_UNICODE)]);
$res = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
if ($code !== 200 || !$res) out(['ok' => false, 'error' => 'unavailable'], 502);
$data = json_decode($res, true);
$text = (string)($data['candidates'][0]['content']['parts'][0]['text'] ?? '');
$text = trim(preg_replace('/^```(json)?|```$/m', '', $text));
$got = json_decode($text, true);
if (!is_array($got)) out(['ok' => false, 'error' => 'unreadable'], 502);
$result = [];
foreach ($clean as $k => $v) {
  $a = trim((string)($got[$k] ?? ''));
  $a = str_replace('র', 'ৰ', $a); // Assamese ৰ, never Bengali র
  if ($a !== '' && mb_strlen($a) <= 160 && preg_match('/^[\x{0980}-\x{09FF}\s.,&()\-]+$/u', $a)) $result[$k] = $a;
}
out(['ok' => true, 'names' => (object)$result]);
