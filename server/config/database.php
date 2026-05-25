<?php
/**
 * Database connection configuration
 * 
 * This file handles the database connection for the G59 Store backend
 */
class Database {
    // Database credentials
    private $host = "localhost";
    private $db_name = "g59_ordering_system";
    private $username = "root";  
    private $password = "";      
    private $conn;

    /**
     * Get the database connection
     * 
     * @return PDO Database connection object
     */
    public function getConnection() {
        $this->conn = null;

        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name,
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->exec("set names utf8");
        } catch(PDOException $e) {
            echo "Connection Error: " . $e->getMessage();
        }

        return $this->conn;
    }
}
?>
