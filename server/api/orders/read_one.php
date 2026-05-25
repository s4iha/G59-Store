<?php
require '../../vendor/autoload.php';
include_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

// Get the order_number from the query parameters
$orderNumber = $_GET['order_number'] ?? null;

if (!$orderNumber) {
    http_response_code(400);
    echo json_encode(['error' => 'Order number is required.']);
    exit;
}

try {
    // Fetch the order details
    $query = "SELECT * FROM orders WHERE order_number = ? LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->execute([$orderNumber]);

    $order = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$order) {
        http_response_code(404);
        echo json_encode(['error' => 'Order not found.']);
        exit;
    }

    // Fetch the associated order items
    $query = "SELECT * FROM order_items WHERE order_id = ?";
    $stmt = $db->prepare($query);
    $stmt->execute([$order['id']]);

    $order['items'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode($order);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch order: ' . $e->getMessage()]);
}