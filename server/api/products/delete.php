<?php
/**
 * API endpoint to delete a product
 * 
 * This endpoint deletes an existing product and its associated image
 */
ini_set('display_errors', 0); // Disable error display
ini_set('log_errors', 1);    // Enable error logging
error_reporting(E_ALL);      // Report all errors
ini_set('error_log', __DIR__ . '/../../logs/php_error_log'); // Log errors to a file

// Headers
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    // Just return with 200 OK for preflight requests
    http_response_code(200);
    exit;
}

// Include database and product model
include_once '../../config/database.php';
include_once '../../models/Product.php';

// Initialize database and product object
$database = new Database();
$db = $database->getConnection();
$product = new Product($db);

// Get product ID
$data = json_decode(file_get_contents("php://input"));

// Make sure ID is not empty
if(!empty($data->id)) {
    // Set product ID to be deleted
    $product->product_id = $data->id;
    
    // Get the product details before deletion
    $stmt = $db->prepare("SELECT image_url FROM products WHERE product_id = ?");
    $stmt->bindParam(1, $product->product_id);
    $stmt->execute();
    $productData = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($productData && isset($productData['image_url']) && $productData['image_url']) {
        $image_url = $productData['image_url'];
        
        // Extract the file path from the URL
        $image_path = null;
        
        // Check if it's a relative URL (starts with /)
        if (strpos($image_url, '/') === 0) {
            
            // Convert URL path to server file path
            $url_path = parse_url($image_url, PHP_URL_PATH);
            $relative_path = str_replace('/g59/server/uploads/products/', '', $url_path);
            $image_path = '../../uploads/products/' . $relative_path;
        } 
        // Check if it's a full URL (contains domain)
        else if (strpos($image_url, 'http') === 0) {
            $url_path = parse_url($image_url, PHP_URL_PATH);
            $relative_path = basename($url_path);
            $image_path = '../../uploads/products/' . $relative_path;
        }
        
        // Log the path for debugging
        error_log("Attempting to delete image: " . $image_path);
        
        // Delete the image file if it exists
        if ($image_path && file_exists($image_path)) {
            // Check if this image is used by other products
            $stmt = $db->prepare("SELECT COUNT(*) as count FROM products WHERE image_url = ? AND product_id != ?");
            $stmt->bindParam(1, $image_url);
            $stmt->bindParam(2, $product->product_id);
            $stmt->execute();
            $result = $stmt->fetch(PDO::FETCH_ASSOC);
            
            // Only delete if no other products use this image
            if ($result['count'] == 0) {
                if (unlink($image_path)) {
                    error_log("Successfully deleted image: " . $image_path);
                } else {
                    error_log("Failed to delete image: " . $image_path);
                }
            } else {
                error_log("Image is used by other products, not deleting: " . $image_path);
            }
        } else {
            error_log("Image file not found: " . $image_path);
        }
    }
    
    // Delete the product
    if($product->delete()) {
        // Set response code - 200 ok
        http_response_code(200);
        
        // Tell the user
        echo json_encode(array(
            "status" => "success",
            "message" => "Product was deleted successfully."
        ));
    } else {
        // Set response code - 503 service unavailable
        http_response_code(503);
        
        // Tell the user
        echo json_encode(array(
            "status" => "error",
            "message" => "Unable to delete product."
        ));
    }
} else {
    // Set response code - 400 bad request
    http_response_code(400);
    
    // Tell the user
    echo json_encode(array(
        "status" => "error",
        "message" => "Unable to delete product. No ID provided."
    ));
}
?>
