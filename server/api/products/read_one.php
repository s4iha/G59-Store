<?php
/**
 * API endpoint to read a single product
 * 
 * This endpoint returns a single product with its category name
 */

// Headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: access");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json");

// Include database and product model
include_once '../../config/database.php';
include_once '../../models/Product.php';
include_once '../../config/cors.php';

// Initialize database and product object
$database = new Database();
$db = $database->getConnection();
$product = new Product($db);

// Set ID property of product to be read
$product->product_id = isset($_GET['product_id']) ? $_GET['product_id'] : die();

// Read the details of product
$product->readOne();

// Check if product exists
if($product->name != null) {
    // Create array
    $product_arr = array(
        "product_id" => $product->product_id,
        "name" => $product->name,
        "description" => html_entity_decode($product->description),
        "price" => $product->price,
        "category_id" => $product->category_id ,
        "category_name" => $product->category_name,
        "image_url" => $product->image_url,
        "stock" => $product->stock,
        "created_at" => $product->created_at,
        "updated_at" => $product->updated_at
    );

    // Get product variants
    $variants_stmt = $product->getVariants();
    $variants = array();

    while ($row = $variants_stmt->fetch(PDO::FETCH_ASSOC)) {
        array_push($variants, $row);
    }

    $product_arr["variants"] = $variants;

    // Set response code - 200 OK
    http_response_code(200);

    echo json_encode([
        "status" => "success",
        "record" => $product_arr  
      ]);

} else {
    // Set response code - 404 Not found
    http_response_code(404);

    // Tell the user product does not exist
    echo json_encode(array("message" => "Product does not exist."));


    
}
?>