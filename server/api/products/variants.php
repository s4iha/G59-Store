<?php
require '../../vendor/autoload.php';
include_once '../../config/database.php';
include_once '../../config/cors.php';

// Create database connection
$database = new Database();
$db = $database->getConnection();

// Get product ID from query string
$productId = isset($_GET['product_id']) ? intval($_GET['product_id']) : 0;

if (!$productId) {
    http_response_code(400);
    echo json_encode(['error' => 'Product ID is required']);
    exit;
}

try {
    // Query to get variants for the product
    $query = "SELECT * FROM product_variants WHERE product_id = :product_id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':product_id', $productId);
    $stmt->execute();
    
    $variants = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Return the variants
    echo json_encode(['records' => $variants]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch variants: ' . $e->getMessage()]);
}
