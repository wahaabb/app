<?php
require_once 'db.php';

$action = $_GET['action'] ?? '';
$data = json_decode(file_get_contents("php://input"), true) ?? $_POST;

if ($action === 'login') {
    $email = $data['email'] ?? '';
    $password = $data['password'] ?? '';

    if (empty($email) || empty($password)) {
        sendResponse(false, null, "Email and password are required.");
    }

    $stmt = $pdo->prepare("SELECT id, name, email, role, password, phone, address, avatar, rating, total_ratings FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // Simplistic password check (plain text for MVP, or you could use password_verify if hashed during register)
    if ($user && $user['password'] === $password) {
        unset($user['password']); // don't send password back
        sendResponse(true, $user, "Login successful");
    } else {
        sendResponse(false, null, "Invalid credentials");
    }
} 
elseif ($action === 'register') {
    $name = $data['name'] ?? '';
    $email = $data['email'] ?? '';
    $password = $data['password'] ?? '';
    $role = $data['role'] ?? 'user'; // user or provider
    $phone = $data['phone'] ?? null;
    $address = $data['address'] ?? null;
    $service_type = $data['service_type'] ?? null;
    $years_of_experience = $data['years_of_experience'] ?? null;
    $service_areas = $data['service_areas'] ?? null;

    if (empty($name) || empty($email) || empty($password)) {
        sendResponse(false, null, "All fields are required.");
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO users (name, email, password, role, phone, address, service_type, years_of_experience, service_areas) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$name, $email, $password, $role, $phone, $address, $service_type, $years_of_experience, $service_areas]);
        
        $id = $pdo->lastInsertId();
        sendResponse(true, [
            "id" => $id, 
            "name" => $name, 
            "email" => $email, 
            "role" => $role,
            "phone" => $phone,
            "address" => $address,
            "service_type" => $service_type
        ], "Registration successful");
    } catch(PDOException $e) {
        if ($e->getCode() == 23000) { // Unique constraint
            sendResponse(false, null, "Email already exists.");
        } else {
            sendResponse(false, null, "Error: " . $e->getMessage());
        }
    }
} 
else {
    sendResponse(false, null, "Invalid action");
}
?>
