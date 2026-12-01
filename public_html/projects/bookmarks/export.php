<?php
require_once __DIR__ . '/../_shared/database.php';
$db = project_database('bookmarks')->pdo();

// Fetch bookmarks with their categories
$query = $db->query("
    SELECT bookmarks.title, bookmarks.url, bookmarks.notes, categories.name AS category
    FROM bookmarks
    JOIN categories ON bookmarks.category_id = categories.id
    ORDER BY categories.name, bookmarks.title
");

$bookmarks = $query->fetchAll(PDO::FETCH_ASSOC);

header('Content-Type: application/json; charset=utf-8');
header('Content-Disposition: attachment; filename="bookmarks.json"');
echo json_encode(["bookmarks" => $bookmarks], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
?>
