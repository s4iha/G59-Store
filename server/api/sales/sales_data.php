<?php
require '../../vendor/autoload.php';
include_once '../../config/database.php';
include_once '../../config/cors.php'; 

$database = new Database();
$db = $database->getConnection();

$period = $_GET['period'] ?? 'month'; // Default to 'month'

try {
    $timeFrame = '';
    $groupBy = '';
    $dateFormat = '';

    switch ($period) {
        case 'week':
            $timeFrame = "AND o.created_at >= DATE_SUB(NOW(), INTERVAL 1 WEEK)";
            $groupBy = "DATE(o.created_at)";
            $dateFormat = "%Y-%m-%d";
            break;
        case 'month':
            $timeFrame = "AND o.created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)";
            $groupBy = "WEEK(o.created_at)";
            $dateFormat = "Week %v";
            break;
        case 'year':
            $timeFrame = "AND o.created_at >= DATE_SUB(NOW(), INTERVAL 1 YEAR)";
            $groupBy = "MONTH(o.created_at)";
            $dateFormat = "%M";
            break;
        default:
            $timeFrame = "AND o.created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)";
            $groupBy = "WEEK(o.created_at)";
            $dateFormat = "Week %v";
    }

    // Query to get sales data
    $query = "SELECT 
            DATE_FORMAT(created_at, '{$dateFormat}') as time_period,
            SUM(total_price) as revenue,
            COUNT(DISTINCT id) as total_orders,
            AVG(total_price) as average_order_value
            FROM 
              sales
            WHERE 
              created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
            GROUP BY 
              {$groupBy}
            ORDER BY 
              created_at ASC";

    $stmt = $db->prepare($query);
    $stmt->execute();

    $salesData = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode($salesData);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch sales data: ' . $e->getMessage()]);
}