// server/api/products/sales_data.php
<?php
/**
 * API endpoint to get sales data for charts
 * 
 * This endpoint returns sales data for charts based on the specified time period
 */

// Headers
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

// Include database and product model
include_once '../../config/database.php';
include_once '../../models/Product.php';
include_once '../../config/cors.php';
// Initialize database and product object
$database = new Database();
$db = $database->getConnection();
$product = new Product($db);

// Get period parameter
$period = isset($_GET['period']) ? $_GET['period'] : 'month';

// Get sales data
$sales_data = $product->getSalesData($period);

// Check if data exists
if(count($sales_data) > 0) {
    // Set response code - 200 OK
    http_response_code(200);

    // Return data
    echo json_encode($sales_data);
} else {
    // Set response code - 404 Not found
    http_response_code(404);

    // Tell the user no data found
    echo json_encode(array("message" => "No sales data found for the specified period."));
}
?>