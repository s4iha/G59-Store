<?php
/**
 * Product Model
 * 
 * Handles all database operations related to products
 */


class Product {
    // Database connection and table name
    private $conn;
    private $table_name = "products";
    private $last_query; 

    // Object properties
    public $product_id;
    public $name;
    public $description;
    public $price;
    public $category_id;
    public $image_url;
    public $stock;
    public $created_at;
    public $updated_at;
    public $category_name; // For joining with categories table

    /**
     * Constructor with database connection
     * 
     * @param PDO $db Database connection
     */
    public function __construct($db) {
        $this->conn = $db;
    }

    /**
     * Read all products with category name
     * 
     * @return PDOStatement Result set
     */
    public function read() {
        // Select all products with their category names
        $query = "SELECT 
                    p.product_id, p.name, p.description, p.price, p.category_id, 
                    p.image_url, p.stock, p.created_at, p.updated_at,
                    c.name as category_name
                FROM 
                    " . $this->table_name . " p
                    LEFT JOIN categories c ON p.category_id = c.id
                ORDER BY 
                    p.created_at DESC";

        // Prepare and execute query
        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt;
    }

    /**
     * Read single product
     * 
     * @return bool True if product found, false otherwise
     */
    public function readOne() {
        // Query to read single product with category name
        $query = "SELECT 
                    p.product_id, p.name, p.description, p.price, p.category_id, 
                    p.image_url, p.stock, p.created_at, p.updated_at,
                    c.name as category_name
                FROM 
                    " . $this->table_name . " p
                    LEFT JOIN categories c ON p.category_id = c.id
                WHERE 
                    p.product_id = ?
                LIMIT 0,1";

        // Prepare statement
        $stmt = $this->conn->prepare($query);

        // Bind ID parameter
        $stmt->bindParam(1, $this->product_id);

        // Execute query
        $stmt->execute();

        // Get row
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        // If product exists, set properties
        if($row) {
            $this->name = $row['name'];
            $this->description = $row['description'];
            $this->price = $row['price'];
            $this->category_id = $row['category_id'];
            $this->image_url = $row['image_url'];
            $this->stock = $row['stock'];
            $this->created_at = $row['created_at'];
            $this->updated_at = $row['updated_at'];
            $this->category_name = $row['category_name'];
            return true;
        }

        return false;
    }

    /**
     * Create product
     * 
     * @return bool True if created successfully, false otherwise
     */
    public function create() {
        // Query to insert record
        $query = "INSERT INTO " . $this->table_name . "
                SET
                    name=:name, 
                    description=:description, 
                    price=:price, 
                    category_id=:category_id, 
                    image_url=:image_url, 
                    stock=:stock";

        // Prepare statement
        $stmt = $this->conn->prepare($query);

        // Sanitize input
        $this->name = htmlspecialchars(strip_tags($this->name));
        $this->description = htmlspecialchars(strip_tags($this->description));
        $this->price = htmlspecialchars(strip_tags($this->price));
        $this->category_id = htmlspecialchars(strip_tags($this->category_id));
        $this->image_url = htmlspecialchars(strip_tags($this->image_url));
        $this->stock = htmlspecialchars(strip_tags($this->stock));

        // Bind values
        $stmt->bindParam(":name", $this->name);
        $stmt->bindParam(":description", $this->description);
        $stmt->bindParam(":price", $this->price);
        $stmt->bindParam(":category_id", $this->category_id);
        $stmt->bindParam(":image_url", $this->image_url);
        $stmt->bindParam(":stock", $this->stock);

        // Execute query
        if($stmt->execute()) {
            // Set ID of inserted record
            $this->product_id = $this->conn->lastInsertId();
            return true;
        }

        return false;
    }

    /**
     * Update product
     * 
     * @return bool True if updated successfully, false otherwise
     */
    public function update() {
        // Query to update record
        $query = "UPDATE " . $this->table_name . "
        SET
            name=:name, 
            description=:description, 
            price=:price, 
            category_id=:category_id, 
            image_url=:image_url, 
            stock=:stock
        WHERE
            product_id=:product_id";

        $this->last_query = $query;

        // Prepare statement
        $stmt = $this->conn->prepare($query);

        // Sanitize input
        $this->name = htmlspecialchars(strip_tags($this->name));
        $this->description = htmlspecialchars(strip_tags($this->description));
        $this->price = htmlspecialchars(strip_tags($this->price));
        $this->category_id = htmlspecialchars(strip_tags($this->category_id));
        $this->image_url = htmlspecialchars(strip_tags($this->image_url));
        $this->stock = htmlspecialchars(strip_tags($this->stock));
        $this->product_id = htmlspecialchars(strip_tags($this->product_id));

        // DEBUGGER log
        error_log("Updating product with the following data:");
        error_log("Name: " . $this->name);
        error_log("Description: " . $this->description);
        error_log("Price: " . $this->price);
        error_log("Category ID: " . $this->category_id);
        error_log("Image URL: " . $this->image_url);
        error_log("Stock: " . $this->stock);
        error_log("Product ID: " . $this->product_id);

        // Bind values
        $stmt->bindParam(":name", $this->name);
        $stmt->bindParam(":description", $this->description);
        $stmt->bindParam(":price", $this->price);
        $stmt->bindParam(":category_id", $this->category_id);
        $stmt->bindParam(":image_url", $this->image_url);
        $stmt->bindParam(":stock", $this->stock);
        $stmt->bindParam(":product_id", $this->product_id);

        // Execute query
        try {
            if ($stmt->execute()) {
                return true;
            }
        } catch (PDOException $e) {
            error_log("Product update failed: " . $e->getMessage());
            return false;
        }
    }

