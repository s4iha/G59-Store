<?php
/**
 * API endpoint to read all categories
 * 
 * This endpoint returns all product categories
 */

// Headers
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

// Include database and category model
include_once '../../config/database.php';
include_once '../../models/Category.php';
include_once '../../config/cors.php';

// Initialize database and category object
$database = new Database();
$db = $database->getConnection();
$category = new Category($db);

// Read categories
$stmt = $category->read();
$num = $stmt->rowCount();

// Check if categories exist
if($num > 0) {
    // Categories array
    $categories_arr = array();
    $categories_arr["records"] = array();

    // Retrieve table contents
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        extract($row);

        $category_item = array(
            "id" => $id,
            "name" => $name,
            "description" => html_entity_decode($description),
            "created_at" => $created_at,
            "updated_at" => $updated_at
        );

        array_push($categories_arr["records"], $category_item);
    }

    // Set response code - 200 OK
    http_response_code(200);

    // Show categories data in JSON format
    echo json_encode($categories_arr);
} else {
    // Set response code - 404 Not found
    http_response_code(404);

    // Tell the user no categories found
    echo json_encode(array("message" => "No categories found."));
}
?>