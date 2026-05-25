<?php
require_once './config/database.php';

$database = new Database();
$db = $database->getConnection();

try {
    // Test: Try to find or create an order
    $testOrderRef = 'G59_ORDER_TEST_' . time();
    
    echo "Testing address update flow...\n";
    echo "Order Reference: $testOrderRef\n\n";
    
    // Check if exists
    $checkQuery = "SELECT id, order_number FROM orders WHERE order_number = :ref LIMIT 1";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->execute([':ref' => $testOrderRef]);
    $exists = $checkStmt->fetch(PDO::FETCH_ASSOC);
    
    echo "1. Initial Check: " . ($exists ? "FOUND" : "NOT FOUND") . "\n";
    
    // Create if not exists
    if (!$exists) {
        $createQuery = "INSERT INTO orders (order_number, status, payment_status, total_amount, created_at)
                       VALUES (:order_number, 'pending', 'paid', 0, NOW())";
        $createStmt = $db->prepare($createQuery);
        $createStmt->execute([':order_number' => $testOrderRef]);
        echo "2. Created pending order (ID: " . $db->lastInsertId() . ")\n";
    }
    
    // Update with address
    $updateQuery = "UPDATE orders 
                    SET shipping_address = :addr,
                        billing_address = :addr,
                        status = 'processing'
                    WHERE order_number = :ref";
    $updateStmt = $db->prepare($updateQuery);
    $updateStmt->execute([
        ':addr' => '123 Main St, Manila, NCR 1200, PH',
        ':ref' => $testOrderRef
    ]);
    echo "3. Updated with address (Rows affected: " . $updateStmt->rowCount() . ")\n";
    
    // Verify final state
    $finalStmt = $db->prepare("SELECT * FROM orders WHERE order_number = :ref");
    $finalStmt->execute([':ref' => $testOrderRef]);
    $final = $finalStmt->fetch(PDO::FETCH_ASSOC);
    
    echo "\n4. Final Order State:\n";
    echo "   - Status: " . $final['status'] . "\n";
    echo "   - Payment Status: " . $final['payment_status'] . "\n";
    echo "   - Shipping Address: " . $final['shipping_address'] . "\n";
    echo "\n✅ Test completed successfully!\n";
    
    // Clean up test data
    $deleteStmt = $db->prepare("DELETE FROM orders WHERE order_number = :ref");
    $deleteStmt->execute([':ref' => $testOrderRef]);
    echo "✅ Test data cleaned up\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
    echo "File: " . $e->getFile() . "\n";
    echo "Line: " . $e->getLine() . "\n";
}
?>
