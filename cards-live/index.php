<?php
// Serves the card booking page (index.html, unchanged) and adds the
// "Share your own customised design" script, the popup improvements and
// (25 Dec 2026) the complete booking panel with the new top section (booking-details.js).
// To undo only the new booking panel: delete booking-details.js (or restore index.php.bak-20261225).
// To undo everything: delete meraki-cards/.htaccess (the page then serves index.html directly).
$html = file_get_contents(__DIR__ . '/index.html');
$html = str_replace(['Trusted by <strong class="text-[#1a0510]">2,900+</strong> couples', 'Trusted by 2,900+ couples.'], ['<strong class="text-[#1a0510]">7,500+</strong> orders delivered', '7,500+ orders delivered.'], $html);
$tag = '<script src="/meraki-cards/custom-design.js?v=' . @filemtime(__DIR__ . '/custom-design.js') . '" defer></script>';
if (is_file(__DIR__ . '/popup-boost.js')) {
    $tag .= "\n" . '<script src="/meraki-cards/popup-boost.js?v=' . @filemtime(__DIR__ . '/popup-boost.js') . '" defer></script>';
}
if (is_file(__DIR__ . '/booking-details.js')) {
    $tag .= "\n" . '<script src="/meraki-cards/booking-details.js?v=' . @filemtime(__DIR__ . '/booking-details.js') . '" defer></script>';
}
$pos = strripos($html, '</body>');
$html = ($pos !== false) ? substr_replace($html, $tag . "\n", $pos, 0) : $html . $tag;
header('Content-Type: text/html; charset=UTF-8');
echo $html;
