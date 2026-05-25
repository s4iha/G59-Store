<?php
require_once './config/database.php';

$database = new Database();
$db = $database->getConnection();

try {
    // Get all orders
    $query = "SELECT order_id, order_number, status, payment_status, created_at FROM orders ORDER BY created_at DESC LIMIT 10";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "<h2>Recent Orders in Database:</h2>";
    echo "<pre>";
    foreach ($orders as $order) {
        echo "Order ID: {$order['order_id']}, Order Number: {$order['order_number']}, Status: {$order['status']}, Payment: {$order['payment_status']}\n";
    }
    echo "</pre>";
    
    // Check if the specific order exists
    $checkQuery = "SELECT * FROM orders WHERE order_number = :order_number LIMIT 1";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->execute([':order_number' => 'G59_ORDER_1769450824']);
    $specific = $checkStmt->fetch(PDO::FETCH_ASSOC);
    
    echo "<h2>Looking for: G59_ORDER_1769450824</h2>";
    if ($specific) {
        echo "<p>FOUND!</p>";
        echo "<pre>";
        print_r($specific);
        echo "</pre>";
    } else {
        echo "<p style='color: red;'>NOT FOUND</p>";
    }
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
