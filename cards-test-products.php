<?php
// Test copy only: serves the live card list with picture paths that also work from /meraki-cards-test/.
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-cache');
$j = file_get_contents(__DIR__ . '/../meraki-cards/products.json');
echo str_replace('"uploads/', '"/meraki-cards/uploads/', $j);
