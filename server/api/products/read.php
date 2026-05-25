<?php
/**
 * API endpoint to read products
 * 
 * This endpoint returns products with optional filtering, sorting, and pagination
 */

// Headers
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Include database and product model
include_once '../../config/database.php';
include_once '../../models/Product.php';
include_once '../../config/cors.php';

// Initialize database and product object
$database = new Database();
$db = $database->getConnection();
$product = new Product($db);

// Get query parameters
$category_id = isset($_GET['category_id']) ? $_GET['category_id'] : null;
$search = isset($_GET['search']) ? $_GET['search'] : null;
$limit = isset($_GET['limit']) ? intval($_GET['limit']) : 100; // Default to 100 to show all products
$page = isset($_GET['page']) ? intval($_GET['page']) : 1;
$offset = ($page - 1) * $limit;
$sort = isset($_GET['sort']) ? $_GET['sort'] : 'created_at';
$order = isset($_GET['order']) ? $_GET['order'] : 'desc';
$exclude = isset($_GET['exclude']) ? $_GET['exclude'] : null;

// Debug: Log the received parameters
error_log("API Request - category_id: " . $category_id . ", search: " . $search . ", limit: " . $limit);

// Validate and sanitize parameters
$allowed_sort_fields = ['product_id', 'name', 'price', 'created_at', 'updated_at', 'stock'];
if (!in_array($sort, $allowed_sort_fields)) {
    $sort = 'created_at'; // Default to created_at if invalid sort field
}

$order = strtolower($order) === 'asc' ? 'ASC' : 'DESC';

// Get total count of products (without pagination)
$count_query = "SELECT COUNT(*) as total FROM products WHERE 1=1";
$params = [];

if ($category_id !== null) {
    $count_query .= " AND category_id = :category_id";
    $params[':category_id'] = $category_id;
}

if ($search !== null) {
    $count_query .= " AND (name LIKE :search OR description LIKE :search)";
    $params[':search'] = "%$search%";
}

$count_stmt = $db->prepare($count_query);
foreach ($params as $key => $value) {
    $count_stmt->bindValue($key, $value);
}
$count_stmt->execute();
$total_row = $count_stmt->fetch(PDO::FETCH_ASSOC);
$total_products = $total_row['total'];

// Build the query
$query = "SELECT p.product_id, p.name, p.description, p.price, p.category_id, 
          c.name as category_name, p.image_url, p.stock, p.created_at, p.updated_at
          FROM products p
          LEFT JOIN categories c ON p.category_id = c.id
          WHERE 1=1";

// Reset params for the main query
$params = [];

// Add filters if provided
if ($category_id !== null) {
    $query .= " AND p.category_id = :category_id";
    $params[':category_id'] = $category_id;
}

if ($search !== null) {
    $query .= " AND (p.name LIKE :search OR p.description LIKE :search)";
    $params[':search'] = "%$search%";
}

if ($exclude !== null) {
    $query .= " AND p.product_id != :exclude";
    $params[':exclude'] = $exclude;
}

// Add sorting
$query .= " ORDER BY p.$sort $order";

// Add pagination
$query .= " LIMIT :limit OFFSET :offset";
$params[':limit'] = $limit;
$params[':offset'] = $offset;

// Debug: Log the final query
error_log("API Query: " . $query);

// Prepare statement
$stmt = $db->prepare($query);

// Bind parameters
foreach ($params as $key => $value) {
    if ($key == ':limit' || $key == ':offset') {
        $stmt->bindValue($key, $value, PDO::PARAM_INT);
    } else {
        $stmt->bindValue($key, $value);
    }
}

// Execute query
$stmt->execute();
$num = $stmt->rowCount();

// Debug: Log the result count
error_log("API Result Count: " . $num);

// Check if products exist
if($num > 0) {
    // Products array
    $products_arr = array();
    $products_arr["records"] = array();
    
    // Retrieve table contents
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        extract($row);

        // Fetch variants for the product if needed
        $variants = [];
        if (isset($_GET['include_variants']) && $_GET['include_variants'] == 1) {
            $product->product_id = $product_id;
            $variants_stmt = $product->getVariants();
            
            while ($variant_row = $variants_stmt->fetch(PDO::FETCH_ASSOC)) {
                $variants[] = $variant_row;
            }
        }

        $product_item = array(
            "product_id" => $product_id,
            "name" => $name,
            "description" => html_entity_decode($description),
            "price" => $price,
            "category_id" => $category_id,
            "category_name" => $category_name,
            "image_url" => $image_url,
            "stock" => $stock,
            "created_at" => $created_at,
            "updated_at" => $updated_at
        );

        // Add variants if requested
        if (!empty($variants)) {
            $product_item["variants"] = $variants;
        }

        array_push($products_arr["records"], $product_item);
    }

    // Add metadata
    $products_arr["meta"] = array(
        "page" => $page,
        "limit" => $limit,
        "count" => $num,
        "total" => $total_products,
        "sort" => $sort,
        "order" => $order,
        "filters" => array(
            "category_id" => $category_id,
            "search" => $search
        )
    );

    // Set response code - 200 OK
    http_response_code(200);

    // Show products data in JSON format
    echo json_encode($products_arr);
} else {
    // Set response code - 200 OK (not 404, as empty results are valid)
    http_response_code(200);

    // Return empty records array instead of error message
    echo json_encode(array(
        "records" => array(),
        "meta" => array(
            "page" => $page,
            "limit" => $limit,
            "count" => 0,
            "total" => $total_products,
            "sort" => $sort,
            "order" => $order,
            "filters" => array(
                "category_id" => $category_id,
                "search" => $search
            )
        )
    ));
}
?>
