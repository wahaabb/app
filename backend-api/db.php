<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header('Content-Type: application/json');

$host = 'localhost';
$dbname = 'fixo';
$username = 'root'; // Adjust as needed
$password = ''; // Adjust as needed

try {
    $pdo = new PDO("mysql:host=$host", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Create DB if not exists
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$dbname`");
    $pdo->exec("USE `$dbname`");
    
    // Create Unified Users Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('user', 'provider', 'admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");
    
    // Create Bookings Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS mvp_bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        client_id INT NOT NULL,
        provider_id INT,
        service_type VARCHAR(100) NOT NULL,
        problem_description TEXT,
        status ENUM('Requested', 'Accepted', 'On The Way', 'Completed') DEFAULT 'Requested',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (provider_id) REFERENCES users(id) ON DELETE SET NULL
    )");

    // Add new columns to users if they don't exist
    $columnsToAdd = [
        "phone" => "VARCHAR(20) NULL",
        "address" => "TEXT NULL",
        "avatar" => "VARCHAR(255) NULL",
        "rating" => "DECIMAL(3,2) DEFAULT 0.00",
        "total_ratings" => "INT DEFAULT 0",
        "working_hours" => "TEXT NULL",
        "service_categories" => "TEXT NULL",
        "service_type" => "VARCHAR(100) NULL",
        "years_of_experience" => "INT NULL",
        "service_areas" => "TEXT NULL"
    ];

    foreach ($columnsToAdd as $col => $definition) {
        try {
            $pdo->exec("ALTER TABLE users ADD COLUMN $col $definition");
        } catch (PDOException $e) {
            // Ignore error if column already exists
        }
    }

    // Create Saved Mechanics Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS saved_mechanics (
        id INT AUTO_INCREMENT PRIMARY KEY,
        client_id INT NOT NULL,
        provider_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY client_provider_unique (client_id, provider_id),
        FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (provider_id) REFERENCES users(id) ON DELETE CASCADE
    )");

    // Insert Default Admin if not exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE role = 'admin'");
    $stmt->execute();
    if ($stmt->rowCount() === 0) {
        $pdo->exec("INSERT INTO users (name, email, password, role) VALUES ('Admin', 'admin@fixo.com', 'admin123', 'admin')");
    }

} catch(PDOException $e) {
    echo json_encode(["success" => false, "message" => "Database Connection failed: " . $e->getMessage()]);
    exit;
}

function sendResponse($success, $data, $message = "") {
    echo json_encode([
        "success" => $success,
        "data" => $data,
        "message" => $message
    ]);
    exit;
}
?>
