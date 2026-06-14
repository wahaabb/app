<?php
require_once 'db.php';

$action = $_GET['action'] ?? ($_POST['action'] ?? '');
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $user_id = $_GET['user_id'] ?? null;
    if (!$user_id) sendResponse(false, null, "User ID required");

    $stmt = $pdo->prepare("SELECT id, name, email, role, phone, address, avatar, rating, total_ratings, working_hours, service_categories, service_type, years_of_experience, service_areas FROM users WHERE id = ?");
    $stmt->execute([$user_id]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user) {
        // Decode JSON fields if they exist
        if ($user['working_hours']) $user['working_hours'] = json_decode($user['working_hours'], true);
        if ($user['service_categories']) $user['service_categories'] = json_decode($user['service_categories'], true);
        
        sendResponse(true, $user, "Profile fetched");
    } else {
        sendResponse(false, null, "User not found");
    }
} 
elseif ($method === 'POST') {
    if ($action === 'update_profile') {
        // Data could come from json or form-data
        $data = json_decode(file_get_contents("php://input"), true) ?? $_POST;
        
        $user_id = $data['user_id'] ?? null;
        if (!$user_id) sendResponse(false, null, "User ID required");

        $name = $data['name'] ?? null;
        $phone = $data['phone'] ?? null;
        $address = $data['address'] ?? null;
        
        $working_hours = isset($data['working_hours']) ? json_encode($data['working_hours']) : null;
        $service_categories = isset($data['service_categories']) ? json_encode($data['service_categories']) : null;

        // Handle Avatar Upload
        $avatarPath = $data['avatar'] ?? null; // Could be passed as string
        if (isset($_FILES['avatar']) && $_FILES['avatar']['error'] === UPLOAD_ERR_OK) {
            $uploadDir = 'uploads/';
            if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);
            $ext = pathinfo($_FILES['avatar']['name'], PATHINFO_EXTENSION);
            $fileName = 'avatar_' . $user_id . '_' . time() . '.' . $ext;
            $destination = $uploadDir . $fileName;
            if (move_uploaded_file($_FILES['avatar']['tmp_name'], $destination)) {
                $avatarPath = $destination;
            }
        }

        $updates = [];
        $params = [];

        if ($name !== null) { $updates[] = "name = ?"; $params[] = $name; }
        if ($phone !== null) { $updates[] = "phone = ?"; $params[] = $phone; }
        if ($address !== null) { $updates[] = "address = ?"; $params[] = $address; }
        if ($avatarPath !== null) { $updates[] = "avatar = ?"; $params[] = $avatarPath; }
        if ($working_hours !== null) { $updates[] = "working_hours = ?"; $params[] = $working_hours; }
        if ($service_categories !== null) { $updates[] = "service_categories = ?"; $params[] = $service_categories; }

        $service_type = $data['service_type'] ?? null;
        $years_of_experience = $data['years_of_experience'] ?? null;
        $service_areas = $data['service_areas'] ?? null;
        if ($service_type !== null) { $updates[] = "service_type = ?"; $params[] = $service_type; }
        if ($years_of_experience !== null) { $updates[] = "years_of_experience = ?"; $params[] = $years_of_experience; }
        if ($service_areas !== null) { $updates[] = "service_areas = ?"; $params[] = $service_areas; }

        if (count($updates) === 0) {
            sendResponse(false, null, "No data to update");
        }

        $params[] = $user_id;
        $sql = "UPDATE users SET " . implode(", ", $updates) . " WHERE id = ?";
        
        try {
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            sendResponse(true, ["avatar" => $avatarPath], "Profile updated successfully");
        } catch (PDOException $e) {
            sendResponse(false, null, "Error: " . $e->getMessage());
        }
    } 
    elseif ($action === 'change_password') {
        $data = json_decode(file_get_contents("php://input"), true) ?? $_POST;
        $user_id = $data['user_id'] ?? null;
        $old_password = $data['old_password'] ?? null;
        $new_password = $data['new_password'] ?? null;

        if (!$user_id || !$old_password || !$new_password) {
            sendResponse(false, null, "Missing fields");
        }

        $stmt = $pdo->prepare("SELECT password FROM users WHERE id = ?");
        $stmt->execute([$user_id]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user && $user['password'] === $old_password) {
            $update = $pdo->prepare("UPDATE users SET password = ? WHERE id = ?");
            $update->execute([$new_password, $user_id]);
            sendResponse(true, null, "Password updated");
        } else {
            sendResponse(false, null, "Incorrect old password");
        }
    }
}
?>
