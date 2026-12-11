<?php
/**
 * Portal API Bridge for SLiMS 9 Bulian <-> React Frontend
 */
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

define('INDEX_AUTH', '1');
require_once __DIR__ . '/../sysconfig.inc.php';

$action = $_GET['action'] ?? 'stats';

function jsonResponse($data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    global $dbs;

    switch ($action) {
        case 'stats':
            $biblioCount = (int)($dbs->query('SELECT COUNT(*) FROM biblio')->fetch_row()[0] ?? 0);
            $itemCount = (int)($dbs->query('SELECT COUNT(*) FROM item')->fetch_row()[0] ?? 0);
            $memberCount = (int)($dbs->query('SELECT COUNT(*) FROM member')->fetch_row()[0] ?? 0);
            $visitorToday = (int)($dbs->query('SELECT COUNT(*) FROM visitor_count WHERE DATE(checkin_date) = CURDATE()')->fetch_row()[0] ?? 0);
            jsonResponse([
                'biblio_count' => $biblioCount,
                'item_count' => $itemCount,
                'member_count' => $memberCount,
                'visitor_today' => $visitorToday,
            ]);
            break;

        case 'books':
            $q = trim($_GET['q'] ?? '');
            $page = max(1, (int)($_GET['page'] ?? 1));
            $limit = min(50, max(1, (int)($_GET['limit'] ?? 20)));
            $offset = ($page - 1) * $limit;

            $where = '';
            $params = [];
            $types = '';
            if ($q !== '') {
                $where = 'WHERE b.title LIKE ? OR b.isbn_issn LIKE ?';
                $like = '%' . $q . '%';
                $params = [$like, $like];
                $types = 'ss';
            }

            $sql = "SELECT b.biblio_id, b.title, b.isbn_issn, b.publish_year, b.image, b.notes,
                           p.publisher_name,
                           (SELECT COUNT(*) FROM item i WHERE i.biblio_id = b.biblio_id) AS total_items
                    FROM biblio b
                    LEFT JOIN mst_publisher p ON b.publisher_id = p.publisher_id
                    $where
                    ORDER BY b.last_update DESC
                    LIMIT ? OFFSET ?";

            $stmt = $dbs->prepare($sql);
            if ($q !== '') {
                $types .= 'ii';
                $params[] = $limit;
                $params[] = $offset;
                $stmt->bind_param($types, ...$params);
            } else {
                $stmt->bind_param('ii', $limit, $offset);
            }
            $stmt->execute();
            $result = $stmt->get_result();
            $books = [];
            while ($row = $result->fetch_assoc()) {
                $books[] = $row;
            }
            jsonResponse(['data' => $books, 'page' => $page, 'limit' => $limit]);
            break;

        case 'book':
            $id = (int)($_GET['id'] ?? 0);
            if ($id <= 0) {
                jsonResponse(['error' => 'Invalid biblio_id'], 400);
            }
            $stmt = $dbs->prepare(
                "SELECT b.*, p.publisher_name
                 FROM biblio b
                 LEFT JOIN mst_publisher p ON b.publisher_id = p.publisher_id
                 WHERE b.biblio_id = ?"
            );
            $stmt->bind_param('i', $id);
            $stmt->execute();
            $book = $stmt->get_result()->fetch_assoc();
            if (!$book) {
                jsonResponse(['error' => 'Book not found'], 404);
            }

            $itemStmt = $dbs->prepare("SELECT item_id, item_code, call_number, item_status_id FROM item WHERE biblio_id = ?");
            $itemStmt->bind_param('i', $id);
            $itemStmt->execute();
            $items = $itemStmt->get_result()->fetch_all(MYSQLI_ASSOC);

            jsonResponse(['data' => $book, 'items' => $items]);
            break;

        case 'visitor':
            if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            $input = json_decode(file_get_contents('php://input'), true) ?? [];
            $memberId = trim($input['member_id'] ?? '');
            $memberName = trim($input['member_name'] ?? 'Guest');
            $institution = trim($input['institution'] ?? '');

            $stmt = $dbs->prepare(
                "INSERT INTO visitor_count (member_id, member_name, institution, checkin_date)
                 VALUES (?, ?, ?, NOW())"
            );
            $stmt->bind_param('sss', $memberId, $memberName, $institution);
            $stmt->execute();
            jsonResponse(['success' => true, 'id' => $dbs->insert_id], 201);
            break;

        default:
            jsonResponse(['error' => 'Unknown action'], 400);
    }
} catch (Throwable $e) {
    jsonResponse(['error' => 'Server error', 'detail' => $e->getMessage()], 500);
}