    public function getLastQuery() {
        return $this->last_query;
    }

    /**
     * Delete product
     * 
     * @return bool True if deleted successfully, false otherwise
     */
    public function delete() {
        // Query to delete record
        $query = "DELETE FROM " . $this->table_name . " WHERE product_id = ?";

        // Prepare statement
        $stmt = $this->conn->prepare($query);

        // Sanitize input
        $this->product_id = htmlspecialchars(strip_tags($this->product_id));

        // Debugger log
        error_log("Deleting product with ID: " . $this->product_id);

        // Bind ID parameter
        $stmt->bindParam(1, $this->product_id);

        // Execute query
        if($stmt->execute()) {
            return true;
        }

        return false;
    }

    /**
     * Search products by name or description
     * 
     * @param string $keywords Search keywords
     * @return PDOStatement Result set
     */
    public function search($keywords) {
        // Query to search products
        $query = "SELECT 
                    p.product_id, p.name, p.description, p.price, p.category_id, 
                    p.image_url, p.stock, p.created_at, p.updated_at,
                    c.name as category_name
                FROM 
                    " . $this->table_name . " p
                    LEFT JOIN categories c ON p.category_id = c.id
                WHERE 
                    p.name LIKE ? OR p.description LIKE ?
                ORDER BY 
                    p.created_at DESC";

        // Prepare statement
        $stmt = $this->conn->prepare($query);

        // Sanitize keywords
        $keywords = htmlspecialchars(strip_tags($keywords));
        $keywords = "%{$keywords}%";

        // Bind parameters
        $stmt->bindParam(1, $keywords);
        $stmt->bindParam(2, $keywords);

        // Execute query
        $stmt->execute();

        return $stmt;
    }

    /**
     * Get products by category
     * 
     * @param int $category_id Category ID
     * @return PDOStatement Result set
     */
    public function getByCategory($category_id) {
        // Query to get products by category
        $query = "SELECT 
                    p.product_id, p.name, p.description, p.price, p.category_id, 
                    p.image_url, p.stock, p.created_at, p.updated_at,
                    c.name as category_name
                FROM 
                    " . $this->table_name . " p
                    LEFT JOIN categories c ON p.category_id = c.id
                WHERE 
                    p.category_id = ?
                ORDER BY 
                    p.created_at DESC";

        // Prepare statement
        $stmt = $this->conn->prepare($query);

        // Bind parameter
        $stmt->bindParam(1, $category_id);

        // Execute query
        $stmt->execute();

        return $stmt;
    }

    /**
     * Get product variants
     * 
     * @return PDOStatement Result set
     */
    public function getVariants() {
        // Query to get product variants
        $query = "SELECT 
                    id, product_id, size, color, stock, price_adjustment
                FROM 
                    product_variants
                WHERE 
                    product_id = ?";

        // Prepare statement
        $stmt = $this->conn->prepare($query);

        // Bind parameter
        $stmt->bindParam(1, $this->product_id);

        // Execute query
        $stmt->execute();

        return $stmt;
    }

    /**
     * Get product sales data for charts
     * 
     * @param string $period 'week', 'month', or 'year'
     * @return array Sales data
     */
    public function getSalesData($period = 'month') {
        $timeFrame = '';
        
        switch($period) {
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
                    DATE_FORMAT(o.created_at, '{$dateFormat}') as time_period,
                    SUM(oi.quantity * oi.price) as revenue,
                    SUM(oi.quantity * (oi.price * 0.4)) as profit
                FROM 
                    orders o
                    JOIN order_items oi ON o.id = oi.order_id
                WHERE 
                    o.status != 'cancelled'
                    {$timeFrame}
                GROUP BY 
                    {$groupBy}
                ORDER BY 
                    o.created_at ASC";

        // Prepare and execute query
        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Get sales by category for charts
     * 
     * @param string $period 'week', 'month', or 'year'
     * @return array Category sales data
     */
    public function getSalesByCategory($period = 'month') {
        $timeFrame = '';
        
        switch($period) {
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
                    c.name,
                    SUM(oi.quantity * oi.price) as value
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
                    value DESC";

        // Prepare and execute query
        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
?>
