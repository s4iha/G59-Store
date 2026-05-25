<?php
// CORS headers MUST be set first, before any other output
include_once '../../config/cors.php';
require_once '../../config/database.php';

// Set error handling
error_reporting(E_ALL);
ini_set('display_errors', 0);
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    error_log("PHP Error [$errno]: $errstr in $errfile:$errline");
    return true;
});

$database = new Database();
$db = $database->getConnection();

try {
    // Get the input data
    $rawInput = file_get_contents('php://input');
    $data = json_decode($rawInput, true);
    
    error_log("=== Address Update Request ===");
    error_log("Raw input: " . $rawInput);
    error_log("Decoded data: " . json_encode($data));

    if (!isset($data['order_reference']) || empty($data['order_reference'])) {
        error_log("Missing or empty order reference");
        throw new Exception("Order reference is required");
    }

    $orderReference = trim($data['order_reference']);
    error_log("Looking for order with reference: '$orderReference'");

    // Check if order exists
    $checkQuery = "SELECT id, order_number, status FROM orders WHERE order_number = :order_reference LIMIT 1";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->execute([':order_reference' => $orderReference]);
    $exists = $checkStmt->fetch(PDO::FETCH_ASSOC);
    
    error_log("Order existence check: " . ($exists ? "FOUND (ID: {$exists['id']})" : "NOT FOUND"));
    
    if (!$exists) {
        // Order doesn't exist yet - webhook might not have been processed
        // Create a pending order placeholder so the customer can continue
        error_log("Creating pending order for reference: $orderReference");
        
        $createQuery = "INSERT INTO orders (
            order_number,
            customer_name,
            customer_email,
            customer_phone,
            status,
            payment_status,
            total_amount,
            created_at
        ) VALUES (
            :order_number,
            :customer_name,
            :customer_email,
            :customer_phone,
            'pending',
            'paid',
            0,
            NOW()
        )";
        
        $createStmt = $db->prepare($createQuery);
        $createStmt->execute([
            ':order_number' => $orderReference,
            ':customer_name' => $data['customer_name'] ?? null,
            ':customer_email' => $data['customer_email'] ?? null,
            ':customer_phone' => $data['customer_phone'] ?? null
        ]);
        
        error_log("Created pending order with ID: " . $db->lastInsertId());
    }

    // Format the address string
    $line2 = !empty($data['line2']) ? ", " . trim($data['line2']) : '';
    $formattedAddress = sprintf(
        "%s%s, %s, %s %s, %s",
        trim($data['line1']),
        $line2,
        trim($data['city']),
        trim($data['state']),
        trim($data['postal_code']),
        trim($data['country'])
    );

    error_log("Formatted address: $formattedAddress");

    // Update the address fields and status
    $query = "UPDATE orders 
              SET shipping_address = :shipping_address,
                  billing_address = :billing_address,
                  status = 'processing',
                  customer_name = COALESCE(customer_name, :customer_name),
                  customer_email = COALESCE(customer_email, :customer_email),
                  customer_phone = COALESCE(customer_phone, :customer_phone)
              WHERE order_number = :order_reference";

    error_log("Executing query: " . str_replace([':shipping_address', ':billing_address', ':order_reference'], ['[ADDRESS]', '[ADDRESS]', $orderReference], $query));
    
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':shipping_address' => $formattedAddress,
        ':billing_address' => $formattedAddress,
        ':customer_name' => $data['customer_name'] ?? null,
        ':customer_email' => $data['customer_email'] ?? null,
        ':customer_phone' => $data['customer_phone'] ?? null,
        ':order_reference' => $orderReference
    ]);

    $rowCount = $stmt->rowCount();
    error_log("Rows affected: $rowCount");

    if ($rowCount > 0) {
        error_log("Address updated successfully for order: $orderReference");
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Address updated successfully',
            'order_reference' => $orderReference
        ]);
    } else {
        throw new Exception("Failed to update order: rowCount = $rowCount");
    }

} catch (Exception $e) {
    error_log("Error in update_address.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
    exit;
} catch (PDOException $e) {
    error_log("Database error in update_address.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
    exit;
}
?>
