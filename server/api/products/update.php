<?php
/**
 * API endpoint to update a product
 * 
 * This endpoint updates an existing product
 */

ini_set('display_errors', 0); // Disable error display
ini_set('log_errors', 1);    // Enable error logging
error_reporting(E_ALL);      // Report all errors
ini_set('error_log', __DIR__ . '/../../logs/php_error_log'); // Log errors to a file
// Headers
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: PUT, GET, PUT, DELETE, OPTIONS");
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


if (json_last_error() !== JSON_ERROR_NONE) {
    error_log("JSON Decode Error: " . json_last_error_msg());
    http_response_code(400);
    echo json_encode(["message" => "Invalid JSON payload"]);
    exit;
}

// Make sure ID is set
if(!empty($data->product_id)) {

    //DEBUGGER: 
    // Log the incoming payload
    error_log("Incoming payload: " . json_encode($data));

    // Set ID property of product to be updated
    $product->product_id = $data->product_id;

    // Set product property values
    $product->name = isset($data->name) ? $data->name : null;
    $product->description = isset($data->description) ? $data->description : null;
    $product->price = isset($data->price) ? (float)$data->price : null; 
    $product->category_id = isset($data->category_id) ? (int)$data->category_id : null; 
    $product->image_url = isset($data->image_url) ? $data->image_url : null;
    $product->stock = isset($data->stock) ? (int)$data->stock : null; 

     // Validate required fields
    if (!$product->product_id || !$product->name || !$product->price || !$product->category_id) {
        http_response_code(400);
        echo json_encode(["message" => "Missing required fields"]);
        exit;
    }

    if (!isset($data->category_id) || !is_numeric($data->category_id)) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid category ID"]);
        exit;
    }

    if (!isset($data->price) || !is_numeric($data->price)) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid price"]);
        exit;
    }

    // Update the product
    if ($product->update()) {
        http_response_code(200);
        echo json_encode(["message" => "Product was updated."]);

        error_log("SQL Query: " . $product->getLastQuery());
        error_log("Bound Parameters: " . json_encode([
            "name" => $product->name,
            "description" => $product->description,
            "price" => $product->price,
            "category_id" => $product->category_id,
            "image_url" => $product->image_url,
            "stock" => $product->stock,
            "product_id" => $product->product_id,
        ]));
    } else {
        http_response_code(503);
        echo json_encode(["message" => "Unable to update product."]);
    }
} else {
    // Set response code - 400 bad request
    http_response_code(400);

    // Tell the user
    echo json_encode(array("message" => "Unable to update product. No ID provided."));
}
?>