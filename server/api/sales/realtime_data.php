<?php
/**
 * API endpoint to get real-time sales data
 * 
 * This endpoint returns the most recent sales data for real-time dashboard updates
 */

// Headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: access");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json");

// Include database connection
include_once '../../config/database.php';
include_once '../../config/cors.php';

// Create database connection
$database = new Database();
$db = $database->getConnection();

try {
    // Get the most recent sales data (last 24 hours)
    $query = "SELECT 
                DATE_FORMAT(created_at, '%H:00') as hour,
                SUM(total_price) as revenue,
                COUNT(DISTINCT id) as total_orders
              FROM 
                sales
              WHERE 
                created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
              GROUP BY 
                HOUR(created_at)
              ORDER BY 
                created_at DESC
              LIMIT 24";

    $stmt = $db->prepare($query);
    $stmt->execute();
    $recentSales = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Get today's total
    $query = "SELECT 
                SUM(total_price) as today_revenue,
                COUNT(DISTINCT id) as today_orders
              FROM 
                sales
              WHERE 
                DATE(created_at) = CURDATE()";

    $stmt = $db->prepare($query);
    $stmt->execute();
    $todayTotal = $stmt->fetch(PDO::FETCH_ASSOC);

    // Get most recent orders
    $query = "SELECT 
                s.id,
                s.total_price,
                s.created_at,
                p.name as product_name
              FROM 
                sales s
                JOIN products p ON s.product_id = p.id
              ORDER BY 
                s.created_at DESC
              LIMIT 5";

    $stmt = $db->prepare($query);
    $stmt->execute();
    $recentOrders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Return all data
    echo json_encode([
        'status' => 'success',
        'timestamp' => date('Y-m-d H:i:s'),
        'recent_sales' => $recentSales,
        'today_total' => $todayTotal,
        'recent_orders' => $recentOrders
    ]);

} catch (Exception $e) {
    // Log error
    error_log("Realtime data error: " . $e->getMessage());
    
    // Return error response
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to fetch real-time data: ' . $e->getMessage()
    ]);
}
?>
