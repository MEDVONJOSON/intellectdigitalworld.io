<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

$action = isset($_GET['action']) ? $_GET['action'] : '';
$type = isset($_GET['type']) ? $_GET['type'] : '';

if (!$action || !$type) {
    echo json_encode(['error' => 'Action or type not specified']);
    exit;
}

$file = 'data/' . $type . '.json';

if ($action === 'get') {
    if (file_exists($file)) {
        echo file_get_contents($file);
    } else {
        echo json_encode([]);
    }
} elseif ($action === 'save') {
    $data = file_get_contents('php://input');
    if (file_put_contents($file, $data)) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['error' => 'Failed to save data']);
    }
} else {
    echo json_encode(['error' => 'Invalid action']);
}
?>
