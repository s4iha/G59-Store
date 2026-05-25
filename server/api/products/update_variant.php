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
error_log("Edit Variant Payload: " . json_encode($data)); // Debug log
error_log("price_adjustment type: " . gettype($data['price_adjustment']));
// Validate required fields
if (!isset($data['id']) || !isset($data['product_id']) || !isset($data['size']) || !isset($data['stock'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

try {
    // Cast values to ensure consistent data types
    $data['id'] = (int)$data['id'];
    $data['product_id'] = (int)$data['product_id'];
    $data['size'] = (string)$data['size'];
    $data['stock'] = (int)$data['stock'];
    $data['price_adjustment'] = isset($data['price_adjustment']) ? (float)$data['price_adjustment'] : 0.0;

    // Update the variant
    $query = "UPDATE product_variants 
              SET size = :size, 
                  stock = :stock, 
                  price_adjustment = :price_adjustment";

    // Include the color field only if it is provided
    if (isset($data['color'])) {
        $query .= ", color = :color";
        $data['color'] = (string)$data['color']; // Ensure color is a string
    }

    $query .= " WHERE id = :id AND product_id = :product_id";

    $stmt = $db->prepare($query);

    // Bind parameters
    $stmt->bindParam(':id', $data['id'], PDO::PARAM_INT);
    $stmt->bindParam(':product_id', $data['product_id'], PDO::PARAM_INT);
    $stmt->bindParam(':size', $data['size'], PDO::PARAM_STR);
    $stmt->bindParam(':stock', $data['stock'], PDO::PARAM_INT);
    $stmt->bindParam(':price_adjustment', $data['price_adjustment'], PDO::PARAM_STR);

    // Bind the color parameter only if it is provided
    if (isset($data['color'])) {
        $stmt->bindParam(':color', $data['color'], PDO::PARAM_STR);
    }

    $stmt->execute();

    // Update the total stock in the products table
    updateProductStock($db, $data['product_id']);

    // Return success response
    echo json_encode($data);
    error_log("price_adjustment after casting: " . $data['price_adjustment'] . " (type: " . gettype($data['price_adjustment']) . ")");
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to update variant: ' . $e->getMessage()]);
}

// Function to update the total stock of a product based on its variants
function updateProductStock($db, $productId) {
    try {
        // Calculate total stock from variants
        $query = "SELECT SUM(stock) as total_stock FROM product_variants WHERE product_id = :product_id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':product_id', $productId, PDO::PARAM_INT);
        $stmt->execute();

        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        $totalStock = $result['total_stock'] ?? 0;

        // Update the product's stock
        $updateQuery = "UPDATE products SET stock = :stock WHERE product_id = :product_id";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->bindParam(':stock', $totalStock, PDO::PARAM_INT);
        $updateStmt->bindParam(':product_id', $productId, PDO::PARAM_INT);
        $updateStmt->execute();
    } catch (Exception $e) {
        // Log the error but don't stop execution
        error_log('Error updating product stock: ' . $e->getMessage());
    }
}