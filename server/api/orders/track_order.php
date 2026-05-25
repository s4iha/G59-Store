<?php
require '../../vendor/autoload.php';
include_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

$orderNumber = $_GET['order_number'] ?? null;

if (!$orderNumber) {
    http_response_code(400);
    echo json_encode(['error' => 'Order number is required']);
    exit;
}

$query = "SELECT status, shipping_status, delivery_date FROM orders WHERE order_number = :order_number";
$stmt = $db->prepare($query);
$stmt->execute([':order_number' => $orderNumber]);

$order = $stmt->fetch(PDO::FETCH_ASSOC);

if ($order) {
    echo json_encode($order);
} else {
    http_response_code(404);
    echo json_encode(['error' => 'Order not found']);
}