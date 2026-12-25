<?php
// TEST COPY of the card booking page (/meraki-cards/), with the new complete booking panel.
// The live page is not changed. Bookings made here are NOT sent to the sheet or the Hub.
$html = file_get_contents(__DIR__ . '/../meraki-cards/index.html');
$html = str_replace(["fetch('products.json'", "fetch('popular.php'"], ["fetch('/meraki-cards-test/products.php'", "fetch('/meraki-cards/popular.php'"], $html);
$html = str_replace(['Trusted by <strong class="text-[#1a0510]">2,900+</strong> couples', 'Trusted by 2,900+ couples.'], ['<strong class="text-[#1a0510]">7,500+</strong> orders delivered', '7,500+ orders delivered.'], $html);
$head = '<meta name="robots" content="noindex, nofollow">';
$p = stripos($html, '<head>');
if ($p !== false) $html = substr_replace($html, "<head>\n" . $head, $p, 6);
$tag = '';
if (is_file(__DIR__ . '/../meraki-cards/popup-boost.js')) $tag .= '<script src="/meraki-cards/popup-boost.js?v=' . @filemtime(__DIR__ . '/../meraki-cards/popup-boost.js') . '" defer></script>' . "\n";
$tag .= '<script src="/meraki-cards-test/booking-details.js?v=' . @filemtime(__DIR__ . '/booking-details.js') . '" defer></script>';
$pos = strripos($html, '</body>');
$html = ($pos !== false) ? substr_replace($html, $tag . "\n", $pos, 0) : $html . $tag;
header('Content-Type: text/html; charset=UTF-8');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-cache');
echo $html;
