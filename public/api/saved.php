<?php
require __DIR__ . "/bootstrap.php";

ff_json_headers();
ff_start_session();

$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$pdo = ff_require_db();
$userId = ff_require_user();

if ($method === "GET") {
  $stmt = $pdo->prepare(
    "SELECT song_id, title, artist, source, tab_type, created_at
     FROM saved_tabs
     WHERE user_id = ?
     ORDER BY created_at DESC",
  );
  $stmt->execute([$userId]);
  $rows = [];
  foreach ($stmt->fetchAll() as $row) {
    $rows[] = [
      "songId" => $row["song_id"],
      "title" => $row["title"],
      "artist" => $row["artist"],
      "source" => $row["source"],
      "tabType" => $row["tab_type"],
      "createdAt" => date("c", strtotime($row["created_at"])),
    ];
  }
  ff_json_out(["ok" => true, "results" => $rows]);
}

if ($method === "POST") {
  $body = ff_read_json_body();
  // Bulk migrate: { tabs: [...] }
  if (isset($body["tabs"]) && is_array($body["tabs"])) {
    $inserted = 0;
    $stmt = $pdo->prepare(
      "INSERT INTO saved_tabs (user_id, song_id, title, artist, source, tab_type)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         artist = VALUES(artist),
         source = VALUES(source),
         tab_type = VALUES(tab_type)",
    );
    foreach ($body["tabs"] as $tab) {
      if (!is_array($tab)) {
        continue;
      }
      $songId = trim((string) ($tab["songId"] ?? ""));
      $title = trim((string) ($tab["title"] ?? ""));
      $artist = trim((string) ($tab["artist"] ?? ""));
      $source = trim((string) ($tab["source"] ?? "songsterr"));
      $tabType = trim((string) ($tab["tabType"] ?? "guitar"));
      if ($songId === "" || $title === "") {
        continue;
      }
      $stmt->execute([
        $userId,
        substr($songId, 0, 64),
        substr($title, 0, 255),
        substr($artist !== "" ? $artist : "Unknown", 0, 255),
        substr($source !== "" ? $source : "songsterr", 0, 32),
        substr($tabType !== "" ? $tabType : "guitar", 0, 32),
      ]);
      $inserted++;
    }
    ff_json_out(["ok" => true, "migrated" => $inserted]);
  }

  $songId = trim((string) ($body["songId"] ?? ""));
  $title = trim((string) ($body["title"] ?? ""));
  $artist = trim((string) ($body["artist"] ?? ""));
  $source = trim((string) ($body["source"] ?? "songsterr"));
  $tabType = trim((string) ($body["tabType"] ?? "guitar"));
  if ($songId === "" || $title === "") {
    ff_json_out(["ok" => false, "error" => "missing_fields"], 400);
  }

  $stmt = $pdo->prepare(
    "INSERT INTO saved_tabs (user_id, song_id, title, artist, source, tab_type)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       title = VALUES(title),
       artist = VALUES(artist),
       source = VALUES(source),
       tab_type = VALUES(tab_type)",
  );
  $stmt->execute([
    $userId,
    substr($songId, 0, 64),
    substr($title, 0, 255),
    substr($artist !== "" ? $artist : "Unknown", 0, 255),
    substr($source !== "" ? $source : "songsterr", 0, 32),
    substr($tabType !== "" ? $tabType : "guitar", 0, 32),
  ]);

  ff_json_out([
    "ok" => true,
    "tab" => [
      "songId" => $songId,
      "title" => $title,
      "artist" => $artist,
      "source" => $source,
      "tabType" => $tabType,
      "createdAt" => date("c"),
    ],
  ], 201);
}

if ($method === "DELETE") {
  $songId = trim((string) ($_GET["songId"] ?? ""));
  if ($songId === "") {
    $body = ff_read_json_body();
    $songId = trim((string) ($body["songId"] ?? ""));
  }
  if ($songId === "") {
    ff_json_out(["ok" => false, "error" => "missing_songId"], 400);
  }
  $stmt = $pdo->prepare(
    "DELETE FROM saved_tabs WHERE user_id = ? AND song_id = ?",
  );
  $stmt->execute([$userId, $songId]);
  ff_json_out(["ok" => true, "removed" => $stmt->rowCount() > 0]);
}

ff_json_out(["ok" => false, "error" => "method_not_allowed"], 405);
