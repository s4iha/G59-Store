<?php
/**
 * API endpoint to read sales data
 * 
 * This endpoint returns sales data based on the specified period and type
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
    $period = $_GET['period'] ?? 'month';
    $type = $_GET['type'] ?? 'overview';

    $timeFrame = '';
    $groupBy = '';
    $dateFormat = '';

    // Set time frame and grouping based on period
    switch ($period) {
        case 'week':
            $timeFrame = "AND sales.created_at >= DATE_SUB(NOW(), INTERVAL 1 WEEK)";
            $groupBy = "DATE(created_at)";
            $dateFormat = "%Y-%m-%d";
            break;
        case 'month':
            $timeFrame = "AND sales.created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)";
            $groupBy = "WEEK(created_at)";
            $dateFormat = "Week %v";
            break;
        case 'year':
            $timeFrame = "AND sales.created_at >= DATE_SUB(NOW(), INTERVAL 1 YEAR)";
            $groupBy = "MONTH(created_at)";
            $dateFormat = "%M";
            break;
        default:
            $timeFrame = "AND sales.created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)";
            $groupBy = "WEEK(created_at)";
            $dateFormat = "Week %v";
    }

    
    // Different queries based on the requested data type
    if ($type === 'by_category') {
        // Query for sales by category
        $query = "SELECT 
                    c.name as category_name,
                    COUNT(DISTINCT s.id) as order_count,
                    SUM(s.total_price) as total_sales
                FROM 
                    sales s
                JOIN 
                    products p ON s.product_id = p.id
                JOIN 
                    categories c ON p.category_id = c.id
                WHERE 
                    1=1 {$timeFrame}
                GROUP BY 
                    c.id
                ORDER BY 
                    total_sales DESC";
    } else {
        // Query for sales overview
        $query = "SELECT 
            DATE_FORMAT(sales.created_at, '{$dateFormat}') as time_period,
            SUM(sales.total_price) as revenue,
            COUNT(DISTINCT sales.id) as total_orders,
            ROUND(AVG(sales.total_price), 2) as average_order_value
          FROM 
            sales
          WHERE 
            1=1 {$timeFrame}
          GROUP BY 
            {$groupBy}
          ORDER BY 
            sales.created_at ASC";
    }

    $stmt = $db->prepare($query);
    $stmt->execute();
    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $previousTimeFrame = '';
    switch ($period) {
        case 'week':
            $previousTimeFrame = "AND o.created_at BETWEEN DATE_SUB(NOW(), INTERVAL 2 WEEK) AND DATE_SUB(NOW(), INTERVAL 1 WEEK)";
            break;
        case 'month':
            $previousTimeFrame = "AND o.created_at BETWEEN DATE_SUB(NOW(), INTERVAL 2 MONTH) AND DATE_SUB(NOW(), INTERVAL 1 MONTH)";
            break;
        case 'year':
            $previousTimeFrame = "AND o.created_at BETWEEN DATE_SUB(NOW(), INTERVAL 2 YEAR) AND DATE_SUB(NOW(), INTERVAL 1 YEAR)";
            break;
    }

    // Query for the previous period
    $previousQuery = "SELECT 
                    SUM(total_price) AS total_sales,
                    COUNT(DISTINCT id) AS total_orders
                  FROM sales
                  WHERE created_at BETWEEN DATE_SUB(NOW(), INTERVAL 2 WEEK) AND DATE_SUB(NOW(), INTERVAL 1 WEEK)";

    $previousStmt = $db->prepare($previousQuery);
    $previousStmt->execute();
    $previousResult = $previousStmt->fetch(PDO::FETCH_ASSOC);

    // Include previous period data in the response
    $response = [
        'status' => 'success',
        'data' => $result,
        'previous_data' => $previousResult
    ];

    echo json_encode($response);

} catch (Exception $e) {
    // Log error
    error_log("Sales read.php error: " . $e->getMessage());
    
    // Return error response
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to fetch sales data: ' . $e->getMessage()
    ]);
}
?>
