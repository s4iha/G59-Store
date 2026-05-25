<?php
// Include necessary files
require '../../vendor/autoload.php';
include_once '../../config/database.php';
include_once '../../config/cors.php'; 
$database = new Database();
$db = $database->getConnection();

// Set up pagination parameters
$page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
$limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 10;
$offset = ($page - 1) * $limit;

// Set up search parameter
$search = isset($_GET['search']) ? $_GET['search'] : '';

try {
    // Count total orders for pagination
    $countQuery = "SELECT COUNT(*) as total FROM orders";
    
    // Add search conditions if search parameter is provided
    $whereClause = "";
    $params = [];
    if (!empty($search)) {
        $whereClause = " WHERE order_number LIKE :search 
                         OR customer_name LIKE :search 
                         OR customer_email LIKE :search 
                         OR status LIKE :search";
        $countQuery .= $whereClause;
        $params[':search'] = "%$search%";
    }
    
    // Get total count
    $countStmt = $db->prepare($countQuery);
    if (!empty($search)) {
        $countStmt->bindValue(':search', "%$search%", PDO::PARAM_STR);
    }
    $countStmt->execute();
    $totalOrders = $countStmt->fetch(PDO::FETCH_ASSOC)['total'];
    $totalPages = ceil($totalOrders / $limit);
    
    // Main query to fetch orders with pagination
    $query = "SELECT * FROM orders";
    if (!empty($whereClause)) {
        $query .= $whereClause;
    }
    $query .= " ORDER BY created_at DESC LIMIT :limit OFFSET :offset";
    
    $stmt = $db->prepare($query);
    
    // Bind search parameter if provided
    if (!empty($search)) {
        $stmt->bindValue(':search', "%$search%", PDO::PARAM_STR);
    }
    
    // Bind pagination parameters
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Fetch order items for each order
    foreach ($orders as &$order) {
        $itemsQuery = "SELECT 
            oi.*,
            p.name as product_name,
            p.price as product_price,
            v.size,
            v.color
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.product_id
        LEFT JOIN product_variants v ON oi.variant_id = v.id
        WHERE oi.order_id = :order_id";
        
        $itemsStmt = $db->prepare($itemsQuery);
        $itemsStmt->execute([':order_id' => $order['id']]);
        $items = $itemsStmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Format items with variant information
        $formattedItems = array_map(function($item) {
            return [
                'product_name' => $item['product_name'],
                'quantity' => $item['quantity'],
                'price' => $item['price'],
                'variant' => [
                    'size' => $item['size'],
                    'color' => $item['color']
                ]
            ];
        }, $items);
        
        $order['items'] = $formattedItems;
        
        // Add debug logging
        error_log("Order {$order['order_number']} items: " . json_encode($formattedItems));
    }
    
    // Return paginated response
    $response = [
        'success' => true,
        'orders' => $orders,
        'totalOrders' => $totalOrders,
        'totalPages' => $totalPages,
        'currentPage' => $page,
        'itemsPerPage' => $limit
    ];
    
    http_response_code(200);
    echo json_encode($response);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch orders: ' . $e->getMessage()]);
}
?>
