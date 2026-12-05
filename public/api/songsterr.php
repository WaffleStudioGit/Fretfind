<?php
/**
 * Songsterr public JSON proxy for static FTP hosting (no Node).
 * Whitelists search + song endpoints only.
 */
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: public, max-age=120");

$endpoint = $_GET["endpoint"] ?? "";
$ua =
  "FretFind/1.0 (+https://github.com/WaffleStudioGit/Fretfind; non-commercial practice client)";

if ($endpoint === "songs") {
  $pattern = (string) ($_GET["pattern"] ?? "");
  $size = (int) ($_GET["size"] ?? 40);
  if ($size < 1) {
    $size = 1;
  }
  if ($size > 40) {
    $size = 40;
  }
  $url =
    "https://www.songsterr.com/api/songs?pattern=" .
    rawurlencode($pattern) .
    "&size=" .
    $size;
} elseif ($endpoint === "song") {
  $id = (string) ($_GET["id"] ?? "");
  if (!preg_match('/^\d+$/', $id)) {
    http_response_code(400);
    echo json_encode(["error" => "bad_id"]);
    exit();
  }
  $url = "https://www.songsterr.com/api/song/" . $id;
} else {
  http_response_code(400);
  echo json_encode(["error" => "bad_endpoint"]);
  exit();
}

if (!function_exists("curl_init")) {
  http_response_code(500);
  echo json_encode(["error" => "curl_missing"]);
  exit();
}

$ch = curl_init($url);
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_FOLLOWLOCATION => true,
  CURLOPT_TIMEOUT => 20,
  CURLOPT_HTTPHEADER => [
    "User-Agent: " . $ua,
    "Accept: application/json",
  ],
]);
$body = curl_exec($ch);
$code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
$err = curl_error($ch);
curl_close($ch);

if ($body === false) {
  http_response_code(502);
  echo json_encode(["error" => "upstream", "detail" => $err]);
  exit();
}

http_response_code($code > 0 ? $code : 502);
echo $body;
