<?php
require '../../vendor/autoload.php';
include_once '../../config/database.php';
include_once '../../config/cors.php'; 

$database = new Database();
$db = $database->getConnection();

$period = $_GET['period'] ?? 'month'; // Default to 'month'

try {
    $timeFrame = '';

    switch ($period) {
        case 'week':
            $timeFrame = "AND o.created_at >= DATE_SUB(NOW(), INTERVAL 1 WEEK)";
            break;
        case 'month':
            $timeFrame = "AND o.created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)";
            break;
        case 'year':
            $timeFrame = "AND o.created_at >= DATE_SUB(NOW(), INTERVAL 1 YEAR)";
            break;
        default:
            $timeFrame = "AND o.created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)";
    }

    // Query to get sales by category
    $query = "SELECT 
                c.name as category_name,
                SUM(oi.quantity * oi.price) as total_sales
              FROM 
                orders o
                JOIN order_items oi ON o.id = oi.order_id
                JOIN products p ON oi.product_id = p.product_id
                JOIN categories c ON p.category_id = c.id
              WHERE 
                o.status != 'cancelled'
                {$timeFrame}
              GROUP BY 
                c.id
              ORDER BY 
                total_sales DESC";

    $stmt = $db->prepare($query);
    $stmt->execute();

    $salesByCategory = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode($salesByCategory);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch sales by category: ' . $e->getMessage()]);
}