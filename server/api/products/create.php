<?php
/**
 * API endpoint to create a product
 * 
 * This endpoint creates a new product
 */
ini_set('display_errors', 0); // Disable error display
ini_set('log_errors', 1);    // Enable error logging
error_reporting(E_ALL);      // Report all errors
ini_set('error_log', __DIR__ . '/../../logs/php_error_log'); // Log errors to a file
// Headers
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Include database and product model
include_once '../../config/database.php';
include_once '../../models/Product.php';
include_once '../../config/cors.php';

// Initialize database and product object
$database = new Database();
$db = $database->getConnection();
$product = new Product($db);

// Get posted data
$data = json_decode(file_get_contents("php://input"));
error_log("Incoming payload: " . json_encode($data));
// Make sure data is not empty
if(
    !empty($data->name) &&
    !empty($data->description) &&
    !empty($data->price) &&
    !empty($data->category_id)
) {
    // Set product property values
    $product->name = $data->name;
    $product->description = $data->description;
    $product->price = $data->price;
    $product->category_id = $data->category_id;
    $product->image_url = isset($data->image_url) ? $data->image_url : "";
    $product->stock = isset($data->stock) ? $data->stock : 0;

    // Create the product
    if($product->create()) {
        // Set response code - 201 created
        http_response_code(201);

        // Tell the user
        echo json_encode(array(
            "message" => "Product was created.", 
            "product_id" => $product->product_id));
    } else {
        // Set response code - 503 service unavailable
        http_response_code(503);

        // Tell the user
        echo json_encode(array(
            "message" => "Unable to create product."));
    }
} else {
    // Set response code - 400 bad request
    http_response_code(400);

    // Tell the user
    echo json_encode(array(
        "message" => "Unable to create product. Data is incomplete."));
}
?>
