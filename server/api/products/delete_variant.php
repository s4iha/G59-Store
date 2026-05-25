<?php
// Include necessary files
require '../../vendor/autoload.php';
include_once '../../config/database.php';
include_once '../../config/cors.php';

// Create database connection
$database = new Database();
$db = $database->getConnection();

// Get request data
$data = json_decode(file_get_contents('php://input'), true);
error_log("Delete Variant Payload: " . json_encode($data)); // Debug log
// Validate required fields
if (!isset($data['id'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Variant ID is required']);
    exit;
}

try {
    // Get the product_id before deleting the variant
    $query = "SELECT product_id FROM product_variants WHERE id = :id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':id', $data['id']);
    $stmt->execute();
    
    $variant = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$variant) {
        http_response_code(404);
        echo json_encode(['error' => 'Variant not found']);
        exit;
    }
    
    $productId = $variant['product_id'];
    
    // Delete the variant
    $query = "DELETE FROM product_variants WHERE id = :id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':id', $data['id']);
    $stmt->execute();
    
    // Update the total stock in the products table
    updateProductStock($db, $productId);
    
    // Return success response
    echo json_encode(['success' => true, 'message' => 'Variant deleted successfully']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to delete variant: ' . $e->getMessage()]);
}

// Function to update the total stock of a product based on its variants
function updateProductStock($db, $productId) {
    try {
        // Calculate total stock from variants
        $query = "SELECT SUM(stock) as total_stock FROM product_variants WHERE product_id = :product_id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':product_id', $productId);
        $stmt->execute();
        
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        $totalStock = $result['total_stock'] ?? 0;
        
        // Update the product's stock
        $updateQuery = "UPDATE products SET stock = :stock WHERE product_id = :product_id";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->bindParam(':stock', $totalStock);
        $updateStmt->bindParam(':product_id', $productId);
        $updateStmt->execute();
    } catch (Exception $e) {
        // Log the error but don't stop execution
        error_log('Error updating product stock: ' . $e->getMessage());
    }
}
